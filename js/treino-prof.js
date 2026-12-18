/* Vallen Fitness · treino do professor: o profissional (Mais → Profissional → Meus alunos) monta um treino e manda;
   o aluno vê antes e escolhe aceitar ou recusar. Nada muda no treino do aluno sem ele aceitar, e o treino que ele
   tinha fica guardado (S.tr.antes) para voltar quando quiser.
   O treino chega de outra pessoa: passa por ptLimpa (tipos, tamanhos e quantidades) e aparece sempre com esc().
   Banco: docs/sql/2026-12-17-treino-do-professor.sql. Nível do professor: PLANO_PROFESSOR, em js/plano.js.
   Arquivos carregados em ordem pelo index.html (scripts comuns, escopo global compartilhado).
   Criado e desenvolvido por VALLEN TECNOLOGIA

   Treino: {n, obs, fichas: [{n, ex: [{id, n, g, t, u: "r"|"s", s, lo, hi, rest, kg, obs, dica}]}]}
   No aluno: S.tr.prog = "pf" e S.tr.pfa = id do treino em uso; S.tr.pf = os aceitos [{id, prof, em, t}];
   S.tr.pn = nome das fichas pela chave (fica para o histórico); S.tr.px = exercícios que só o professor tinha.
   No professor: S.ptr = {vin, aluno, t}, o rascunho (não se perde se o app fechar). */

const PT_MAX={fichas:7,ex:15,guarda:6};
let PT={rec:null,erroRec:"",ver:null,env:null,envV:"",erroEnv:"",det:null,ed:false,f:0,ab:-1,q:"",mod:null,env2:null,erroB:""},PTULT=0,PTBUSY=0;
const ehPT=k=>/^P[0-9a-f]{8}F\d$/.test(k||"");
/* chave de cada ficha nos registros do aluno; o banco usa o mesmo começo (private.meucorpo_treino_chave) */
const ptChave=(id,i)=>"P"+String(id).replace(/-/g,"").slice(0,8)+"F"+(i+1);
const ptProprio=id=>/^(meu_|pf_)/.test(id);   // exercício criado por alguém: o nome vem junto com o treino
const ptTxt=(s,max)=>String(s==null||typeof s=="object"?"":s).replace(/[<>\u0000-\u001f]/g," ").replace(/\s+/g," ").trim().slice(0,max);
const ptNum=(v,lo,hi,pad,casas=0)=>{const n=typeof v=="number"&&isFinite(v)?v:pad;return n==null?null:+Math.min(hi,Math.max(lo,n)).toFixed(casas)};
/* só deixa passar o que é conhecido; devolve null se não der para usar */
function ptLimpa(t){if(!t||typeof t!="object"||!Array.isArray(t.fichas))return null;
const F=t.fichas.slice(0,PT_MAX.fichas).map((f,i)=>{const ja=new Set(),ex=(f&&Array.isArray(f.ex)?f.ex:[]).slice(0,PT_MAX.ex).map(x=>{if(!x||typeof x!="object"||!/^[a-z0-9_]{2,40}$/.test(x.id)||!Object.prototype.hasOwnProperty.call(GR,x.g)||ja.has(x.id))return null;ja.add(x.id);const lo=ptNum(x.lo,1,600,10);
return{id:x.id,n:ptTxt(x.n,70)||"Exercício",g:x.g,t:x.t=="A"?"A":"C",u:x.u=="s"?"s":"r",s:ptNum(x.s,1,10,3),lo,hi:ptNum(x.hi,lo,600,lo),rest:ptNum(x.rest,0,600,60),kg:ptNum(x.kg,0,1000,null,2),obs:ptTxt(x.obs,200),dica:ptTxt(x.dica,400)}}).filter(Boolean);
return{n:ptTxt(f&&f.n,40)||"Ficha "+String.fromCharCode(65+i),ex}}).filter(f=>f.ex.length);
return F.length?{n:ptTxt(t.n,60)||"Treino",obs:ptTxt(t.obs,400),fichas:F}:null}
const ptNome=x=>{const e=ptProprio(x.id)?null:EXF(x.id);return e?e[1]:x.n};
const ptIcone=x=>xa((ptProprio(x.id)?null:EXF(x.id))||["-",x.n,x.g]);
const ptKg=k=>String(k).replace(".",",")+" kg";
const ptRes=x=>`${x.s??"–"} × ${x.lo==x.hi?x.lo??"–":`${x.lo??"–"}–${x.hi??"–"}`}${x.u=="s"?" s":" reps"}${x.kg!=null?" · "+ptKg(x.kg):""} · descanso ${fmtT(x.rest||0)}`;
const ptQtd=t=>{const n=t.fichas.reduce((a,f)=>a+f.ex.length,0);return`${t.fichas.length} ${t.fichas.length==1?"ficha":"fichas"} · ${n} ${n==1?"exercício":"exercícios"}`};
/* o treino inteiro, só para ler */
const ptFichasV=t=>`${t.obs?`<div class="c tip"><h2>Observação do professor</h2><p class="m" style="margin:0;overflow-wrap:anywhere">${esc(t.obs)}</p></div>`:""}${t.fichas.map(f=>`<div class="c"><h2>${esc(f.n)}</h2>${f.ex.map(x=>`<div class="xr">${ptIcone(x)}<div><b>${esc(ptNome(x))}</b><small>${esc(ptRes(x))}</small>${x.obs?`<small class="ptobs">${esc(x.obs)}</small>`:""}</div></div>`).join("")}</div>`).join("")}`;

