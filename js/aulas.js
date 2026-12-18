/* Vallen Fitness · agenda de aulas do personal (item 22).
   - Professor (Mais → Profissional → Meus alunos): marca aulas com cada aluno (dia, hora, duração, presencial ou online,
     local ou link e observação), que podem se repetir toda semana; vê a agenda da semana com a resposta de cada aluno;
     muda ou desmarca "só esta" ou "esta e as próximas".
   - Aluno (qualquer plano): vê as próximas aulas em Mais → Profissional e a próxima no Início; confirma ou pede para
     remarcar (com um recado opcional). Só responde à versão que viu: se o professor mudou no meio, o app mostra a nova.
   - Lembrete cerca de 2 horas antes, pelos avisos do professor (js/avisos-prof.js, chave a:<id>:<início>), com o app fechado.
   Banco: docs/sql/2026-12-17-agenda-aulas.sql. Sem ele, só esta parte mostra "Esta função ainda não está no ar".
   As aulas vêm de outra pessoa: tudo aparece com esc().
   Arquivos carregados em ordem pelo index.html (scripts comuns, escopo global compartilhado).
   Criado e desenvolvido por VALLEN TECNOLOGIA */

let AU={min:null,erro:"",sem:0,ag:null,agK:"",erroAg:"",al:null,alV:"",erroAl:"",f:null,rid:""},AUULT=0,AUBUSY=0;
const AU_SIT={marcada:["a confirmar","#b45309"],confirmada:["confirmada","#15803d"],remarcar:["pediu para remarcar","#be123c"]};
const AU_DUR=[30,40,45,50,60,75,90,120],AU_SEM=[2,4,8,12,26];
const auYmd=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const auHora=iso=>new Date(iso).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
const auFim=a=>new Date(a.inicio).getTime()+(+a.dur||0)*6e4;
function auDia(iso){const k=auYmd(new Date(iso)),h=td();if(k==h)return"Hoje";if(k==auYmd(new Date(new Date(h+"T12:00:00").getTime()+864e5)))return"Amanhã";return`${WD[wi(k)]}, ${fd(k).slice(0,5)}`}
const auQuando=a=>`${auDia(a.inicio)} às ${auHora(a.inicio)}`;
const auOnde=a=>a.online?"Online"+(a.local?" · "+a.local:""):a.local||"Presencial";
const auPill=s=>{const x=AU_SIT[s]||AU_SIT.marcada;return`<span class="pill" style="background:${x[1]}">${x[0]}</span>`};
const auFora=e=>/não está no ar/.test(e||"");
/* segunda-feira (meia-noite daqui) da semana de hoje + n semanas */
function auSeg(n){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7+7*n);return d}
const auMais=(d,dias)=>{const x=new Date(d);x.setDate(x.getDate()+dias);return x};

