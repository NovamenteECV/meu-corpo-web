/* Vallen Fitness · avaliação física pelo professor (item 26 da 4ª rodada).
   - Professor (Mais → Profissional → Meus alunos → aluno, mesmo plano de Meus alunos): "Avaliação física" com a lista
     das avaliações que ele fez e "Nova avaliação": data, sexo, idade, peso, altura, dobras cutâneas (Jackson e Pollock
     de 3 ou 7 dobras), medidas, percentual de gordura (calculado na hora pelas dobras, ou de outro método) e fotos de
     frente, lado e costas (reduzidas no aparelho). Edita e apaga as dele enquanto o aluno está na lista.
   - Aluno (qualquer plano): "Avaliações físicas" em Mais → Profissional, com todas as avaliações feitas sobre ele
     (também de quem não o acompanha mais); compara uma com outra, com as fotos lado a lado, e apaga a que quiser.
   Percentual de gordura: densidade de Jackson e Pollock (3 dobras: homem peitoral, abdominal e coxa; mulher tríceps,
   suprailíaca e coxa; ou as 7) e a fórmula de Siri (495 / densidade − 450). É estimativa, não diagnóstico.
   Banco: docs/sql/2026-12-18-avaliacao-fisica.sql (confere as faixas de novo). Sem ele, esta parte fica escondida.
   Os dados vêm de outra pessoa: tudo aparece com esc().
   Arquivos carregados em ordem pelo index.html (scripts comuns, escopo global compartilhado).
   Criado e desenvolvido por VALLEN TECNOLOGIA */

const AV_DOB=[["peitoral","Peitoral"],["axilar","Axilar média"],["triceps","Tríceps"],["subescapular","Subescapular"],["abdominal","Abdominal"],["suprailiaca","Suprailíaca"],["coxa","Coxa"]];
const AV_JP3={m:["peitoral","abdominal","coxa"],f:["triceps","suprailiaca","coxa"]};
const AV_MED=[["pescoco","Pescoço"],["ombro","Ombros"],["torax","Tórax"],["cintura","Cintura"],["abdomen","Abdômen"],["quadril","Quadril"],["braco_d","Braço direito"],["braco_e","Braço esquerdo"],["antebraco_d","Antebraço direito"],["antebraco_e","Antebraço esquerdo"],["coxa_d","Coxa direita"],["coxa_e","Coxa esquerda"],["panturrilha_d","Panturrilha direita"],["panturrilha_e","Panturrilha esquerda"]];
const AV_LADOS=[["frente","Frente"],["lado","Lado"],["costas","Costas"]];
let AV={al:{},erroAl:{},min:null,erro:"",ed:null,ver:null,fotos:{}},AVBUSY=0;
const avNum=v=>{const n=typeof v=="number"?v:parseFloat(String(v==null?"":v).replace(",","."));return isFinite(n)?n:null};
const avF=(n,c=1)=>n==null?"–":f1(n,c);
/* dobras que o protocolo usa (3 conforme o sexo, ou as 7) */
const avDobrasDo=d=>d.protocolo=="jp7"?AV_DOB.map(x=>x[0]):AV_JP3[d.sexo]||[];
/* percentual de gordura pelas dobras (null se falta algo) */
function avGordura(d){const ks=avDobrasDo(d),id=avNum(d.idade),dob=d.dobras||{};if(!ks.length||!id||ks.some(k=>!(avNum(dob[k])>0)))return null;const s=ks.reduce((a,k)=>a+avNum(dob[k]),0);let D;
if(d.protocolo=="jp7")D=d.sexo=="m"?1.112-.00043499*s+.00000055*s*s-.00028826*id:1.097-.00046971*s+.00000056*s*s-.00012828*id;
else D=d.sexo=="m"?1.10938-.0008267*s+.0000016*s*s-.0002574*id:1.0994921-.0009929*s+.0000023*s*s-.0001392*id;const g=495/D-450;return g>=2&&g<=70?Math.round(g*10)/10:null}
/* o que sai de cada avaliação para mostrar e comparar */
function avCalc(d){const p=avNum(d.peso),g=avNum(d.gordura),a=avNum(d.altura),m=d.medidas||{},mg=p&&g?p*g/100:null;return{peso:p,g,mg,mm:mg!=null?p-mg:null,imc:p&&a?p/Math.pow(a/100,2):null,rcq:m.cintura&&m.quadril?m.cintura/m.quadril:null}}
const avData=k=>fd(String(k).slice(0,10));
const avFora=e=>/não está no ar/.test(e||"");

