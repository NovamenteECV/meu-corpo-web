/* Vallen Fitness · o professor convida o aluno por link (item 27 da 4ª rodada).
   - Professor (Mais → Profissional → Meus alunos): "Convidar por link" cria um convite de 7 dias, de uso único, e abre
     a janela de compartilhar (WhatsApp) com o link https://fitness.vallentecnologia.com.br/?convite=<código> e o código.
     Vê os convites abertos, manda de novo ou cancela.
   - Aluno: abre o link (ou digita o código em Mais → Profissional → Quem me acompanha), vê o nome do professor,
     escolhe o que ele vê e aceita. Sem conta, o convite fica guardado no aparelho até entrar (7 dias).
   O código criado pelo aluno (prof.js) continua igual. Banco: docs/sql/2026-12-18-convite-do-professor.sql.
   O convite fixo da página do professor (js/pagina-prof.js) usa o mesmo caminho.
   Arquivos carregados em ordem pelo index.html (scripts comuns, escopo global compartilhado).
   Criado e desenvolvido por VALLEN TECNOLOGIA */

const CV_SITE="https://fitness.vallentecnologia.com.br/";
let CV={ab:null,erroAb:"",cod:"",ver:null,partes:["peso","medidas","habitos","treinos"],abrindo:0};
const cvLimpo=c=>String(c||"").replace(/[^a-z0-9]/gi,"").toUpperCase();
const cvLink=c=>CV_SITE+"?convite="+cvLimpo(c);
/* convite guardado no aparelho (veio pelo link); vale 7 dias */
function cvGuardado(){try{const x=JSON.parse(localStorage.getItem("mc_convite")||"null");if(x&&/^[A-Z2-9]{10}$/.test(x.c)&&Date.now()-x.t<7*864e5)return x.c;localStorage.removeItem("mc_convite")}catch(e){}return""}
const cvEsquece=()=>{try{localStorage.removeItem("mc_convite")}catch(e){}};
/* o link abre o app com ?convite=: guarda e tira do endereço */
(()=>{let c="";try{c=cvLimpo(new URLSearchParams(location.search).get("convite"))}catch(e){}if(!/^[A-Z2-9]{10}$/.test(c))return;try{localStorage.setItem("mc_convite",JSON.stringify({c,t:Date.now()}))}catch(e){}try{const q=new URLSearchParams(location.search);q.delete("convite");history.replaceState(null,"",location.pathname+(q.toString()?"?"+q:"")+location.hash)}catch(e){}})();

/* ================= Aluno ================= */
async function cvAbrir(c,doLink){c=cvLimpo(c);if(c.length!=10){toast("O código tem 10 letras e números.");return}if(CV.abrindo)return;CV.abrindo=1;
try{const d=await sbFn("meucorpo_convite_ver",{p_codigo:c});if(!d){if(doLink)cvEsquece();toast("Convite não encontrado ou vencido. Peça outro ao professor.");return}
if(d.meu){if(doLink)cvEsquece();toast("Este convite é seu: quem usa é o aluno.");return}CV.ver={c,...d,link:!!doLink};openSheet("cva")}
catch(e){if(doLink&&/não está no ar/.test(e.message))return;toast(e.message)}finally{CV.abrindo=0}}
/* no Início: se veio um convite pelo link, abre a folha uma vez (depois de entrar na conta) */
function cvInicio(){const c=cvGuardado();if(c&&window.SB&&!SH&&!CV.abrindo&&!CV.tentou){CV.tentou=1;setTimeout(()=>cvAbrir(c,1),400)}return""}
SHX.cva=()=>{const v=CV.ver;if(!v)return"";return`<h2 style="padding-right:44px">Convite de ${esc(v.nome)}</h2>${v.esp?`<p class="m" style="margin-top:0">${esc(v.esp)}</p>`:""}<p class="m" style="margin-top:0">${v.ja?`${esc(v.nome)} já acompanha você. Aceitar de novo só troca o que essa pessoa vê.`:`${esc(v.nome)} quer acompanhar a sua evolução no Vallen Fitness.`} Escolha o que essa pessoa vê; ela não muda nada nos seus dados. Medicação, fotos, anotações, o que você comeu e o trajeto das corridas nunca aparecem.</p>${pfChips(CV.partes,"data-cvp")}
<button class="p wide lg" data-cv="aceita">Aceitar</button><button class="wide ghost" data-cv="agora" style="margin-top:8px">Agora não</button>`};
function cvAlunoCartao(){return`<div class="c"><h2>Recebeu um convite do professor?</h2><p class="m" style="margin-top:0">Se o professor mandou um código, digite aqui. O link do convite abre direto.</p><label for="cvcod">Código do convite</label><div class="r"><input id="cvcod" autocomplete="off" autocapitalize="characters" maxlength="14" placeholder="Ex.: ABCDE-23456" value="${esc(CV.cod)}"><button class="p" data-cv="abre" style="flex:0 0 auto">Abrir</button></div></div>`}

