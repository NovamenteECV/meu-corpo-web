/* Vallen Fitness · avisos do professor com o app fechado (item 21): treino novo, recado e, desde o item 22, o lembrete cerca de 2 horas antes da aula (js/aulas.js; chave a:<id>:<início>).
   - APK: o plugin nativo AvisosProf (AvisosProfJob.java) pergunta ao banco a cada 30 minutos, mais ou menos, com um código
     só deste aparelho (meucorpo_avisos_token), e mostra uma notificação por item, uma vez só. Sem Firebase e sem conta nova.
     O código não abre a conta: a sessão de login fica só no app (renovar a sessão lá fora derrubaria o login daqui).
   - iPhone e site: o mesmo Web Push dos lembretes (js/lembretes-web.js); a função meucorpo-lembretes manda os avisos.
   - Liga sozinho quando alguém acompanha a pessoa; desliga em Mais → Profissional ou em Mais → Lembretes (S.lemb.prof = false).
   - Tocar na notificação abre Mais → Profissional (e o treino, se for treino): com.andremeucorpo.app://acao/prof|proftreino
     no APK e ?abrir=prof|proftreino no site.
   SQL: docs/sql/2026-12-17-avisos-professor.sql. Sem ele, nada liga e o resto do app segue igual.
   Arquivos carregados em ordem pelo index.html (scripts comuns, escopo global compartilhado).
   Criado e desenvolvido por VALLEN TECNOLOGIA */

const AVP_K=/^(t|r):[0-9a-z:-]{1,80}$/;
let AVP={est:null,busy:0,erro:"",pede:0};
const avpOff=()=>!!(S.lemb&&S.lemb.prof===false);
const avpP=()=>CP("AvisosProf");
/* tem alguém acompanhando? null = ainda não sabe (a lista não carregou) */
const avpTemProf=()=>PF.profs?PF.profs.some(p=>!p.codigo):null;
/* as mesmas chaves do banco: o que já apareceu na tela não vira notificação depois */
const avpChaves=()=>[...(PT.rec||[]).filter(r=>r.situacao=="esperando").map(r=>"t:"+r.id+":"+r.versao),...(PF.profs||[]).flatMap(p=>(p.recados||[]).filter(r=>!r.lido).map(r=>"r:"+r.id))].filter(k=>AVP_K.test(k));
async function avpConta(){try{const s=await SB.auth.getSession();return s.data.session.user.id}catch(e){return""}}
/* APK: liga ou desliga a tarefa do Android conforme a conta e a escolha da pessoa (chamado quando a lista de profissionais chega) */
async function avpSync(){const P=avpP();if(!P||!window.SB||!window.MC_SB||AVP.busy)return;const tem=avpTemProf();AVP.busy=1;
try{let e=await P.estado();const uid=await avpConta();if(e.token&&e.conta&&e.conta!=uid)e=await P.desligar();
if(tem!==null&&uid){const quer=tem&&!avpOff();if(quer&&!e.ligado){const token=e.token?undefined:await sbFn("meucorpo_avisos_token");e=await P.ligar({url:MC_SB.url,chave:MC_SB.chave,conta:uid,token})}else if(!quer&&e.token)e=await P.desligar()}
AVP.est=e;AVP.erro="";if(e.ligado){const k=avpChaves();if(k.length)await P.vistos({chaves:k})}}catch(x){AVP.erro=x&&x.message||"erro"}finally{AVP.busy=0}
if(tab=="mais"&&(sub=="prof"||sub=="lemb"))draw(1)}
/* "Sair" (nuvem.js): o código deste aparelho deixa de valer */
async function avpSair(){const P=avpP();if(!P)return;try{await P.desligar()}catch(e){}}
/* cartão em Mais → Profissional (lado do aluno) e em Mais → Lembretes */
function avpCartao(){const on=!avpOff(),sw=`<button class="sw ${on?"on":""}" data-avprof="1" aria-label="Avisos do professor" aria-pressed="${on}"><i></i></button>`,cab=t=>`<div class="c"><div class="lv"><span><b>🔔 Avisos do professor</b><small>${t}</small></span>${sw}</div>`;
if(NATIVE){if(!avpP())return"";const e=AVP.est;if(!e&&!AVP.busy)setTimeout(()=>avpP().estado().then(x=>{AVP.est=x;draw(1)}).catch(()=>{}),0);
return cab(on?"Treino novo, recado e lembrete de aula chegam no celular, mesmo com o app fechado (confere a cada 30 minutos, mais ou menos).":"Desligados: os avisos aparecem só com o app aberto.")+(on&&e&&!e.notificacoes?`<p class="w" style="margin:8px 0 0">As notificações do Vallen Fitness estão bloqueadas neste celular.</p><button class="wide" data-avpperm="1" style="margin-top:8px">Permitir notificações</button>`:"")+`</div>`}
if(!pushPossivel())return"";
if(!lwAtivo())return`<div class="c"><b>🔔 Avisos do professor</b><p class="m" style="margin:4px 0 10px">Receba neste aparelho o aviso de treino novo, de recado e de aula, mesmo com o app fechado.</p>${ehIOS&&!naTelaInicio()?`<p class="w" style="margin:0">No iPhone, primeiro adicione o Vallen Fitness à Tela de Início (Compartilhar → Adicionar à Tela de Início) e abra por lá.</p>`:`<button class="p wide" data-mclw="ativarprof">Ativar notificações</button>`}</div>`;
return cab(on?"Treino novo, recado e lembrete de aula chegam por notificação neste aparelho.":"Desligados: os avisos aparecem só com o app aberto.")+`</div>`}
async function avpTroca(){S.lemb=S.lemb||{};if(avpOff())delete S.lemb.prof;else S.lemb.prof=false;sv();draw(1);const on=!avpOff();
if(NATIVE){await avpSync();if(on&&AVP.est&&!AVP.est.ligado&&avpTemProf()){toast(/não está no ar/.test(AVP.erro)?"Os avisos com o app fechado ainda não estão no ar.":"Não consegui ligar os avisos agora.");return}if(on&&AVP.est&&!AVP.est.notificacoes)await avpPermitir();toast(on?"🔔 Avisos do professor ligados":"Avisos do professor desligados");return}
try{const s=await lwInscricao();if(s)await lwGravar(s);toast(on?"🔔 Avisos do professor ligados":"Avisos do professor desligados")}catch(e){toast("Não consegui mudar agora. Confira a internet.")}}
async function avpPermitir(){const P=avpP();if(!P)return;try{AVP.est=await P.permitir()}catch(e){}if(AVP.est&&!AVP.est.notificacoes)toast("Libere as notificações do Vallen Fitness nas configurações do celular.");draw(1)}
document.addEventListener("click",e=>{const t=e.target.closest("[data-avprof],[data-avpperm]");if(!t)return;if(t.dataset.avprof)avpTroca();else avpPermitir()});
/* site e iPhone: o toque na notificação abre ?abrir=prof|proftreino */
(()=>{let a="";try{a=new URLSearchParams(location.search).get("abrir")||""}catch(e){}if(!/^(prof|proftreino|aula)$/.test(a))return;try{history.replaceState(null,"",location.pathname+location.hash)}catch(e){}addEventListener("load",()=>setTimeout(()=>acaoAtalho("com.andremeucorpo.app://acao/"+a),0))})();