/* ================= Professor ================= */
async function avCarregaAl(vin){try{AV.al[vin]=await sbFn("meucorpo_avaliacoes_do_aluno",{p_vinculo:vin})||[];AV.erroAl[vin]=""}catch(e){AV.erroAl[vin]=e.message}pfPinta()}
function avLinha(a,attr){const c=avCalc(a.dados);return`<button class="mi" ${attr}><span class="mic">${I("scale",20)}</span><div style="min-width:0"><b>${esc(avData(a.data))}</b><small>${[c.peso!=null?avF(c.peso)+" kg":"",c.g!=null?avF(c.g)+"% de gordura":"",a.fotos&&a.fotos.length?a.fotos.length+(a.fotos.length>1?" fotos":" foto"):""].filter(Boolean).join(" · ")||"Medidas"}${a.prof?` · ${esc(a.prof)}`:""}</small></div>${I("chev",18)}</button>`}
function avAlunoCard(d){const v=d.id;if(!(v in AV.al)&&!AV.erroAl[v]){AV.al[v]=null;setTimeout(()=>avCarregaAl(v),0)}const e=AV.erroAl[v];if(avFora(e))return"";const L=AV.al[v];
return`<div class="c"><h2>Avaliação física${L&&L.length?" · "+L.length:""}</h2>${e?`<p class="w" style="margin:0">${esc(e)}</p>`:L==null?`<p class="m">Carregando…</p>`:`${L.slice(0,8).map(a=>avLinha(a,`data-av="ver:${esc(a.id)}"`)).join("")||`<p class="m" style="margin-top:0">Nenhuma ainda. Dobras, medidas, percentual de gordura e fotos, com a comparação entre uma avaliação e outra.</p>`}<button class="p wide" data-av="nova" style="margin-top:10px">${I("plus",18)} Nova avaliação</button>`}</div>`}
function avNova(a){const d=PF.al&&PF.al.d;if(!d)return;const L=AV.al[d.id]||[],u=a||L[0],b=u?u.dados:{};
AV.ed={vin:d.id,aluno:d.nome,id:a?a.id:null,data:a?String(a.data).slice(0,10):td(),d:a?JSON.parse(JSON.stringify(b)):{sexo:b.sexo||(d.p&&d.p.sexo)||"",idade:b.idade||"",altura:b.altura||"",protocolo:b.protocolo||"jp3",dobras:{},medidas:{}},fotos:{},tem:a?[...(a.fotos||[])]:[]};
AV.ed.d.dobras=AV.ed.d.dobras||{};AV.ed.d.medidas=AV.ed.d.medidas||{};if(!AV.ed.d.protocolo)AV.ed.d.protocolo="jp3";draw()}
function avEdV(){const E=AV.ed,d=E.d,g=avGordura(d),usa=avDobrasDo(d),inp=(k,l,v,un)=>`<div><label for="av_${k.replace(".","_")}">${l}${un?` (${un})`:""}</label><input id="av_${k.replace(".","_")}" data-avk="${k}" inputmode="decimal" value="${v??""}"></div>`,grade=L=>{let h="";for(let i=0;i<L.length;i+=2)h+=`<div class="r" style="margin-top:8px">${L[i]}${L[i+1]||"<div></div>"}</div>`;return h};
return`<button class="ghost" data-av="sai" style="margin-bottom:12px">‹ ${esc(E.aluno)}</button><h2 style="margin:0 0 12px">${E.id?"Mudar avaliação":"Nova avaliação"} · ${esc(E.aluno)}</h2>
<div class="c"><label for="av_data">Data</label><input id="av_data" type="date" data-avdata="1" max="${td()}" value="${esc(E.data)}"><label style="margin-top:10px">Sexo</label><div class="tg">${[["m","Masculino"],["f","Feminino"]].map(o=>`<button class="${d.sexo==o[0]?"on":""}" data-av="sexo:${o[0]}" aria-pressed="${d.sexo==o[0]}">${o[1]}</button>`).join("")}</div>${grade([inp("idade","Idade",d.idade,"anos"),inp("peso","Peso",d.peso,"kg"),inp("altura","Altura",d.altura,"cm")])}</div>
<div class="c"><h2>Dobras cutâneas (mm)</h2><div class="tg">${[["jp3","3 dobras"],["jp7","7 dobras"]].map(o=>`<button class="${d.protocolo==o[0]?"on":""}" data-av="prot:${o[0]}" aria-pressed="${d.protocolo==o[0]}">${o[1]}</button>`).join("")}</div>${d.sexo?grade(AV_DOB.filter(x=>usa.includes(x[0])).map(x=>inp("dobras."+x[0],x[1],d.dobras[x[0]]))):`<p class="m" style="margin:0">Escolha o sexo para ver as dobras do protocolo.</p>`}
<p class="m" id="avg" style="margin:12px 0 0">${g!=null?`Gordura: <b>${avF(g)}%</b> (Jackson e Pollock e Siri)`:"Preencha idade, sexo e as dobras para calcular o percentual de gordura."}</p>
<div style="margin-top:8px">${inp("gordura","Ou % de gordura de outro método (bioimpedância etc.)",g==null&&d.gordura_de!="dobras"?d.gordura:"")}</div><small>Se as dobras estão completas, vale o cálculo delas.</small></div>
<div class="c"><h2>Medidas (cm)</h2>${grade(AV_MED.map(x=>inp("medidas."+x[0],x[1],d.medidas[x[0]])))}</div>
<div class="c"><h2>Fotos</h2><p class="m" style="margin-top:0">Com a mesma luz, a mesma roupa e a mesma distância fica mais fácil comparar. Só o aluno e você veem.</p>${AV_LADOS.map(([k,n])=>{const nova=E.fotos[k],tem=nova||nova!==null&&E.tem.includes(k);return`<div class="xr"><div><b>${n}</b><small>${nova?"foto nova":tem?"guardada":"sem foto"}</small></div>${nova?`<img src="${esc(nova)}" alt="Foto de ${n.toLowerCase()}" style="width:44px;height:58px;object-fit:cover;border-radius:8px">`:""}<label for="av_f_${k}" class="sm" style="cursor:pointer;border:1px solid var(--ln);border-radius:10px;padding:8px 12px;margin:0">${tem?"Trocar":"Pôr foto"}</label><input id="av_f_${k}" data-avfoto="${k}" type="file" accept="image/*" capture="environment" style="position:absolute;width:1px;height:1px;opacity:0">${tem?`<button class="ib" data-av="semfoto:${k}" aria-label="Tirar a foto de ${n.toLowerCase()}">${I("x",16)}</button>`:""}</div>`}).join("")}</div>
<div class="c"><label for="av_obs">Observações (opcional)</label><textarea id="av_obs" data-avobs="1" rows="3" maxlength="400">${esc(d.obs||"")}</textarea></div>
<button class="p wide lg" data-av="salva">Salvar avaliação</button><button class="wide ghost" data-av="sai" style="margin-top:8px">Cancelar</button>`}
/* dados que vão para o banco: números de verdade, a gordura das dobras quando completas */
function avPacote(){const d=AV.ed.d,o={sexo:d.sexo||undefined,protocolo:d.protocolo,idade:avNum(d.idade),peso:avNum(d.peso),altura:avNum(d.altura),dobras:{},medidas:{},obs:(d.obs||"").trim()||undefined};
avDobrasDo(d).forEach(k=>{const n=avNum(d.dobras[k]);if(n!=null)o.dobras[k]=n});AV_MED.forEach(([k])=>{const n=avNum(d.medidas[k]);if(n!=null)o.medidas[k]=n});
const g=avGordura(d);if(g!=null){o.gordura=g;o.gordura_de="dobras"}else{const x=avNum(d.gordura);if(x!=null){o.gordura=x;o.gordura_de="outro"}}Object.keys(o).forEach(k=>{if(o[k]==null)delete o[k]});return o}