/* ================= Aluno ================= */
async function auCarregar(){if(AUBUSY)return;AUBUSY=1;AUULT=Date.now();const foto=()=>JSON.stringify([AU.min,AU.erro]),antes=foto();try{AU.min=await sbFn("meucorpo_minhas_aulas")||[];AU.erro=""}catch(e){AU.erro=e.message}finally{AUBUSY=0}if(foto()!=antes&&(tab=="mais"&&sub=="prof"||tab=="inicio"))draw(1)}
const auProximas=()=>(AU.min||[]).filter(a=>auFim(a)>Date.now());
function auAulaAluno(a){return`<div class="er"><div style="flex:1;min-width:0"><b>${esc(auQuando(a))}</b><small>${esc(a.prof||"Professor")} · ${+a.dur||0} min · ${esc(auOnde(a))}${a.serie?" · toda semana":""}</small>${a.obs?`<small class="ptobs" style="overflow-wrap:anywhere">${esc(a.obs)}</small>`:""}<div style="margin-top:6px">${auPill(a.situacao)}</div>${a.situacao=="remarcar"&&a.pedido?`<small style="overflow-wrap:anywhere">Seu pedido: ${esc(a.pedido)}</small>`:""}
<div class="r" style="margin-top:8px">${a.situacao!="confirmada"?`<button class="p sm" data-au="conf:${esc(a.id)}">Confirmar</button>`:""}${a.situacao!="remarcar"?`<button class="sm" data-au="rem:${esc(a.id)}">Pedir para remarcar</button>`:""}</div></div></div>`}
/* cartão em Mais → Profissional (só para quem tem profissional) */
function auAlunoV(temProf){if(!temProf)return"";if(AU.min===null&&!AU.erro||Date.now()-AUULT>12e4)setTimeout(auCarregar,0);if(auFora(AU.erro))return"";
if(AU.erro)return`<div class="c"><h2>Próximas aulas</h2><p class="m" style="margin:0">${esc(AU.erro)}</p></div>`;if(AU.min===null)return"";const L=auProximas();
return`<div class="c"><h2>Próximas aulas${L.length?" · "+L.length:""}</h2>${L.slice(0,10).map(auAulaAluno).join("")||`<p class="m" style="margin:0">Nenhuma aula marcada. Quando o seu professor marcar, ela aparece aqui.</p>`}${L.length>10?`<small>E mais ${L.length-10} depois dessas.</small>`:""}</div>`}
/* próxima aula no Início (nas próximas 36 horas; confere no máximo a cada 30 min, e só quem já usou o Profissional) */
function auInicio(){if(window.SB&&S.prof&&Date.now()-AUULT>18e5)setTimeout(auCarregar,0);const a=auProximas().find(x=>new Date(x.inicio).getTime()-Date.now()<36*36e5);if(!a)return"";
return`<div class="c act tap" data-au="abre"><div class="ai o">${I("user")}</div><div style="min-width:0"><small>Aula com ${esc(a.prof||"Professor")}</small><b>${esc(auQuando(a))}</b><span class="m">${+a.dur||0} min · ${esc(auOnde(a))}${a.situacao=="marcada"?" · toque para confirmar":a.situacao=="remarcar"?" · você pediu para remarcar":""}</span></div>${I("chev")}</div>`}
async function auResponder(id,confirma,pedido){const a=(AU.min||[]).find(x=>x.id==id);if(!a)return;try{await sbFn("meucorpo_aula_responder",{p_id:id,p_versao:a.versao,p_confirma:confirma,p_pedido:confirma?null:pedido||null})}catch(e){if(/mudou|desmarcou|já passou/.test(e.message)){AUULT=0;await auCarregar();draw(1)}throw e}
a.situacao=confirma?"confirmada":"remarcar";a.pedido=confirma?null:ptTxt(pedido,300)||null;draw(1);toast(confirma?"✅ Aula confirmada":`Pedido enviado. ${a.prof||"O professor"} vê na agenda.`)}
SHX.aur=id=>{const a=(AU.min||[]).find(x=>x.id==id);if(!a)return"";return`<h2 style="padding-right:44px">Pedir para remarcar</h2><p class="m" style="margin-top:0">${esc(auQuando(a))} com ${esc(a.prof||"o professor")}. O pedido aparece na agenda dele.</p><label for="aurtx">Quer sugerir outro dia ou horário? (opcional)</label><textarea id="aurtx" rows="3" maxlength="300" placeholder="Ex.: posso na quinta, às 19h"></textarea><button class="p wide" data-au="remok:${esc(a.id)}" style="margin-top:12px">Pedir para remarcar</button>`};

