/* Vallen Fitness · ranking da semana entre amigos: passos e treinos de segunda a domingo.
   Só entra quem marca que aceita aparecer; os outros veem só o apelido, os passos e os treinos da semana.
   Os números saem dos registros de cada pessoa (rkMeus) e vão para o banco pela fila do nuvem.js (MC_FILA):
   sem internet, ficam guardados e sobem quando ela voltar, sem repetir (o banco grava o valor, não soma).
   Fica na tela Desafios com amigos (amigosV) e no Início (rkInicio). Banco: docs/sql/2026-12-17-ranking-amigos.sql.
   Arquivos carregados em ordem pelo index.html (scripts comuns, escopo global compartilhado).
   Criado e desenvolvido por VALLEN TECNOLOGIA */

let RNK={lista:null,erro:"",ver:"passos",cod:"",nome:"",aceite:false,novo:false},RNKBUSY=0,RNKULT=0;
/* segunda-feira desta semana e os meus números de segunda até hoje */
const rkSemana=()=>diaAnt(td(),wi(td()));
function rkMeus(){const ini=rkSemana(),h=td();let passos=0,treinos=0;for(let d=ini;d<=h;d=diaAnt(d,-1)){passos+=+(S.log[d]||{}).passos||0;if(treinouEm(d))treinos++}return{semana:ini,passos:Math.round(passos),treinos:Math.min(7,treinos)}}
/* manda os meus números (uma chamada vale para todos os meus rankings); sem internet fica na fila */
function rkEnviar(m){const par={p_semana:m.semana,p_passos:m.passos,p_treinos:m.treinos};return window.MC_FILA?MC_FILA.por("meucorpo_ranking_pontos",par,"ranking"):sbFn("meucorpo_ranking_pontos",par)}
async function rkCarregar(){if(RNKBUSY)return;RNKBUSY=1;RNKULT=Date.now();try{const L=await sbFn("meucorpo_rankings_meus")||[],m=rkMeus();let manda=0;
for(const x of L){const eu=x.gente.find(g=>g.eu);if(eu&&(x.semana==m.semana)&&(+eu.passos!=m.passos||+eu.treinos!=m.treinos)){eu.passos=m.passos;eu.treinos=m.treinos;manda=1}}
if(manda)await rkEnviar(m);RNK.lista=L;RNK.erro="";if((S.rank||0)!=L.length){S.rank=L.length;sv()}}catch(e){RNK.erro=e.message}finally{RNKBUSY=0}if(tab=="mais"&&sub=="amigos"||tab=="inicio")draw(1)}
/* ordem do ranking pelo que está sendo visto (passos ou treinos); empate divide o lugar */
const rkOrdem=(G,k)=>G.slice().sort((a,b)=>(+b[k]-+a[k])||(+b[k=="passos"?"treinos":"passos"]-+a[k=="passos"?"treinos":"passos"]));
const rkPos=(G,i,k)=>G.findIndex(g=>+g[k]==+G[i][k])+1;
const rkFmt=(k,v)=>k=="passos"?`${Math.round(v).toLocaleString("pt-BR")} passos`:`${v} ${v==1?"treino":"treinos"}`;
function rkCard(x){const k=RNK.ver,G=rkOrdem(x.gente,k),mx=Math.max(1,...G.map(g=>+g[k]));
return`<div class="c"><div class="r sp"><div style="min-width:0"><h2 style="margin:0">🏅 ${esc(x.nome)}</h2><small>Semana de ${fd(x.semana||rkSemana()).slice(0,5)} · zera toda segunda</small></div></div>
<div class="tg" style="margin-top:10px">${[["passos","👟 Passos"],["treinos","🏋️ Treinos"]].map(([v,n])=>`<button class="${k==v?"on":""}" data-rkver="${v}">${n}</button>`).join("")}</div>
<div style="margin-top:10px">${G.map((g,i)=>`<div class="er"><div style="flex:1;min-width:0"><span><b>${rkPos(G,i,k)}º ${esc(g.apelido)}</b>${g.eu?" (você)":""}</span><div class="b" style="margin-top:6px"><i style="width:${(+g[k]/mx*100).toFixed(1)}%;${g.eu?"":"opacity:.45"}"></i></div></div><b style="flex:0 0 auto">${rkFmt(k,+g[k])}</b></div>`).join("")}</div>
<p class="m">Código para convidar: <b>${esc(codBonito(x.codigo))}</b></p><div class="r"><button class="p" data-rkenv="${esc(x.codigo)}" data-rkn="${esc(x.nome)}">Convidar</button><button data-rksair="${esc(x.id)}" data-rkn="${esc(x.nome)}">Sair do ranking</button></div></div>`}
function rankingV(){if(!window.SB)return"";if(RNK.lista===null&&!RNK.erro||Date.now()-RNKULT>12e4)setTimeout(rkCarregar,0);const L=RNK.lista||[],ap=S.apelido||pn()||"",abre=RNK.novo||RNK.lista&&!L.length;
return`<h3 class="sec">Ranking da semana</h3>${RNK.erro?`<div class="c"><p class="w" style="margin:0">${esc(RNK.erro)}</p><button data-rkre="1" style="margin-top:10px">Tentar de novo</button></div>`:RNK.lista===null?`<div class="c"><p class="m" style="margin:0">Carregando o ranking…</p></div>`:""}${L.map(rkCard).join("")}
<details class="c" ${abre?"open":""}><summary><b style="flex:1">🏅 ${L.length?"Outro ranking":"Entrar ou criar um ranking"}</b></summary><p class="m" style="margin:10px 0 0">Passos e treinos de segunda a domingo, entre amigos. Toda segunda começa do zero.</p>
<label for="rkap" style="margin-top:12px">Seu apelido, como os outros vão ver</label><input id="rkap" maxlength="20" value="${esc(ap)}">
<div class="lv" style="margin-top:12px"><span><b>Aceito aparecer no ranking</b><small>Os outros participantes veem o meu apelido, os meus passos e os meus treinos desta semana. Peso, comida e o resto continuam só meus. Posso sair quando quiser.</small></span><button class="sw ${RNK.aceite?"on":""}" data-rkaceite="1" role="switch" aria-checked="${RNK.aceite}" aria-label="Aceito aparecer no ranking"><i></i></button></div>
<label for="rkcod" style="margin-top:12px">Código que você recebeu</label><input id="rkcod" autocomplete="off" autocapitalize="characters" maxlength="14" placeholder="Ex.: ABCDE-23456" value="${esc(RNK.cod)}"><button class="p wide" data-rkent="1" style="margin-top:10px">Entrar no ranking</button>
<label for="rknome" style="margin-top:16px">Ou crie um novo: nome do ranking</label><input id="rknome" maxlength="40" placeholder="Ex.: Amigos da academia" value="${esc(RNK.nome)}"><button class="wide" data-rkcriar="1" style="margin-top:10px">Criar e convidar</button></details>`}
/* no Início: o meu lugar no primeiro ranking */
function rkInicio(){if(!S.rank||window.planoNivel&&planoNivel()<2)return"";if(window.SB&&Date.now()-RNKULT>18e5)setTimeout(rkCarregar,0);const x=(RNK.lista||[])[0];if(!x||x.gente.length<2)return"";const G=rkOrdem(x.gente,"passos"),i=G.findIndex(g=>g.eu);if(i<0)return"";
return`<div class="c act tap" data-gosub="amigos"><div class="ai o" style="font-size:22px">🏅</div><div style="min-width:0"><small>${esc(x.nome)} · ranking da semana</small><b>Você está em ${rkPos(G,i,"passos")}º de ${G.length} em passos</b></div>${I("chev")}</div>`}
const rkConvite=(c,n)=>enviarTexto(`Entre no meu ranking "${n}" no Vallen Fitness: passos e treinos da semana entre amigos. No app, abra Mais → Desafios com amigos → Ranking da semana e digite o código ${codBonito(c)}.`,codBonito(c));
const rkApelido=()=>{const a=(document.getElementById("rkap").value||"").replace(/[<>]/g,"").trim().slice(0,20);if(!a){toast("Escreva um apelido.");return""}if(!RNK.aceite){toast("Para entrar, marque que aceita aparecer no ranking.");return""}if(S.apelido!=a){S.apelido=a;sv()}return a};
document.addEventListener("input",e=>{if(e.target.id=="rkcod")RNK.cod=e.target.value;else if(e.target.id=="rknome")RNK.nome=e.target.value});
document.addEventListener("click",e=>{const t=e.target.closest("[data-rkre],[data-rkver],[data-rkaceite],[data-rkcriar],[data-rkent],[data-rkenv],[data-rksair]");if(!t)return;const D=t.dataset;
if(D.rkre){RNK.erro="";RNK.lista=null;draw(1);return}if(D.rkver){RNK.ver=D.rkver;draw(1);return}if(D.rkaceite){RNK.aceite=!RNK.aceite;RNK.novo=true;draw(1);return}
if(D.rkenv){rkConvite(D.rkenv,D.rkn);return}
if(D.rkcriar){const a=rkApelido();if(!a)return;const n=(RNK.nome||"").trim()||"Ranking dos amigos";pfFaz(t,async()=>{const c=await sbFn("meucorpo_ranking_criar",{p_nome:n,p_apelido:a,p_aceite:true});RNK.nome="";RNK.novo=false;RNK.aceite=false;await rkCarregar();rkConvite(c,n)});return}
if(D.rkent){const c=document.getElementById("rkcod").value;if(c.replace(/[^a-z0-9]/gi,"").length!=10){toast("O código tem 10 letras e números.");return}const a=rkApelido();if(!a)return;pfFaz(t,async()=>{const n=await sbFn("meucorpo_ranking_entrar",{p_codigo:c,p_apelido:a,p_aceite:true});RNK.cod="";RNK.novo=false;RNK.aceite=false;await rkCarregar();toast(`Você entrou no ranking ${n}`)});return}
if(D.rksair)ask(`Sair do ranking ${D.rkn}? Você some da lista na hora.`,"Sair",async()=>{try{await sbFn("meucorpo_ranking_sair",{p_id:D.rksair});await rkCarregar()}catch(x){toast(x.message)}})});