/* ================= Aluno ================= */
async function avCarregaMin(){if(AVBUSY)return;AVBUSY=1;try{AV.min=await sbFn("meucorpo_minhas_avaliacoes")||[];AV.erro=""}catch(e){AV.erro=e.message}finally{AVBUSY=0}pfPinta()}
function avAlunoLado(){if(AV.min===null&&!AV.erro)setTimeout(avCarregaMin,0);if(AV.erro||!AV.min||!AV.min.length)return"";const L=AV.min;
return`<div class="c"><h2>Avaliações físicas · ${L.length}</h2>${L.slice(0,6).map(a=>avLinha(a,`data-av="verm:${esc(a.id)}"`)).join("")}${L.length>1?`<button class="p wide" data-av="verm:${esc(L[0].id)}" style="margin-top:10px">Comparar avaliações</button>`:""}</div>`}

/* ================= Comparar (os dois lados) ================= */
function avAbrir(L,id,meu){const i=L.findIndex(x=>x.id==id);AV.ver={L,a:id,b:(L[i+1]||{}).id||"",meu};AV.fotosV=0;draw()}
function avVerV(){const V=AV.ver,L=V.L,A=L.find(x=>x.id==V.a);if(!A){AV.ver=null;return profV()}const B=L.find(x=>x.id==V.b),ca=avCalc(A.dados),cb=B?avCalc(B.dados):null;
const lin=(n,va,vb,un,c=1,menorMelhor)=>{if(va==null&&vb==null)return"";const df=va!=null&&vb!=null?va-vb:null;return`<tr><td>${n}</td>${B?`<td>${avF(vb,c)}</td>`:""}<td><b>${avF(va,c)}</b></td>${B?`<td${df&&menorMelhor!=null?` style="color:${(df<0)==menorMelhor?"var(--ok)":"var(--wa)"}"`:""}>${df==null?"":(df>0?"+":df<0?"−":"")+f1(Math.abs(df),c)}</td>`:""}</tr>`};
const da=A.dados,db=B?B.dados:{},op=sel=>L.map(x=>`<option value="${esc(x.id)}" ${x.id==sel?"selected":""}>${esc(avData(x.data))}${x.dados&&x.dados.gordura!=null?` · ${avF(x.dados.gordura)}%`:""}</option>`).join("");
const dobs=AV_DOB.map(([k,n])=>lin(n,avNum((da.dobras||{})[k]),avNum((db.dobras||{})[k]),"",1,true)).join(""),meds=AV_MED.map(([k,n])=>lin(n,avNum((da.medidas||{})[k]),avNum((db.medidas||{})[k]),"",1,k=="cintura"||k=="abdomen"||k=="quadril"?true:null)).join("");
const tab=(t,c)=>c?`<h3 class="sec" style="margin-top:14px">${t}</h3><table class="avt"><thead><tr><th></th>${B?`<th>${esc(avData(B.data))}</th>`:""}<th>${esc(avData(A.data))}</th>${B?"<th>Diferença</th>":""}</tr></thead><tbody>${c}</tbody></table>`:"";
const fa=AV.fotos[A.id],fb=B&&AV.fotos[B.id],temF=(A.fotos||[]).length||B&&(B.fotos||[]).length;
return`<button class="ghost" data-av="fecha" style="margin-bottom:12px">‹ Voltar</button><h2 style="margin:0 0 12px">Avaliação física</h2>
<div class="c"><div class="r"><div><label for="av_a">Avaliação</label><select id="av_a" data-avsel="a">${op(V.a)}</select></div>${L.length>1?`<div><label for="av_b">Comparar com</label><select id="av_b" data-avsel="b"><option value="">Nenhuma</option>${op(V.b)}</select></div>`:""}</div>
<small style="margin-top:8px">Feita por ${esc(A.prof||"professor")}${A.dados.protocolo&&A.dados.gordura_de=="dobras"?` · ${A.dados.protocolo=="jp7"?"7":"3"} dobras (Jackson e Pollock)`:""}</small>
${tab("Resumo",lin("Peso (kg)",ca.peso,cb&&cb.peso,"",1,null)+lin("Gordura (%)",ca.g,cb&&cb.g,"",1,true)+lin("Massa gorda (kg)",ca.mg,cb&&cb.mg,"",1,true)+lin("Massa magra (kg)",ca.mm,cb&&cb.mm,"",1,false)+lin("IMC",ca.imc,cb&&cb.imc,"",1,null)+lin("Cintura / quadril",ca.rcq,cb&&cb.rcq,"",2,true))}
${tab("Dobras (mm)",dobs)}${tab("Medidas (cm)",meds)}${da.obs?`<p class="m" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(da.obs)}</p>`:""}<p class="m">Percentual de gordura por dobras é estimativa. Compare sempre com o mesmo método e, de preferência, com o mesmo avaliador.</p></div>
${temF?`<div class="c"><h2>Fotos</h2>${AV.fotosV?(fa===undefined||B&&fb===undefined?`<p class="m">Carregando…</p>`:AV_LADOS.map(([k,n])=>(fa&&fa[k])||(fb&&fb[k])?`<h3 class="sec" style="margin-top:10px">${n}</h3><div class="r">${B?`<figure style="margin:0;flex:1">${fb&&fb[k]?`<img src="${esc(fb[k])}" alt="${n}, ${esc(avData(B.data))}" style="width:100%;border-radius:12px">`:`<p class="m">Sem foto</p>`}<figcaption class="m">${esc(avData(B.data))}</figcaption></figure>`:""}<figure style="margin:0;flex:1">${fa&&fa[k]?`<img src="${esc(fa[k])}" alt="${n}, ${esc(avData(A.data))}" style="width:100%;border-radius:12px">`:`<p class="m">Sem foto</p>`}<figcaption class="m">${esc(avData(A.data))}</figcaption></figure></div>`:"").join("")):`<button class="wide" data-av="fotos">Ver as fotos</button>`}</div>`:""}
${V.meu?`<div class="r"><button data-av="edita:${esc(A.id)}">Mudar</button><button class="ghost" data-av="apaga:${esc(A.id)}">Apagar</button></div>`:`<button class="wide ghost" data-av="apaga:${esc(A.id)}">Apagar esta avaliação</button>`}`}
async function avFotos(id){if(id in AV.fotos)return;AV.fotos[id]=undefined;try{AV.fotos[id]=await sbFn("meucorpo_avaliacao_fotos",{p_id:id})||{}}catch(e){delete AV.fotos[id];toast(e.message)}pfPinta()}
const avRecarrega=()=>{AV.al={};AV.erroAl={};AV.min=null;AV.fotos={}};

