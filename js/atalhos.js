/* Vallen Fitness · atalhos do ícone e widget da tela inicial (só no APK).
   - Atalhos (segurar o ícone) e toques no widget abrem com.andremeucorpo.app://acao/<agua|peso|treino|inicio>.
     As notificações do professor abrem .../acao/<prof|proftreino|aula> (js/avisos-prof.js).
   - Os widgets mostram os números de hoje e o treino do dia: o app manda para o plugin nativo Widget a cada salvamento (nsave).
     São dois: o completo (MeuCorpoWidget) e o rápido (MeuCorpoWidgetRapido: água, passos e treino).
   Arquivos carregados em ordem pelo index.html (scripts comuns, escopo global compartilhado).
   Criado e desenvolvido por VALLEN TECNOLOGIA */

let WGULT="";
/* treino do dia para o widget: [texto, 1 = já resolvido hoje (feito ou descanso)] */
function widgetTreino(){try{const d=td(),L=S.log[d]||{},c=S.tr&&S.tr.cfg,nome=k=>String(TN[k]||k||"").replace(/<[^>]*>/g,"");if(S.tr.cur)return["Em andamento: "+nome(S.tr.cur.key),0];const st=dayStatus(d);if(L.treino||st&&st.t!="descanso")return["Feito hoje ✓",1];if(st&&st.t=="descanso")return["Descanso hoje",1];if(!c||!c.dias)return["Monte seu treino no app",0];if(c.dias.includes(wi(d)))return["Hoje: "+nome(nextKey()),0];return["Hoje é dia de descanso",1]}catch(e){return["",0]}}
function atualizarWidget(){try{const W=NATIVE&&window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.Widget;if(!W||!S||!S.p||!S.p.nome)return;const d=td(),L=S.log[d]||{},tr=widgetTreino(),o={dia:d,kat:+L.kat||0,katMeta:+katMeta()||0,prot:+L.prot||0,protMeta:+S.p.prot||0,agua:+L.agua||0,aguaMeta:+aguaMeta()||0,passos:+L.passos||0,passosMeta:+passosMeta()||0,treino:tr[0],treinoOk:tr[1]},j=JSON.stringify(o);if(j==WGULT)return;WGULT=j;W.atualizar(o).catch(()=>{})}catch(e){}}

/* espera o app ter os dados (do aparelho e, se der, da nuvem) antes de mexer, para a ação somar sobre o valor certo.
   mc_dono sem login ainda = a sessão está abrindo; "sincronizando" não basta (MC_SY_ESTADO().pronto = nuvem lida ou sem internet) */
async function esperarDados(){for(let i=0;i<80;i++){const e=window.MC_SY_ESTADO&&MC_SY_ESTADO(),pronto=S&&S.p&&S.p.nome&&(!NATIVE||window.NLOADED)&&(e&&e.logado?e.pronto:!localStorage.getItem("mc_dono"));if(pronto)return true;await new Promise(r=>setTimeout(r,100))}return!!(S&&S.p&&S.p.nome)}
async function acaoAtalho(url){const m=/^com\.andremeucorpo\.app:\/\/acao\/([a-z]+)/.exec(url||"");if(!m)return;const a=m[1];if(!await esperarDados())return;if(typeof SH!="undefined"&&SH)closeSheet();
if(a=="agua"){dt=td();const L=LG();L.agua=Math.round(((L.agua||0)+(S.p.copo||.25))*100)/100;clean(L);sv();tab="inicio";sub=null;draw();toast(`💧 +${copoTxt()} · ${f1(L.agua,2)} L hoje`)}
else if(a=="peso"){tab="inicio";sub=null;draw();openSheet("peso")}
else if(a=="treino"){tab="treino";sub=null;draw()}
/* toque na notificação do professor (js/avisos-prof.js): Mais → Profissional e, se for treino, o treino para ver */
else if(a=="prof"||a=="proftreino"||a=="aula"){tab="mais";sub="prof";PF.vista="aluno";PF.al=null;PF.profs=null;PT.ed=false;PT.det=null;PT.ver=null;draw();if(a=="proftreino"){PTBUSY=0;await ptCarregar();const r=ptPend()[0];if(r&&tab=="mais"&&sub=="prof"){PT.ver=r;draw()}}if(a=="aula"){AUBUSY=0;await auCarregar()}}
else{tab="inicio";sub=null;draw()}}
if(NATIVE&&window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.App){const A=Capacitor.Plugins.App;try{A.addListener("appUrlOpen",d=>acaoAtalho(d&&d.url))}catch(e){}try{A.getLaunchUrl().then(d=>acaoAtalho(d&&d.url)).catch(()=>{})}catch(e){}try{A.addListener("appStateChange",s=>{if(!s.isActive){WGULT="";atualizarWidget()}})}catch(e){}}
/* site instalado no celular (manifest.webmanifest → shortcuts; 5ª rodada, item 13): segurar o ícone abre ?atalho=agua|peso|treino,
   que faz o mesmo que o atalho do APK. O parâmetro sai do endereço na hora, para recarregar não somar outro copo. */
(()=>{if(NATIVE)return;let a="";try{a=new URLSearchParams(location.search).get("atalho")||""}catch(e){}if(!/^(agua|peso|treino)$/.test(a))return;try{const q=new URLSearchParams(location.search);q.delete("atalho");history.replaceState(null,"",location.pathname+(q.toString()?"?"+q:"")+location.hash)}catch(e){}addEventListener("load",()=>setTimeout(()=>acaoAtalho("com.andremeucorpo.app://acao/"+a),0))})();