/* ================= Professor ================= */
async function cvCarregar(){try{CV.ab=await sbFn("meucorpo_convites_meus")||[];CV.erroAb=""}catch(e){CV.erroAb=e.message}pfPinta()}
function cvProfCartao(){if(CV.ab===null&&!CV.erroAb)setTimeout(cvCarregar,0);if(/não está no ar/.test(CV.erroAb))return"";const L=CV.ab||[];
return`<div class="c"><h2>Convidar por link</h2><p class="m" style="margin-top:0">Mande um link pelo WhatsApp: o aluno abre, escolhe o que você vê e aceita. Cada link vale 7 dias e serve para uma pessoa.</p><button class="p wide" data-cv="novo">${I("plus",18)} Convidar por link</button>${CV.erroAb?`<p class="w" style="margin:10px 0 0">${esc(CV.erroAb)}</p>`:""}
${L.length?`<h3 class="sec" style="margin-top:14px">Convites abertos · ${L.length}</h3>${L.map(x=>`<div class="xr"><div><b style="letter-spacing:.04em">${esc(codBonito(x.codigo))}</b><small>Vale até ${pfData(x.ate)}</small></div><button class="sm" data-cv="env:${esc(x.codigo)}" aria-label="Mandar de novo o convite ${esc(codBonito(x.codigo))}">Mandar</button><button class="ib" data-cv="can:${esc(x.codigo)}" aria-label="Cancelar o convite ${esc(codBonito(x.codigo))}">${I("x",16)}</button></div>`).join("")}`:""}</div>`}
function cvMandar(c){const n=S.prof&&S.prof.nome||pn()||"seu professor";enviarTexto(`Oi! Sou ${n} e quero acompanhar a sua evolução no Vallen Fitness. Toque no link para aceitar: ${cvLink(c)}\nSe preferir, no app abra Mais → Profissional e digite o código ${codBonito(c)} (vale 7 dias).`,cvLink(c))}

document.addEventListener("input",e=>{if(e.target.id=="cvcod")CV.cod=e.target.value});
document.addEventListener("click",e=>{const t=e.target.closest("[data-cv],[data-cvp]");if(!t)return;const D=t.dataset;
if(D.cvp){CV.partes=CV.partes.includes(D.cvp)?CV.partes.filter(x=>x!=D.cvp):CV.partes.concat(D.cvp);renderSheet();return}
const[a,arg]=D.cv.split(":");
if(a=="abre"){const i=document.getElementById("cvcod");pfFaz(t,()=>cvAbrir(i?i.value:CV.cod,0));return}
if(a=="agora"){if(CV.ver&&CV.ver.link)cvEsquece();CV.ver=null;closeSheet();return}
if(a=="aceita"){const v=CV.ver;if(!v)return;if(!CV.partes.length){toast("Marque pelo menos uma parte.");return}
pfFaz(t,async()=>{const r=await sbFn("meucorpo_convite_aceitar",{p_codigo:v.c,p_nome:S.p.nome||"",p_partes:CV.partes});cvEsquece();CV.ver=null;CV.cod="";closeSheet();S.prof={...(S.prof||{}),modo:"aluno"};sv();PF.vista="aluno";PF.profs=null;tab="mais";sub="prof";draw();toast(r&&r.ja?"Pronto: o que essa pessoa vê foi atualizado":`✅ ${(r&&r.nome)||v.nome} agora acompanha você`)});return}
if(a=="novo"){pfFaz(t,async()=>{const r=await sbFn("meucorpo_convite_criar",{p_nome:S.prof&&S.prof.nome||S.p.nome||""});CV.ab=null;draw(1);cvMandar(r.codigo)});return}
if(a=="env"){cvMandar(arg);return}
if(a=="can"){ask("Cancelar este convite? O link deixa de funcionar.","Cancelar convite",async()=>{try{await sbFn("meucorpo_convite_cancelar",{p_codigo:arg});CV.ab=null;draw(1);toast("Convite cancelado")}catch(x){toast(x.message)}});return}});
