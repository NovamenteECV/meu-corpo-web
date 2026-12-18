/* Vallen Fitness · programas prontos de 4 a 8 semanas (item 28 da 4ª rodada): "Começar a caminhar", "Treino em casa"
   e "Voltar à academia". Cada um tem 3 treinos por semana, com o que fazer em cada um; a pessoa marca o que fez e vê o
   progresso. Segue a ordem (não o calendário): quem perde uma semana continua de onde parou.
   Dados no S da conta (sincronizam como o resto): S.pgm = {id, ini, f:{"semana-dia":[data, 1 se marcou o treino do dia]},
   fim}; S.pgmH = os concluídos [{id, ini, fim}]. Marcar um treino conta como dia de treino (S.log[dia].treino).
   O conteúdo é orientação geral, igual para todos (nada pessoal no código).
   Mais → Programas prontos (plano Básico) e um cartão no Início com o próximo treino.
   Arquivos carregados em ordem pelo index.html (scripts comuns, escopo global compartilhado).
   Criado e desenvolvido por VALLEN TECNOLOGIA */

/* ---------- conteúdo ---------- */
const pgCam=m=>[`Caminhada de ${m} min`,["5 min devagar para aquecer",`${m-8} min em ritmo confortável (dá para conversar)`,"3 min devagar para terminar e alongar as pernas"]];
const pgTiro=(m,n)=>[`Caminhada com trechos rápidos · ${m} min`,["5 min devagar para aquecer",`${n} vezes: 1 min mais rápido (conversar fica difícil) e 1 min normal`,...(m-8-2*n>0?[`${m-8-2*n} min em ritmo confortável`]:[]),"3 min devagar para terminar"]];
const PG_CA=["Agachamento","Flexão com as mãos na parede ou no sofá","Afundo alternado","Prancha (pode ser com os joelhos no chão)","Polichinelo"],PG_CB=["Ponte de glúteo","Remada com uma mochila cheia de livros","Elevação de panturrilha","Superman (deitado de bruços)","Abdominal curto"];
const pgCirc=(nome,L,v,t,d)=>[`${nome} · ${v} voltas`,["Aqueça 3 min: marcha no lugar e giro dos braços",...L.map(x=>`${x}: ${t} s`),`Descanse ${d} s entre os exercícios e 1 min entre as voltas`]];
const pgCasa=(v,t,d)=>[pgCirc("Circuito A",PG_CA,v,t,d),pgCirc("Circuito B",PG_CB,v,t,d),pgCirc("Circuito completo",[...PG_CA,...PG_CB],Math.max(2,v-1),t,d)];
const PG_TODO=["Leg press","Supino na máquina","Puxada na frente","Cadeira extensora","Remada sentada","Desenvolvimento na máquina","Prancha"],PG_INF=["Leg press","Cadeira extensora","Mesa flexora","Elevação pélvica","Panturrilha sentado","Prancha"],PG_SUP=["Supino na máquina","Puxada na frente","Desenvolvimento na máquina","Remada sentada","Rosca direta","Tríceps na polia"];
const PG_A=["Agachamento livre ou no smith","Leg press","Cadeira extensora","Mesa flexora","Elevação pélvica","Panturrilha em pé"],PG_B=["Supino reto (barra ou halteres)","Supino inclinado com halteres","Desenvolvimento com halteres","Elevação lateral","Tríceps na polia"],PG_C=["Puxada na frente","Remada baixa","Remada unilateral com halter","Rosca direta","Rosca martelo","Prancha"];
const pgAc=(nome,L,ser)=>[nome,["Aqueça 5 min na esteira ou na bicicleta",`Em cada exercício: ${ser}`,...L]];
const PG_S1="2 séries de 12 a 15, com carga leve (sobram 4 ou 5 repetições)",PG_S2="3 séries de 10 a 12 (sobram 2 ou 3 repetições)",PG_S3="3 séries de 8 a 12",PG_S4="4 séries de 8 a 10 nos dois primeiros, 3 nos outros";
const pgAcT=s=>[pgAc("Corpo todo",PG_TODO,s),pgAc("Corpo todo",PG_TODO,s),pgAc("Corpo todo",PG_TODO,s)],pgAcI=s=>pgAc("Pernas e abdômen",PG_INF,s),pgAcS=s=>pgAc("Parte de cima",PG_SUP,s),pgAcD=s=>[pgAc("A · Pernas",PG_A,s),pgAc("B · Peito, ombros e tríceps",PG_B,s),pgAc("C · Costas, bíceps e abdômen",PG_C,s)];
/* S: uma entrada por semana: [dica da semana, [os 3 treinos: [título, [o que fazer]]]] */
const PGM={
  caminhar:{n:"Começar a caminhar",em:"🚶",min:"15 a 40 min",r:"Para quem está parado: caminhadas que crescem aos poucos, até 40 minutos sem parar.",S:[
    ["Ritmo em que dá para conversar. O objetivo agora é criar o hábito.",[pgCam(15),pgCam(15),pgCam(15)]],
    ["Cinco minutos a mais. Tênis confortável e água por perto.",[pgCam(20),pgCam(20),pgCam(20)]],
    ["Primeiros trechos rápidos: só 1 minuto de cada vez.",[pgCam(25),pgCam(25),pgTiro(20,4)]],
    ["Meia hora de caminhada. Se cansar demais, repita a semana passada.",[pgCam(30),pgTiro(25,6),pgCam(30)]],
    ["Ritmo mais firme nas caminhadas longas.",[pgCam(30),pgTiro(30,8),pgCam(35)]],
    ["Última semana: o desafio final são 40 minutos.",[pgCam(35),pgTiro(30,8),["Desafio final · 40 min",["5 min devagar para aquecer","32 min em ritmo firme, sem parar","3 min devagar para terminar","Compare com a semana 1!"]]]]]},
  casa:{n:"Treino em casa",em:"🏠",min:"20 a 35 min",r:"Sem aparelhos: circuitos com o peso do corpo, num cantinho da sala.",S:[
    ["Aprenda os movimentos devagar. Se doer alguma articulação, pare esse exercício.",pgCasa(2,30,30)],
    ["Uma volta a mais. Descanse um dia entre os treinos.",pgCasa(3,30,30)],
    ["Mais tempo de exercício e menos descanso.",pgCasa(3,40,20)],
    ["Última semana: quatro voltas. Depois, repita esta semana ou siga para a academia.",pgCasa(4,40,20)]]},
  academia:{n:"Voltar à academia",em:"🏋️",min:"40 a 60 min",r:"Do corpo todo com carga leve até três treinos divididos, em 8 semanas.",S:[
    ["Carga leve e atenção à técnica. Peça ao professor da academia para ajustar as máquinas.",pgAcT(PG_S1)],
    ["Se ficou fácil, suba um pouco a carga.",pgAcT(PG_S1)],
    ["Treino dividido em dois: pernas e parte de cima.",[pgAcI(PG_S2),pgAcS(PG_S2),pgAcI(PG_S2)]],
    ["Agora a parte de cima vem duas vezes.",[pgAcS(PG_S2),pgAcI(PG_S2),pgAcS(PG_S2)]],
    ["Três treinos diferentes: A, B e C.",pgAcD(PG_S3)],
    ["Anote as cargas para ver a evolução.",pgAcD(PG_S3)],
    ["Mais uma série nos exercícios principais.",pgAcD(PG_S4)],
    ["Última semana! Depois, monte o seu treino na aba Treino.",pgAcD(PG_S4)]]}};