document.addEventListener("input",e=>{const t=e.target,E=AV.ed;if(!E)return;if(t.dataset.avk){const[a,b]=t.dataset.avk.split(".");if(b)E.d[a][b]=t.value;else E.d[a]=t.value;const g=avGordura(E.d),el=document.getElementById("avg");if(el)el.innerHTML=g!=null?`Gordura: <b>${avF(g)}%</b> (Jackson e Pollock e Siri)`:"Preencha idade, sexo e as dobras para calcular o percentual de gordura.";return}
if(t.dataset.avdata)E.data=t.value;else if(t.dataset.avobs)E.d.obs=t.value});
document.addEventListener("change",async e=>{const t=e.target;if(t.dataset.avsel&&AV.ver){AV.ver[t.dataset.avsel]=t.value;if(AV.fotosV){avFotos(AV.ver.a);if(AV.ver.b)avFotos(AV.ver.b)}draw(1);return}
if(t.dataset.avdata&&AV.ed){AV.ed.data=t.value;return}
if(t.dataset.avfoto&&AV.ed&&t.files&&t.files[0]){const k=t.dataset.avfoto;try{let q=.75,x=await shrink(t.files[0],720,q);while(x.length>190000&&q>.35){q-=.1;x=await shrink(t.files[0],720,q)}if(x.length>190000){toast("A foto ficou grande demais. Tire de novo.");return}AV.ed.fotos[k]=x;draw(1)}catch(er){toast("Não consegui usar esta foto.")}}});
document.addEventListener("click",e=>{const t=e.target.closest("[data-av]");if(!t)return;const[a,arg]=t.dataset.av.split(":"),E=AV.ed;
if(a=="nova"){avNova(null);return}
if(a=="sai"){AV.ed=null;draw();return}
if(a=="sexo"&&E){E.d.sexo=arg;draw(1);return}if(a=="prot"&&E){E.d.protocolo=arg;draw(1);return}
if(a=="semfoto"&&E){E.fotos[arg]=null;draw(1);return}
if(a=="salva"&&E){const p=avPacote();if(!E.data){toast("Escolha a data da avaliação.");return}if(p.peso==null&&p.gordura==null&&!Object.keys(p.dobras).length&&!Object.keys(p.medidas).length){toast("Preencha pelo menos o peso, uma dobra, uma medida ou o percentual de gordura.");return}
const F={};Object.keys(E.fotos).forEach(k=>F[k]=E.fotos[k]||null);pfFaz(t,async()=>{await sbFn("meucorpo_avaliacao_salvar",{p_vinculo:E.vin,p_id:E.id,p_data:E.data,p_dados:p,p_fotos:F});const v=E.vin;AV.ed=null;AV.ver=null;delete AV.al[v];AV.fotos={};draw();toast("✅ Avaliação salva")});return}
if(a=="ver"){const d=PF.al&&PF.al.d;if(d)avAbrir(AV.al[d.id]||[],arg,true);return}
if(a=="verm"){avAbrir(AV.min||[],arg,false);return}
if(a=="fecha"){AV.ver=null;draw();return}
if(a=="fotos"&&AV.ver){AV.fotosV=1;avFotos(AV.ver.a);if(AV.ver.b)avFotos(AV.ver.b);draw(1);return}
if(a=="edita"&&AV.ver){const x=AV.ver.L.find(y=>y.id==arg);AV.ver=null;if(x)avNova(x);return}
if(a=="apaga"){const meu=AV.ver&&AV.ver.meu;ask(meu?"Apagar esta avaliação? O aluno também deixa de ver.":"Apagar esta avaliação? Ela some para você e para o professor.","Apagar",async()=>{try{await sbFn("meucorpo_avaliacao_apagar",{p_id:arg});AV.ver=null;avRecarrega();draw();toast("Avaliação apagada")}catch(x){toast(x.message)}});return}});