/* ================= O treino aceito dentro da aba Treino ================= */
const ptAtivo=()=>S.tr.prog=="pf"?(S.tr.pf||[]).find(x=>x.id==S.tr.pfa)||null:null;
const isPF=()=>!!ptAtivo();
const ptKeys=()=>{const a=ptAtivo();return a.t.fichas.map((f,i)=>ptChave(a.id,i))};
/* exercício com as séries, a carga e o descanso do professor no lugar dos números do app */
const ptEx=(b,pr)=>{const e=b.slice();e[7]=pr;return e};
function ptSess(key){for(const a of S.tr.pf||[]){const f=a.t.fichas.find((x,i)=>ptChave(a.id,i)==key);if(f)return f.ex.map((x,i)=>{const b=EXF(x.id);if(!b)return null;const e=ptEx(b,{s:x.s,lo:x.lo,hi:x.hi,rest:x.rest,u:x.u=="s"?" s":" reps",kg:x.kg,obs:x.obs,prof:key.slice(0,10)});return{sk:key+":"+i,e,o:[e]}}).filter(Boolean)}return[]}
/* no treino aberto, a receita fica em x.pr: trocar de programa no meio não atrapalha */
const exDe=x=>{const b=EXF(x.id);return x.pr&&b?ptEx(b,x.pr):b};
/* a primeira vez usa a carga do professor; depois, a progressão normal do app, sem a semana de descarga dele */
function ptSug(e,pr,f){const p=e[7],ja=S.tr.ses.some(s=>String(s.key).startsWith(p.prof)&&s.ex.some(x=>x.id==e[0]));if(!ja&&p.kg!=null)return{kg:p.kg,txt:`Carga sugerida pelo professor: ${ptKg(p.kg)}. Ajuste se precisar.`};return sug0(e,pr,{...f,dl:0})}
const ptObs=e=>e[7]&&e[7].prof&&e[7].obs?`<small class="ptobs">${esc(e[7].obs)}</small>`:"";
/* nomes das fichas (TN) e exercícios que só o professor tinha (EXL). O norm() chama a cada dado novo da nuvem. */
function addProf(){try{for(let i=EXL.length-1;i>=0;i--)if(EXL[i][0].startsWith("pf_"))EXL.splice(i,1);Object.entries(S.tr.px||{}).forEach(([id,m])=>{if(/^pf_[a-z0-9_]+$/.test(id)&&m&&GR[m.g])EXL.push([id,limpaNome(m.n)||"Exercício",m.g,"","",m.t=="A"?"A":"C",esc(m.dica||"Exercício enviado pelo seu professor. Na dúvida, pergunte a ele."),{s:3,lo:10,hi:12,rest:60,u:" reps",pf:1}])});Object.entries(S.tr.pn||{}).forEach(([k,n])=>{if(ehPT(k))TN[k]=limpaNome(n)||"Treino do professor"})}catch(e){}}
addProf();
/* guarda o treino aceito na conta do aluno */
function ptGuardar(r){const t=ptLimpa(r.treino);if(!t)throw new Error("Este treino veio com problema. Peça ao professor para mandar de novo.");const X=S.tr.px=S.tr.px||{},N=S.tr.pn=S.tr.pn||{};
t.fichas.forEach((f,i)=>{N[ptChave(r.id,i)]=f.n;f.ex.forEach(x=>{if(ptProprio(x.id)||!EXF(x.id)){x.id="pf_"+x.id.replace(/^(meu_|pf_)/,"");X[x.id]={n:x.n,g:x.g,t:x.t,dica:x.dica}}})});
const L=(S.tr.pf||[]).filter(x=>x.id!=r.id);L.unshift({id:r.id,prof:ptTxt(r.prof,60)||"Professor",em:td(),t});
while(L.length>PT_MAX.guarda)L.splice(L.map(x=>x.id!=S.tr.pfa).lastIndexOf(true),1);   // guarda os mais novos e nunca tira o que está em uso
S.tr.pf=L;addProf()}
const PT_DIAS={1:[0],2:[0,3],3:[0,2,4],4:[0,1,3,4],5:[0,1,2,3,4],6:[0,1,2,3,4,5],7:[0,1,2,3,4,5,6]};
function ptUsar(id){const a=(S.tr.pf||[]).find(x=>x.id==id);if(!a)return;if(S.tr.prog!="pf")S.tr.antes={prog:S.tr.prog||"app",cfg:S.tr.cfg?JSON.parse(JSON.stringify(S.tr.cfg)):null,start:S.tr.start||null,em:td()};
S.tr.prog="pf";S.tr.pfa=id;if(!S.tr.cfg)S.tr.cfg={loc:"acad",eq:[...LOC[0][2]],dias:[...PT_DIAS[a.t.fichas.length]],dur:60,hora:"18:00",exp:"int",lim:[]};S.tr.start=S.tr.start||td();TSEL=null;TD=null;sv()}
/* volta para o treino de antes, na mesma semana do bloco em que ele parou */
function ptVoltar(){const a=S.tr.antes||{prog:"app",cfg:S.tr.cfg||null,start:S.tr.start,em:td()};S.tr.prog=a.prog=="sf"?"sf":"app";S.tr.cfg=a.cfg||null;if(a.start&&a.em)S.tr.start=diaAnt(a.start,-Math.max(0,days(a.em,td())));else delete S.tr.start;delete S.tr.antes;delete S.tr.pfa;TSEL=null;TD=null;sv()}
/* cartão em Treino → Programa, Treino → Ajustes e Mais → Profissional */
function ptGuardados(){const L=S.tr.pf||[],a=ptAtivo();if(!L.length)return"";
return`<div class="c"><h2>Treinos do professor</h2>${L.map(x=>`<div class="xr"><div><b>${esc(x.t.n)}</b><small>${esc(x.prof)} · aceito em ${fd(x.em)} · ${ptQtd(x.t)}</small></div>${a==x?`<span class="pill" style="background:#15803d">em uso</span>`:`<button class="sm" data-tp="usar:${esc(x.id)}" aria-label="Usar o treino ${esc(x.t.n)}">Usar</button>`}<button class="ib" data-sheet="ptv:${esc(x.id)}" aria-label="Ver o treino ${esc(x.t.n)}">${I("chev",18)}</button></div>`).join("")}${a?`<button class="wide" data-tp="voltar" style="margin-top:12px">Voltar para o treino que eu tinha</button><small style="margin-top:6px">O seu treino anterior está guardado. Este também continua aqui, para usar de novo.</small>`:`<small style="margin-top:8px">O seu treino de agora fica guardado se você trocar.</small>`}</div>`}
SHX.ptv=id=>{const x=(S.tr.pf||[]).find(y=>y.id==id);return x?`<h2 style="padding-right:44px">${esc(x.t.n)}</h2><p class="m">Montado por ${esc(x.prof)}</p>${ptFichasV(x.t)}`:""};