/* ---------- contas ---------- */
const pgP=()=>S.pgm&&PGM[S.pgm.id]||null;
const pgTot=P=>P.S.reduce((a,s)=>a+s[1].length,0);
const pgFeitos=()=>Object.keys(S.pgm.f||{}).length;
const pgPct=P=>Math.round(pgFeitos()/pgTot(P)*100);
/* próximo treino na ordem: [semana, dia] (1 a N), ou null quando acabou */
function pgProx(P){for(let w=1;w<=P.S.length;w++)for(let d=1;d<=P.S[w-1][1].length;d++)if(!S.pgm.f[w+"-"+d])return[w,d];return null}
const pgHoje=()=>Object.values(S.pgm.f||{}).some(x=>x[0]==td());
const pgUlt=()=>Object.values(S.pgm.f||{}).map(x=>x[0]).sort().pop()||null;
function pgMarca(k){const P=pgP();if(!P||!S.pgm.f)return;const f=S.pgm.f;
  if(f[k]){const[d,pus]=f[k];delete f[k];if(S.pgm.fim)S.pgmH=(S.pgmH||[]).filter(h=>!(h.id==S.pgm.id&&h.ini==S.pgm.ini));if(pus&&!Object.values(f).some(x=>x[0]==d)&&!S.tr.ses.some(s=>s.d==d)&&S.log[d])delete S.log[d].treino;S.pgm.fim=null;sv();draw(1);return}
  const d=td(),L=S.log[d]=S.log[d]||{};f[k]=[d,L.treino?0:1];L.treino=true;
  if(!pgProx(P)){S.pgm.fim=d;S.pgmH=(S.pgmH||[]).concat([{id:S.pgm.id,ini:S.pgm.ini,fim:d}]).slice(-20);sv();draw();toast("🎉 Programa concluído!");return}
  sv();draw(1);toast("✅ Treino marcado")}