/* ================= Professor ================= */
async function auBusca(de,ate,vin){return await sbFn("meucorpo_agenda_prof",{p_de:de.toISOString(),p_ate:ate.toISOString(),p_vinculo:vin||null})||[]}
/* agenda da semana, em Meus alunos */
function auAgendaV(){const de=auSeg(AU.sem),ate=auMais(de,7),k=de.toISOString();if(AU.agK!=k){AU.agK=k;AU.ag=null;AU.erroAg="";setTimeout(async()=>{try{const L=await auBusca(de,ate);if(AU.agK!=k)return;AU.ag=L;AU.erroAg=""}catch(e){if(AU.agK!=k)return;AU.erroAg=e.message}pfPinta()},0)}
const L=AU.ag||[],pede=L.filter(a=>a.situacao=="remarcar"&&auFim(a)>Date.now()).length,hoje=td(),dias=[...Array(7)].map((_,i)=>auYmd(auMais(de,i)));
const corpo=AU.erroAg?`<p class="m" style="margin:0">${esc(AU.erroAg)}</p>`:AU.ag===null?`<p class="m">Carregando…</p>`:dias.map(k=>{const D=L.filter(a=>auYmd(new Date(a.inicio))==k);return D.length?`<h3 class="sec" style="margin-top:12px">${WD[wi(k)]}, ${fd(k).slice(0,5)}${k==hoje?" · hoje":""}</h3>${D.map(a=>`<button class="mi" data-au="ed:${esc(a.id)}"><span class="mic">${esc((a.aluno||"?")[0].toUpperCase())}</span><div style="min-width:0"><b>${esc(auHora(a.inicio))} · ${esc(a.aluno)}</b><small>${+a.dur||0} min · ${esc(auOnde(a))}</small><small>${auPill(a.situacao)}${a.situacao=="remarcar"&&a.pedido?" "+esc(a.pedido):""}</small></div>${I("chev",18)}</button>`).join("")}`:""}).join("")||`<p class="m">Nenhuma aula nesta semana.</p>`;
return`<div class="c"><div class="r sp"><h2 style="margin:0">Agenda da semana</h2><span style="display:flex;gap:6px;flex:0 0 auto"><button class="sm" data-au="sem:-1" aria-label="Semana anterior">‹</button>${AU.sem?`<button class="sm" data-au="sem:0">Hoje</button>`:""}<button class="sm" data-au="sem:1" aria-label="Próxima semana">›</button></span></div><small>${fd(dias[0]).slice(0,5)} a ${fd(dias[6]).slice(0,5)}${pede?` · ${pede} ${pede==1?"pedido":"pedidos"} para remarcar`:""}</small>${auFora(AU.erroAg)?`<p class="m" style="margin:8px 0 0">${esc(AU.erroAg)}</p>`:`${corpo}<button class="p wide" data-au="novo" style="margin-top:12px">${I("plus",18)} Marcar aula</button>`}</div>`}
/* aulas de um aluno, na tela dele */
function auAlunoCard(d){if(AU.alV!=d.id){AU.alV=d.id;AU.al=null;AU.erroAl="";const v=d.id,de=new Date(Date.now()-36e5);setTimeout(async()=>{try{const L=await auBusca(de,auMais(de,120),v);if(AU.alV!=v)return;AU.al=L;AU.erroAl=""}catch(e){if(AU.alV!=v)return;AU.erroAl=e.message}pfPinta()},0)}
const L=(AU.al||[]).filter(a=>auFim(a)>Date.now());
return`<div class="c"><h2>Aulas com ${esc(d.nome)}${L.length?" · "+L.length:""}</h2>${AU.erroAl?`<p class="m" style="margin:0">${esc(AU.erroAl)}</p>`:AU.al===null?`<p class="m">Carregando…</p>`:`${L.slice(0,12).map(a=>`<button class="mi" data-au="ed:${esc(a.id)}"><span class="mic">${I("user",20)}</span><div style="min-width:0"><b>${esc(auQuando(a))}</b><small>${+a.dur||0} min · ${esc(auOnde(a))}${a.serie?" · toda semana":""}</small><small>${auPill(a.situacao)}${a.situacao=="remarcar"&&a.pedido?" "+esc(a.pedido):""}</small></div>${I("chev",18)}</button>`).join("")||`<p class="m" style="margin-top:0">Nenhuma aula marcada.</p>`}${L.length>12?`<small>E mais ${L.length-12} depois dessas.</small>`:""}<button class="p wide" data-au="novo:${esc(d.id)}" style="margin-top:10px">${I("plus",18)} Marcar aula</button>`}</div>`}
const auRecarrega=()=>{AU.agK="";AU.alV="";draw(1)};
/* formulário (folha): marcar ou mudar */
function auForm(a,vin,aluno){const de=auSeg(AU.sem),dia=AU.sem>0?auYmd(de):td();AU.f=a?{id:a.id,vin:a.vinculo,aluno:a.aluno,d:auYmd(new Date(a.inicio)),h:auHora(a.inicio),dur:+a.dur,online:!!a.online,local:a.local||"",obs:a.obs||"",serie:!!a.serie,prox:false,sit:a.situacao,pedido:a.pedido||""}
:{vin:vin||"",aluno:aluno||"",fixo:!!vin,d:dia,h:"",dur:60,online:false,local:"",obs:"",rep:false,sem:4};openSheet("auf")}
SHX.auf=()=>{const f=AU.f;if(!f)return"";const al=f.aluno?esc(f.aluno):"o aluno",A=PF.alunos||[],sel=(L,v,t)=>L.map(x=>`<option value="${x}" ${x==v?"selected":""}>${t(x)}</option>`).join("");
return`<h2 style="padding-right:44px">${f.id?`Aula com ${al}`:f.fixo?`Marcar aula com ${al}`:"Marcar aula"}</h2>
${f.id&&f.sit=="remarcar"?`<div class="c warn" style="margin:0 0 12px"><b>${al} pediu para remarcar</b>${f.pedido?`<p class="m" style="margin:4px 0 0;overflow-wrap:anywhere">${esc(f.pedido)}</p>`:""}</div>`:""}
${!f.id&&!f.fixo?`<label for="au_al">Aluno</label><select id="au_al" data-auv="vin"><option value="">Escolha o aluno</option>${A.map(x=>`<option value="${esc(x.id)}" ${x.id==f.vin?"selected":""}>${esc(x.nome)}</option>`).join("")}</select>`:""}
<div class="r" style="margin-top:10px"><div><label for="au_d">Dia</label><input id="au_d" type="date" data-auv="d" value="${esc(f.d)}"></div><div><label for="au_h">Hora</label><input id="au_h" type="time" data-auv="h" value="${esc(f.h)}"></div></div>
<label for="au_dur" style="margin-top:10px">Duração</label><select id="au_dur" data-auv="dur">${sel(AU_DUR.includes(f.dur)?AU_DUR:[...AU_DUR,f.dur].sort((a,b)=>a-b),f.dur,x=>x+" minutos")}</select>
<div class="tg" role="group" aria-label="Onde" style="margin:12px 0 4px"><button class="${f.online?"":"on"}" data-au="onde:0" aria-pressed="${!f.online}">Presencial</button><button class="${f.online?"on":""}" data-au="onde:1" aria-pressed="${f.online}">Online</button></div>
<label for="au_lo">${f.online?"Link ou aplicativo (opcional)":"Local (opcional)"}</label><input id="au_lo" data-auv="local" maxlength="120" autocomplete="off" placeholder="${f.online?"Ex.: Google Meet, o link vai por recado":"Ex.: academia do condomínio"}" value="${esc(f.local)}">
<label for="au_ob" style="margin-top:10px">Observação (opcional)</label><textarea id="au_ob" data-auv="obs" rows="2" maxlength="300" placeholder="Ex.: traga a faixa elástica">${esc(f.obs)}</textarea>
${f.id?(f.serie?`<label style="margin-top:12px">Esta aula se repete toda semana. Mudar:</label><div class="tg" role="group"><button class="${f.prox?"":"on"}" data-au="prox:0" aria-pressed="${!f.prox}">Só esta</button><button class="${f.prox?"on":""}" data-au="prox:1" aria-pressed="${!!f.prox}">Esta e as próximas</button></div>`:"")
:`<div class="lv"><span><b>Repetir toda semana</b><small>No mesmo dia da semana e na mesma hora</small></span><button class="sw ${f.rep?"on":""}" data-au="rep" aria-label="Repetir toda semana" aria-pressed="${!!f.rep}"><i></i></button></div>${f.rep?`<label for="au_sem">Por quantas semanas</label><select id="au_sem" data-auv="sem">${sel(AU_SEM,f.sem,x=>x+" semanas")}</select>`:""}`}
<button class="p wide lg" data-au="salva" style="margin-top:14px">${f.id?"Salvar":"Marcar aula"}</button>${f.id?`<button class="wide ghost" data-au="desm" style="color:var(--wa);margin-top:8px">Desmarcar${f.serie&&f.prox?" esta e as próximas":""}</button>`:""}
<p class="m">${f.id?`Mudar o dia, a hora, a duração ou o local volta a resposta de ${al} para “a confirmar”.`:`${al==="o aluno"?"O aluno":al} vê a aula no app e pode confirmar ou pedir para remarcar.`} Cerca de 2 horas antes, o app lembra o aluno.</p>`};
/* mesma hora de outra aula já carregada? */
function auChoque(ini,fim,id){return[...(AU.ag||[]),...(AU.al||[])].find(b=>b.id!=id&&new Date(b.inicio).getTime()<fim&&auFim(b)>ini)}
async function auSalvar(b){const f=AU.f;if(!f)return;if(!f.vin){toast("Escolha o aluno.");return}if(!f.d||!f.h){toast("Escolha o dia e a hora.");return}const ini=new Date(f.d+"T"+f.h);if(isNaN(ini)){toast("Confira o dia e a hora.");return}
if(!f.id&&ini.getTime()<Date.now()-6e4){toast("Escolha um horário que ainda não passou.");return}const fim=ini.getTime()+f.dur*6e4,nome=f.aluno||((PF.alunos||[]).find(x=>x.id==f.vin)||{}).nome||"o aluno";
const par={p_inicio:ini.toISOString(),p_dur:+f.dur,p_online:!!f.online,p_local:ptTxt(f.local,120)||null,p_obs:String(f.obs||"").trim().slice(0,300)||null};
const vai=()=>pfFaz(b,async()=>{if(f.id)await sbFn("meucorpo_aula_mudar",{p_id:f.id,...par,p_proximas:!!(f.serie&&f.prox)});else await sbFn("meucorpo_aula_marcar",{p_vinculo:f.vin,...par,p_semanas:f.rep?+f.sem:1});
AU.f=null;closeSheet();auRecarrega();toast(f.id?"Aula salva":`✅ ${f.rep?f.sem+" aulas marcadas":"Aula marcada"} com ${nome}`)});
const c=auChoque(ini.getTime(),fim,f.id);if(c)ask(`Você já tem aula com ${esc(c.aluno||nome)} das ${auHora(c.inicio)} às ${auHora(new Date(auFim(c)).toISOString())} nesse dia. Marcar assim mesmo?`,"Marcar assim mesmo",()=>{openSheet("auf");vai()});else vai()}