/* ================= Aluno: aviso, ver antes, aceitar ou recusar ================= */
const ptTem=id=>(S.tr.pf||[]).some(x=>x.id==id);
/* esperando resposta, ou aceito numa hora em que a internet caiu antes de guardar aqui */
const ptPend=()=>(PT.rec||[]).filter(r=>r.situacao=="esperando"||r.situacao=="aceito"&&!ptTem(r.id));
async function ptCarregar(){if(PTBUSY)return;PTBUSY=1;PTULT=Date.now();const foto=()=>JSON.stringify([ptPend(),PT.erroRec]),antes=foto();try{PT.rec=await sbFn("meucorpo_treinos_recebidos")||[];PT.erroRec="";avpSync()}catch(e){PT.erroRec=e.message}finally{PTBUSY=0}if(foto()!=antes&&(tab=="mais"&&sub=="prof"||tab=="inicio"))draw(1)}
/* aviso no Início (confere no máximo a cada 30 min, e só quem já usou o Profissional) */
function ptInicio(){if(window.SB&&S.prof&&Date.now()-PTULT>18e5)setTimeout(ptCarregar,0);const L=ptPend();return L.length?`<div class="c act tap" data-tp="aviso"><div class="ai o">${I("gym")}</div><div style="min-width:0"><small>${esc(L[0].prof||"Profissional")}</small><b>Seu professor mandou um treino</b><span class="m">${esc(L[0].nome)} · toque para ver</span></div>${I("chev")}</div>`:""}
function ptAlunoV(temProf){if(temProf&&(PT.rec===null&&!PT.erroRec||Date.now()-PTULT>12e4))setTimeout(ptCarregar,0);
return`${ptPend().map(r=>`<div class="c" style="border:2px solid var(--tc)"><small>${r.situacao=="aceito"?"Você aceitou, mas o treino ainda não está em uso aqui":"Seu professor mandou um treino"}</small><h2 style="margin:2px 0">${esc(r.nome)}</h2><p class="m" style="margin:0 0 10px">${esc(r.prof||"Professor")} · ${pfData(r.em)}</p><button class="p wide" data-tp="ver:${esc(r.id)}">Ver o treino</button></div>`).join("")}${temProf&&PT.erroRec?`<div class="c"><h2>Treinos do professor</h2><p class="m" style="margin:0">${esc(PT.erroRec)}</p></div>`:""}${ptGuardados()}`}
const ptSemAba=()=>!!window.planoNivel&&planoNivel()<planoReq("treino");
const ptAvisoPlano=()=>ptSemAba()?`<div class="c warn"><b>O seu plano não tem a aba Treino</b><p class="m" style="margin:4px 0 0">Você pode aceitar e consultar este treino aqui, em Mais → Profissional. Para marcar séries, cargas e descanso na aba Treino, é preciso o plano ${PLANO_NOMES[planoReq("treino")]}.</p>${LOJA?"":`<button class="wide" data-gosub="assinatura" style="margin-top:10px">Ver planos</button>`}</div>`:"";
function ptVerV(){const r=PT.ver,t=ptLimpa(r.treino),volta=`<button class="ghost" data-tp="fecha" style="margin-bottom:12px">‹ Voltar</button>`;if(!t)return`${volta}<div class="c"><p class="w" style="margin:0">Este treino veio com problema. Peça ao professor para mandar de novo.</p></div>`;
return`${volta}<h2 style="margin:0">${esc(t.n)}</h2><p class="m" style="margin:2px 0 12px">Montado por ${esc(r.prof||"Professor")} · ${ptQtd(t)}</p>${ptAvisoPlano()}${ptFichasV(t)}
<div class="c"><p class="m" style="margin:0 0 12px">${S.tr.cfg?"O treino que você usa hoje fica guardado, e dá para voltar a ele quando quiser.":"Depois de aceitar, dá para mudar os dias em Treino → Ajustes."} Se você compartilha “Treinos”, ${esc(r.prof||"o professor")} vê as cargas e repetições que você fizer neste treino.</p><button class="p wide lg" data-tp="aceitar">${r.situacao=="aceito"?"Usar este treino":"Aceitar e usar este treino"}</button>${r.situacao=="aceito"?"":`<button class="wide ghost" data-tp="recusar">Recusar</button>`}</div>`}
async function ptResponder(aceita){const r=PT.ver;try{await sbFn("meucorpo_treino_responder",{p_id:r.id,p_versao:r.versao,p_aceita:aceita})}catch(e){if(/mudou|cancelou|já respondeu/.test(e.message)){await ptCarregar();PT.ver=ptPend().find(x=>x.id==r.id)||null;draw()}throw e}
if(aceita){ptGuardar(r);ptUsar(r.id)}PT.rec=(PT.rec||[]).filter(x=>x.id!=r.id);PT.ver=null;
if(aceita&&!ptSemAba()){tab="treino";sub=null;tv="hoje"}draw();toast(aceita?"✅ Treino aceito. O anterior ficou guardado.":"Treino recusado")}