/* ---------- telas ---------- */
const pgItens=L=>`<ul style="margin:8px 0 0;padding-left:20px">${L.map(x=>`<li style="margin:3px 0">${esc(x)}</li>`).join("")}</ul>`;
function pgmV(){const P=pgP();if(S.pgm&&!P)S.pgm=null;
if(!P){const H=(S.pgmH||[]).slice().reverse();return`<div class="c"><p class="m" style="margin:0">Escolha um, faça o treino de cada dia e marque o que fez. São 3 treinos por semana, com um dia de descanso entre eles. Perdeu uma semana? Continue de onde parou.</p></div>
${Object.entries(PGM).map(([k,p])=>`<div class="c"><h2 style="margin:0">${p.em} ${esc(p.n)}</h2><small>${p.S.length} semanas · 3 treinos por semana · ${p.min}</small><p class="m">${esc(p.r)}</p><details><summary class="m" style="cursor:pointer">Ver as semanas</summary>${p.S.map((s,i)=>`<p class="m" style="margin:8px 0 0"><b>Semana ${i+1}:</b> ${esc(s[1].map(x=>x[0]).join(" · "))}</p>`).join("")}</details><button class="p wide" data-pgm="ini:${k}" style="margin-top:12px">Começar</button></div>`).join("")}
${H.length?`<div class="c"><h2>Concluídos</h2>${H.map(h=>`<p class="m" style="margin:6px 0">${PGM[h.id]?PGM[h.id].em+" "+esc(PGM[h.id].n):"Programa"} · ${fd(h.ini)} a ${fd(h.fim)}</p>`).join("")}</div>`:""}
<p class="m">Orientação geral para quem está começando. Se sentir dor no peito, falta de ar fora do normal ou tontura, pare e procure um médico.</p>`}
const f=S.pgm.f,pct=pgPct(P),px=pgProx(P),ult=pgUlt(),parado=ult&&!S.pgm.fim?days(ult,td()):0,sw=px?px[0]:P.S.length;
return`<div class="c"><h2 style="margin:0">${P.em} ${esc(P.n)}</h2><small>Começou em ${fd(S.pgm.ini)}</small><div class="b"><i style="width:${pct}%"></i></div><p class="m" style="margin:0">${pgFeitos()} de ${pgTot(P)} treinos · ${pct}%</p></div>
${S.pgm.fim?`<div class="c" style="border:2px solid var(--tc)"><h2>🎉 Programa concluído</h2><p class="m">Terminou em ${fd(S.pgm.fim)}. Para continuar, escolha outro programa${S.pgm.id=="academia"?" ou monte o seu treino na aba Treino":""}.</p><button class="p wide" data-pgm="novo">Escolher outro programa</button></div>`
:`${parado>7?`<p class="w">Faz ${parado} dias desde o último treino. Sem pressa: continue de onde parou.</p>`:""}<div class="c" style="border:2px solid var(--tc)"><small>${pgHoje()?"✓ Treino de hoje feito · próximo":"Próximo treino"} · semana ${px[0]} de ${P.S.length}, treino ${px[1]}</small><h2 style="margin:4px 0 0">${esc(P.S[px[0]-1][1][px[1]-1][0])}</h2>${pgItens(P.S[px[0]-1][1][px[1]-1][1])}<p class="m">${esc(P.S[px[0]-1][0])}</p><button class="${pgHoje()?"":"p "}wide lg" data-pgm="feito:${px[0]}-${px[1]}">${I("check",18)} ${pgHoje()?"Fiz mais este hoje":"Feito"}</button></div>`}
${P.S.map((s,i)=>{const w=i+1,n=s[1].filter((x,j)=>f[w+"-"+(j+1)]).length;return`<details class="c" ${w==sw&&!S.pgm.fim?"open":""}><summary><b style="flex:1">Semana ${w}</b><small>${n} de ${s[1].length}${n==s[1].length?" ✓":""}</small></summary><p class="m" style="margin:8px 0 0">${esc(s[0])}</p>${s[1].map((x,j)=>{const k=w+"-"+(j+1),fe=f[k];return`<div class="xr"><div style="flex:1;min-width:0"><b>${esc(x[0])}</b><small style="display:block">${fe?"✓ feito em "+fd(fe[0]):esc(x[1].slice(1,-1).join(" · ")||x[1].join(" · "))}</small></div><button class="sm${fe?" ghost":""}" data-pgm="feito:${k}" aria-label="${fe?"Desmarcar":"Marcar como feito"}: semana ${w}, ${esc(x[0])}">${fe?"Desfazer":"Feito"}</button></div>`}).join("")}</details>`}).join("")}
<button class="wide ghost" data-pgm="parar">Parar este programa</button><p class="m">Orientação geral para quem está começando. Se sentir dor no peito, falta de ar fora do normal ou tontura, pare e procure um médico.</p>`}
/* no Início: o próximo treino, enquanto o de hoje não foi feito */
function pgmInicio(){const P=pgP();if(!P||S.pgm.fim||pgHoje())return"";const px=pgProx(P);if(!px)return"";
return`<div class="c act tap" data-gosub="progs"><div class="ai o" style="font-size:22px">${P.em}</div><div style="min-width:0"><small>${esc(P.n)} · semana ${px[0]} de ${P.S.length}</small><b style="display:block">${esc(P.S[px[0]-1][1][px[1]-1][0])}</b><span class="m">${pgFeitos()} de ${pgTot(P)} treinos feitos</span></div>${I("chev")}</div>`}
/* linha em Mais */
function pgmMais(){const P=pgP();return P?`${P.n} · ${S.pgm.fim?"concluído":pgPct(P)+"%"}`:"Caminhar, treino em casa e volta à academia"}

document.addEventListener("click",e=>{const t=e.target.closest("[data-pgm]");if(!t)return;const[a,arg]=t.dataset.pgm.split(":");
if(a=="ini"&&PGM[arg]){S.pgm={id:arg,ini:td(),f:{},fim:null};sv();window.scrollTo(0,0);draw();return}
if(a=="feito"){pgMarca(arg);return}
if(a=="novo"){S.pgm=null;sv();window.scrollTo(0,0);draw();return}
if(a=="parar"){const P=pgP();ask(`Parar ${P?P.n:"o programa"}? O que você marcou aqui sai (os dias de treino continuam no histórico).`,"Parar",()=>{S.pgm=null;sv();draw()});return}});