/* ================= Eventos ================= */
document.addEventListener("input",e=>{const k=e.target.dataset&&e.target.dataset.auv;if(!k||!AU.f)return;const v=e.target.value;AU.f[k]=k=="dur"||k=="sem"?+v:v;if(k=="vin")AU.f.aluno=((PF.alunos||[]).find(x=>x.id==v)||{}).nome||""});
document.addEventListener("change",e=>{const k=e.target.dataset&&e.target.dataset.auv;if(!k||!AU.f)return;const v=e.target.value;AU.f[k]=k=="dur"||k=="sem"?+v:v;if(k=="vin")AU.f.aluno=((PF.alunos||[]).find(x=>x.id==v)||{}).nome||""});
document.addEventListener("click",e=>{const b=e.target.closest("[data-au]");if(!b||b.disabled)return;const D=b.dataset.au,p=D.indexOf(":"),a=p<0?D:D.slice(0,p),v=p<0?"":D.slice(p+1),f=AU.f;
/* aluno */
if(a=="abre"){tab="mais";sub="prof";PF.vista="aluno";PF.al=null;PT.ed=false;PT.det=null;PT.ver=null;draw();return}
if(a=="conf"){pfFaz(b,()=>auResponder(v,true));return}
if(a=="rem"){AU.rid=v;openSheet("aur:"+v);return}
if(a=="remok"){const t=document.getElementById("aurtx");pfFaz(b,async()=>{await auResponder(v,false,t?t.value:"");closeSheet()});return}
/* professor */
if(a=="sem"){AU.sem=+v?AU.sem+(+v):0;draw(1);return}
if(a=="novo"){auForm(null,v,v&&PF.al&&PF.al.d?PF.al.d.nome:"");return}
if(a=="ed"){const x=[...(AU.ag||[]),...(AU.al||[])].find(y=>y.id==v);if(x)auForm(x);return}
if(!f)return;
if(a=="onde"){f.online=v=="1";renderSheet();return}if(a=="rep"){f.rep=!f.rep;renderSheet();return}if(a=="prox"){f.prox=v=="1";renderSheet();return}
if(a=="salva"){auSalvar(b);return}
if(a=="desm"){const prox=!!(f.serie&&f.prox),id=f.id;ask(`Desmarcar ${prox?"esta e as próximas aulas":"esta aula"} com ${esc(f.aluno)}? ${prox?"Elas somem":"Ela some"} do app do aluno.`,"Desmarcar",async()=>{try{const n=await sbFn("meucorpo_aula_desmarcar",{p_id:id,p_proximas:prox});toast(n>1?`${n} aulas desmarcadas`:"Aula desmarcada")}catch(x){toast(x.message)}AU.f=null;auRecarrega()})}});