/* ================= Professor: treinos de um aluno ================= */
const PT_SIT={esperando:["esperando resposta","#b45309"],aceito:["aceito","#15803d"],recusado:["recusado","#64748b"]};
const ptPill=s=>{const x=PT_SIT[s]||PT_SIT.esperando;return`<span class="pill" style="background:${x[1]}">${x[0]}</span>`};
const ptPode=()=>!window.planoNivel||planoNivel()>=PLANO_PROFESSOR;
async function ptEnvios(v){PT.envV=v;try{const L=await sbFn("meucorpo_treinos_do_aluno",{p_vinculo:v})||[];if(PT.envV!=v)return;PT.env=L;PT.erroEnv=""}catch(e){if(PT.envV!=v)return;PT.env=null;PT.erroEnv=e.message}pfPinta()}
/* nome das fichas, para a tabela de treinos do aluno (ACOMP) */
const ptNomes=()=>{const o={};(PT.env||[]).forEach(t=>(t.fichas||[]).forEach((n,i)=>{o[ptChave(t.id,i)]=String(n)}));return o};
const ptFeitos=t=>t.situacao!="aceito"?"":t.feitos==null?" · não compartilha os treinos":t.feitos?` · feito ${t.feitos} ${t.feitos==1?"vez":"vezes"}`:" · ainda não fez";
function ptAlunoCard(d){if(PT.envV!=d.id){PT.env=null;PT.erroEnv="";setTimeout(()=>ptEnvios(d.id),0)}const r=S.ptr,meu=r&&r.vin==d.id;
return`<div class="c"><h2>Treinos para ${esc(d.nome)}</h2>${PT.erroEnv?`<p class="m" style="margin:0">${esc(PT.erroEnv)}</p>`:PT.env===null?`<p class="m">Carregando…</p>`:`${PT.env.map(t=>`<button class="mi" data-tp="det:${esc(t.id)}"><span class="mic">${I("gym",20)}</span><div style="min-width:0"><b>${esc(t.nome)}</b><small>${ptPill(t.situacao)} ${pfData(t.situacao=="esperando"?t.em:t.respondido)}${ptFeitos(t)}</small></div>${I("chev",18)}</button>`).join("")||`<p class="m" style="margin-top:0">Monte um treino e mande. ${esc(d.nome)} vê antes e escolhe se aceita.</p>`}
${meu?`<div class="sugg" style="margin:10px 0"><div style="min-width:0"><small>Rascunho</small>${esc(r.t.n||"Sem nome")}</div><button class="sm" data-tp="apagaras" style="flex:0 0 auto">Apagar</button><button class="p sm" data-tp="edita" style="flex:0 0 auto">Continuar</button></div>`:`<button class="p wide" data-tp="novo" style="margin-top:10px">${I("plus",18)} Montar treino</button>`}`}</div>`}
/* um envio: conteúdo, resposta e o que foi feito */
async function ptAbrir(id){PT.det={id};draw();try{const d=await sbFn("meucorpo_treino_abrir",{p_id:id});if(!PT.det||PT.det.id!=id)return;PT.det=d?{id,d}:{id,erro:"Este treino não existe mais."}}catch(e){if(!PT.det||PT.det.id!=id)return;PT.det={id,erro:e.message}}pfPinta()}
function ptFeitoV(d,t){if(d.situacao!="aceito")return"";if(!Array.isArray(d.feito))return`<div class="c"><h2>O que foi feito</h2><p class="m" style="margin:0">${esc(d.aluno)} não compartilha a parte “Treinos” com você. Dá para ligar no app do aluno, em Mais → Profissional → Mudar o que vê.</p></div>`;
const nomes={},ficha={};t.fichas.forEach((f,i)=>{ficha[ptChave(d.id,i)]=f.n;f.ex.forEach(x=>{nomes[x.id]=nomes["pf_"+x.id.replace(/^(meu_|pf_)/,"")]=ptNome(x)})});
const tem=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),nm=id=>tem(nomes,id)?nomes[id]:!ptProprio(String(id))&&EXF(id)?EXF(id)[1]:"Outro exercício",ser=z=>`${z.kg!=null?ptKg(z.kg)+" × ":""}${z.r??"–"}`;
return`<div class="c"><h2>O que foi feito${d.feito.length?" · "+d.feito.length:""}</h2>${d.feito.map(s=>`<details class="acc"><summary><span style="flex:1;min-width:0"><b>${esc(fd(s.d))} · ${esc(tem(ficha,s.key)?ficha[s.key]:"Ficha")}</b><small>${[s.dur!=null?s.dur+" min":"",s.rpe!=null?"esforço "+s.rpe+" de 10":""].filter(Boolean).map(esc).join(" · ")}</small></span>${I("chev",18)}</summary>${(s.ex||[]).map(x=>`<div class="er"><div style="min-width:0"><b>${esc(nm(x.id))}</b><small>${esc((x.sets||[]).map(ser).join(" · "))||"–"}</small></div></div>`).join("")}</details>`).join("")||`<p class="m" style="margin:0">Nenhum treino registrado ainda.</p>`}</div>`}
function ptDetV(){const p=PT.det,d=p.d,volta=`<button class="ghost" data-tp="fecha" style="margin-bottom:12px">‹ Voltar para o aluno</button>`;if(p.erro)return`${volta}<div class="c"><p class="w" style="margin:0">${esc(p.erro)}</p></div>`;if(!d)return`${volta}<div class="c"><p class="m" style="margin:0">Carregando…</p></div>`;const t=ptLimpa(d.treino);if(!t)return`${volta}<div class="c"><p class="w" style="margin:0">Não consegui abrir este treino.</p></div>`;
return`${volta}<h2 style="margin:0">${esc(t.n)}</h2><p class="m" style="margin:4px 0 12px">${ptPill(d.situacao)} ${esc(d.aluno)} · ${pfData(d.situacao=="esperando"?d.em:d.respondido)}</p>${ptFeitoV(d,t)}${ptFichasV(t)}<button class="p wide" data-tp="reenvia">Editar e reenviar</button><button class="wide" data-tp="modelo:det" style="margin-top:10px">Salvar como modelo</button>${d.situacao=="esperando"?`<button class="wide ghost" data-tp="cancela" style="color:var(--wa)">Cancelar o envio</button>`:""}`}

/* ================= Professor: montar ================= */
const ptFicha=()=>{const F=S.ptr.t.fichas;PT.f=Math.min(Math.max(0,PT.f),F.length-1);return F[PT.f]};
const ptLetra=(f,i)=>f.n||"Ficha "+String.fromCharCode(65+i);
function ptRasc(t,vin,aluno){S.ptr={vin,aluno,t:t||{n:"",obs:"",fichas:[{n:"",ex:[]}]}};PT.ed=true;PT.det=null;PT.f=0;PT.ab=-1;sv();draw()}
/* começar por cima de um rascunho que já tem exercícios: pergunta antes */
function ptComeca(fn){const r=S.ptr;if(r&&r.t.fichas.some(f=>f.ex.length))ask(`Você tem um rascunho${r.t.n?` (${esc(r.t.n)})`:""} para ${esc(r.aluno)}. Apagar e começar este?`,"Apagar rascunho",fn);else fn()}
function ptExV(x,i,total){const nm=esc(ptNome(x)),n=(k,l,v,m)=>`<div><label for="pt_${k}_${i}">${l}</label><input id="pt_${k}_${i}" data-tpv="${k}:${i}" inputmode="${m||"numeric"}" autocomplete="off" value="${v==null?"":String(v).replace(".",",")}"></div>`;
return`<details class="acc ptx" data-ptab="${i}" ${PT.ab==i?"open":""}><summary>${ptIcone(x)}<span style="flex:1;min-width:0"><b>${nm}</b><small id="pt_res_${i}">${esc(ptRes(x))}</small></span>${I("chev",18)}</summary>
<div class="r" style="margin-top:12px">${n("s","Séries",x.s)}${n("lo","Mínimo",x.lo)}${n("hi","Máximo",x.hi)}</div>
<div class="r" style="margin-top:10px">${n("kg","Carga (kg)",x.kg,"decimal")}${n("rest","Descanso (s)",x.rest)}<div><label for="pt_u_${i}">Contar em</label><select id="pt_u_${i}" data-tpv="u:${i}"><option value="r">reps</option><option value="s" ${x.u=="s"?"selected":""}>segundos</option></select></div></div>
<label for="pt_ob_${i}" style="margin-top:10px">Observação (opcional)</label><input id="pt_ob_${i}" data-tpv="ob:${i}" maxlength="200" placeholder="Ex.: desça em 3 segundos" value="${esc(x.obs)}">
<div class="r" style="margin-top:10px"><button class="sm" data-tp="sobe:${i}" ${i?"":"disabled"} aria-label="Subir ${nm}">↑ Subir</button><button class="sm" data-tp="desce:${i}" ${i<total-1?"":"disabled"} aria-label="Descer ${nm}">↓ Descer</button><button class="sm" data-tp="tira:${i}" style="color:var(--wa)" aria-label="Tirar ${nm}">Tirar</button></div></details>`}
function ptEdV(){const r=S.ptr,t=r.t,f=ptFicha(),al=esc(r.aluno),esp=PT.envV==r.vin&&(PT.env||[]).find(x=>x.situacao=="esperando");
return`<button class="ghost" data-tp="sai" style="margin-bottom:12px">‹ Voltar (o rascunho fica guardado)</button><h2 style="margin:0 0 12px">Treino para ${al}</h2>
<div class="c"><label for="pt_n">Nome do treino</label><input id="pt_n" data-tpv="n" maxlength="60" placeholder="Ex.: Força, 3 vezes por semana" value="${esc(t.n)}"><label for="pt_obs" style="margin-top:12px">Observação geral (opcional)</label><textarea id="pt_obs" data-tpv="obs" rows="2" maxlength="400" placeholder="Ex.: aqueça 10 minutos antes">${esc(t.obs)}</textarea><button class="wide" data-tp="base" style="margin-top:12px">Começar de um pronto</button></div>
<div class="sg" role="group" aria-label="Fichas">${t.fichas.map((x,i)=>`<button class="${i==PT.f?"on":""}" id="pt_tab_${i}" data-tp="ficha:${i}" aria-pressed="${i==PT.f}">${esc(ptLetra(x,i))}</button>`).join("")}${t.fichas.length<PT_MAX.fichas?`<button data-tp="fichan">+ Ficha</button>`:""}</div>
<div class="c"><label for="pt_fn">Nome desta ficha</label><input id="pt_fn" data-tpv="fn" maxlength="40" placeholder="Ex.: Peito e tríceps" value="${esc(f.n)}"><div style="margin-top:12px">${f.ex.map((x,i)=>ptExV(x,i,f.ex.length)).join("")||`<p class="m">Nenhum exercício nesta ficha ainda.</p>`}</div><button class="add" data-tp="busca">${I("plus",18)} Adicionar exercício</button>${t.fichas.length>1?`<button class="wide ghost" data-tp="fichax">Apagar esta ficha</button>`:""}</div>
${esp?`<p class="m">${al} ainda não respondeu ao treino “${esc(esp.nome)}”. Este toma o lugar dele.</p>`:""}<button class="p wide lg" data-tp="envia">Enviar para ${al}</button><button class="wide" data-tp="modelo:ras" style="margin:10px 0 0">Salvar como modelo</button><p class="m">A carga é uma sugestão: deixe em branco se o aluno for escolher. ${al} vê o treino antes e decide se aceita.</p>`}
/* busca de exercícios: o catálogo do app e os criados pelo professor */
const ptCat=()=>{const ja=new Set();return EXL.filter(e=>{const k=nrm(e[1]);if(!exVivo(e)||e[0].startsWith("pf_")||ja.has(k))return false;ja.add(k);return true})};
function ptLista(){const q=nrm(PT.q.trim()),ja=new Set(ptFicha().ex.map(x=>x.id)),L=ptCat().filter(e=>!q||nrm(e[1]+" "+GR[e[2]]).includes(q));return L.map(e=>{const tem=ja.has(e[0]);return`<button class="mi" data-tp="add:${e[0]}" aria-pressed="${tem}">${xa(e)}<div style="min-width:0"><b>${e[1]}</b><small>${GR[e[2]]}${e[7]&&e[7].meu?" · criado por você":""}</small></div><span class="addc" ${tem?`style="background:#15803d"`:""}>${I(tem?"check":"plus",18)}</span></button>`}).join("")||`<p class="m">Nada encontrado. Você pode criar o exercício no botão abaixo.</p>`}
SHX.ptx=()=>`<h2 style="padding-right:44px">Adicionar em ${esc(ptLetra(ptFicha(),PT.f))}</h2><label for="ptxq">Buscar por nome ou músculo</label><input id="ptxq" autocomplete="off" placeholder="Ex.: supino ou costas" value="${esc(PT.q)}"><button class="p wide" data-close="1" style="margin:10px 0">Pronto</button><div id="ptxl">${ptLista()}</div><button class="wide ghost" data-mexnovo="1">${I("plus",16)} Criar exercício novo</button>`;
function ptAdd(id){const f=ptFicha(),i=f.ex.findIndex(x=>x.id==id);if(i>=0){f.ex.splice(i,1);PT.ab=-1}else{if(f.ex.length>=PT_MAX.ex){toast(`Até ${PT_MAX.ex} exercícios por ficha.`);return}const e=EXF(id);if(!e)return;const p=presc(e,{sc:3,sa:3},0),m=(S.tr.meus||[]).find(x=>x.id==id);f.ex.push({id,n:e[1],g:e[2],t:e[5],u:p.u==" s"?"s":"r",s:p.s,lo:p.lo,hi:p.hi,rest:p.rest,kg:null,obs:"",dica:m?ptTxt(m.dica,400):""})}sv();$("#ptxl").innerHTML=ptLista();draw(1)}
/* modelos e treinos já enviados, para começar daí */
async function ptBase(){PT.erroB="";PT.mod=PT.env2=null;openSheet("ptb");try{[PT.mod,PT.env2]=(await Promise.all([sbFn("meucorpo_treino_modelos_meus"),sbFn("meucorpo_treinos_enviados")])).map(x=>x||[])}catch(e){PT.erroB=e.message}if(SH&&SH.k=="ptb")renderSheet()}
SHX.ptb=()=>`<h2 style="padding-right:44px">Começar de um pronto</h2>${PT.erroB?`<p class="w">${esc(PT.erroB)}</p>`:!PT.mod?`<p class="m">Carregando…</p>`:`<h3 class="sec" style="margin-top:12px">Seus modelos</h3>${PT.mod.map(m=>`<div class="xr"><div><b>${esc(m.nome)}</b></div><button class="ib" data-tp="modx:${esc(m.id)}" aria-label="Apagar o modelo ${esc(m.nome)}">${I("x",16)}</button><button class="p sm" data-tp="modu:${esc(m.id)}" aria-label="Usar o modelo ${esc(m.nome)}">Usar</button></div>`).join("")||`<p class="m">Nenhum ainda. Monte um treino e toque em Salvar como modelo.</p>`}<h3 class="sec" style="margin-top:16px">Já enviados</h3>${PT.env2.map(m=>`<div class="xr"><div><b>${esc(m.nome)}</b><small>${esc(m.aluno)} · ${pfData(m.em)}</small></div><button class="sm" data-tp="copia:${esc(m.id)}" aria-label="Copiar o treino ${esc(m.nome)}, de ${esc(m.aluno)}">Copiar</button></div>`).join("")||`<p class="m">Nenhum ainda.</p>`}`}`;
function ptTroca(t){const n=ptLimpa(t);if(!n){toast("Não consegui abrir este treino.");return}const r=S.ptr;ptComeca(()=>{closeSheet();ptRasc(n,r.vin,r.aluno)})}
/* confere antes de mandar; leva a pessoa até o exercício com problema */
function ptConfere(t){const F=t.fichas,erro=(f,i,m)=>{PT.f=f;PT.ab=i;draw(1);return m},entre=(v,a,b)=>typeof v=="number"&&v>=a&&v<=b;if(!ptTxt(t.n,60))return"Dê um nome ao treino.";
for(let f=0;f<F.length;f++){if(!F[f].ex.length)return erro(f,-1,`A ficha “${ptLetra(F[f],f)}” está sem exercícios.`);for(let i=0;i<F[f].ex.length;i++){const x=F[f].ex[i],m=!entre(x.s,1,10)?"as séries (de 1 a 10)":!entre(x.lo,1,600)||!entre(x.hi,x.lo,600)?"o mínimo e o máximo (o máximo não pode ser menor)":!entre(x.rest,0,600)?"o descanso (de 0 a 600 segundos)":x.kg!=null&&!entre(x.kg,0,1000)?"a carga (de 0 a 1000 kg)":"";if(m)return erro(f,i,`${ptNome(x)}: confira ${m}.`)}}return""}
async function ptModelo(t,trocar){try{await sbFn("meucorpo_treino_modelo_salvar",{p_treino:ptLimpa(t),p_trocar:!!trocar});toast("✅ Modelo salvo")}catch(e){if(!trocar&&/Já existe um modelo/.test(e.message))ask(`Já existe um modelo com o nome ${esc(t.n)}. Trocar pelo de agora?`,"Trocar",()=>ptModelo(t,true));else toast(e.message)}}

/* ================= Eventos ================= */
document.addEventListener("input",e=>{const t=e.target;if(t.id=="ptxq"){PT.q=t.value;$("#ptxl").innerHTML=ptLista();return}const v=t.dataset&&t.dataset.tpv;if(!v||!S.ptr)return;const[k,i]=v.split(":"),T=S.ptr.t,f=ptFicha();
if(k=="n"||k=="obs"){T[k]=t.value;return}if(k=="fn"){f.n=t.value;$("#pt_tab_"+PT.f).textContent=ptLetra(f,PT.f);return}
const x=f.ex[+i];if(!x)return;if(k=="ob")x.obs=t.value;else if(k=="u")x.u=t.value;else{const n=num(t.value);x[k]=n==null||isNaN(n)?null:k=="kg"?Math.round(n*100)/100:Math.round(n)}$("#pt_res_"+i).textContent=ptRes(x)});
document.addEventListener("change",e=>{if(e.target.dataset&&e.target.dataset.tpv&&S.ptr)sv()});
document.addEventListener("toggle",e=>{const i=e.target.dataset&&e.target.dataset.ptab;if(i==null||!e.target.isConnected)return;if(e.target.open)PT.ab=+i;else if(PT.ab==+i)PT.ab=-1},true);
document.addEventListener("click",e=>{const b=e.target.closest("[data-tp]");if(!b||b.disabled)return;const D=b.dataset.tp,p=D.indexOf(":"),a=p<0?D:D.slice(0,p),v=p<0?"":D.slice(p+1),r=S.ptr,pinta=()=>{sv();draw(1)};
/* aluno */
if(a=="aviso"){tab="mais";sub="prof";PF.vista="aluno";PF.al=null;PT.ed=false;PT.det=null;PT.ver=ptPend()[0]||null;draw();return}
if(a=="ver"){PT.ver=ptPend().find(x=>x.id==v)||null;draw();return}
if(a=="fecha"){PT.ver=PT.det=null;draw();return}
if(a=="aceitar"){pfFaz(b,()=>ptResponder(true));return}
if(a=="recusar"){ask("Recusar este treino? O professor vê que você recusou. O seu treino de hoje continua igual.","Recusar",()=>ptResponder(false).catch(x=>toast(x.message)));return}
if(a=="usar"){ptUsar(v);draw(1);toast("✅ Treino em uso. O anterior ficou guardado.");return}
if(a=="voltar"){ask("Voltar para o treino que você tinha antes? O treino do professor continua guardado.","Voltar para o meu treino",()=>{ptVoltar();draw();toast("Seu treino de antes voltou")});return}
/* professor */
const al=PF.al&&PF.al.d,d=PT.det&&PT.det.d;
if(a=="novo"&&al){ptComeca(()=>ptRasc(null,al.id,al.nome));return}
if(a=="edita"&&r){PT.ed=true;draw();return}if(a=="sai"){PT.ed=false;draw();return}
if(a=="apagaras"){ask("Apagar este rascunho?","Apagar",()=>{delete S.ptr;PT.ed=false;pinta()});return}
if(a=="det"){ptAbrir(v);return}
if(a=="reenvia"&&d){ptComeca(()=>ptRasc(ptLimpa(d.treino),d.vinculo,d.aluno));return}
if(a=="cancela"&&d){ask("Cancelar este envio? O treino some do app do aluno.","Cancelar o envio",async()=>{try{await sbFn("meucorpo_treino_cancelar",{p_id:d.id});toast("Envio cancelado")}catch(x){toast(x.message)}PT.det=null;PT.envV="";draw()});return}
if(a=="modelo"){const t=v=="det"?d&&ptLimpa(d.treino):r&&r.t;if(!t)return;const m=v=="det"?"":ptConfere(t);if(m){toast(m);return}pfFaz(b,()=>ptModelo(t));return}
if(!r)return;
if(a=="envia"){const m=ptConfere(r.t);if(m){toast(m);return}pfFaz(b,async()=>{await sbFn("meucorpo_treino_enviar",{p_vinculo:r.vin,p_treino:ptLimpa(r.t)});delete S.ptr;PT.ed=false;PT.envV="";sv();draw();toast(`✅ Treino enviado para ${r.aluno}`)});return}
if(a=="base"){ptBase();return}
if(a=="modu"){const m=(PT.mod||[]).find(x=>x.id==v);if(m)ptTroca(m.treino);return}
if(a=="modx"){ask("Apagar este modelo? Os treinos já enviados continuam.","Apagar",async()=>{try{await sbFn("meucorpo_treino_modelo_apagar",{p_id:v});toast("Modelo apagado")}catch(x){toast(x.message)}});return}
if(a=="copia"){pfFaz(b,async()=>{const x=await sbFn("meucorpo_treino_abrir",{p_id:v});ptTroca(x&&x.treino)});return}
if(a=="busca"){PT.q="";openSheet("ptx");return}if(a=="add"){ptAdd(v);return}
const F=r.t.fichas,f=ptFicha(),i=+v;
if(a=="ficha"){PT.f=i;PT.ab=-1;draw(1);return}
if(a=="fichan"){F.push({n:"",ex:[]});PT.f=F.length-1;PT.ab=-1;pinta();return}
if(a=="fichax"){const tira=()=>{F.splice(PT.f,1);PT.f=0;PT.ab=-1;pinta()};if(f.ex.length)ask("Apagar esta ficha e os exercícios dela?","Apagar ficha",tira);else tira();return}
if(a=="tira"){f.ex.splice(i,1);PT.ab=-1;pinta();return}
if(a=="sobe"||a=="desce"){const j=i+(a=="sobe"?-1:1);if(!f.ex[j])return;[f.ex[i],f.ex[j]]=[f.ex[j],f.ex[i]];PT.ab=j;pinta()}});
