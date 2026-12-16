/* Vallen Fitness · comida a mais: carboidrato, gordura e fibra dos alimentos, receitas da própria pessoa com a soma dos
   nutrientes e cópia das refeições de um dia anterior.
   Arquivos carregados em ordem pelo index.html (scripts comuns, escopo global compartilhado).
   Criado e desenvolvido por VALLEN TECNOLOGIA */

/* Carboidrato, gordura e fibra por 100 g (aproximados da tabela TACO), na ordem [carb, gord, fibra]. */
const NUT={arroz:[28.1,.2,1.6],feijao:[13.6,.5,8.5],frango:[0,2.5,0],patinho:[0,7.3,0],ovo:[1.1,9.5,0],clara:[.7,.2,0],paosal:[58.6,3.1,2.3],paoint:[49.9,3.7,6.9],mussarela:[3,25.2,0],minas:[3.2,20.2,0],presunto:[2.1,2.7,0],cottage:[3.4,4.3,0],iogurte:[5.8,.3,0],whey:[8,6,0],leite:[4.9,.1,0],batdoce:[18.4,.1,2.2],batata:[11.9,0,1.3],macarrao:[20,.5,1.5],cuscuz:[25.3,.7,2.1],aipim:[30.1,.3,1.6],maca:[15.2,0,1.3],pera:[14,.1,3],melancia:[8.1,0,.1],uva:[13.6,.2,.9],melao:[7.5,0,.3],salada:[2.5,.2,1.5],legumes:[7,.2,2.5],azeite:[0,100,0],coca0:[0,0,0],cafe:[.5,0,0],arrozint:[25.8,1,2.7],inhame:[23.2,.2,1.7],quinoa:[21.3,1.9,2.8],carnemoida:[0,10.9,0],tilapia:[0,2.7,0],atum:[0,.8,0],porco:[0,6.4,0],tofu:[2.8,8.7,2.3],lentilha:[16.3,.5,7.9],grao:[27.4,2.6,7.6],tapioca:[60,0,0],aveia:[66.6,8.5,9.1],granola:[67,12,7],bisarroz:[81.5,2.8,4.2],peru:[3,2,0],iogprot:[6,.5,0],requeijao:[5,13.5,0],banana:[26,.1,2],mamao:[10.4,.1,1],laranja:[8.9,.1,.8],abacaxi:[12.3,.1,1],morango:[6.8,.3,1.7],manga:[16.7,.2,1.6],castanha:[29.1,46.3,3.7],pamend:[20,50,6],abacate:[6,8.4,6.3]};
/* [carb, gord, fibra] por 100 g, ou null quando não se sabe (alimento cadastrado sem esses números) */
function nutDe(id){if(NUT[id])return NUT[id];const r=recDe(id);if(r){const t=recSoma(r);return t.falta?null:[t.c/t.g*100,t.l/t.g*100,t.f/t.g*100]}const a=(S.alim||[]).find(x=>x[0]==id);return a&&a[6]!=null&&a[7]!=null?[a[6],a[7],a[8]||0]:null}
/* soma de uma lista [[alimento, gramas]]; falta = quantos não têm carboidrato e gordura cadastrados */
function nutSoma(it){const t={g:0,k:0,p:0,c:0,l:0,f:0,falta:0};it.forEach(([id,g])=>{const x=FD(id);if(!x||!g)return;t.g+=g;t.k+=x[2]*g/100;t.p+=x[3]*g/100;const n=nutDe(id);if(n){t.c+=n[0]*g/100;t.l+=n[1]*g/100;t.f+=n[2]*g/100}else t.falta++});return t}

/* ---------- Receitas: S.rec = [{id, n, por, pf, it:[[alimento, g]], arq}] ----------
   Cada receita vira um alimento da lista FOOD (por 100 g, com a porção = peso pronto ÷ porções). Editar cria uma versão
   nova e arquiva a antiga, para o que já foi registrado no diário não mudar. */
const recDe=id=>(S.rec||[]).find(r=>r.id==id);
function recSoma(r){const t=nutSoma(r.it);if(r.pf>0)t.g=r.pf;return t}
function addRec(){try{for(let i=FOOD.length-1;i>=0;i--)if(FOOD[i][0].startsWith("rec_"))FOOD.splice(i,1);(S.rec||[]).forEach(r=>{if(!r||!/^rec_[a-z0-9]+$/.test(r.id)||!Array.isArray(r.it))return;const t=recSoma(r);if(!t.g)return;FOOD.push([r.id,"🍲 "+limpaNome(r.n),Math.round(t.k/t.g*1000)/10,Math.round(t.p/t.g*1000)/10,Math.max(1,Math.round(t.g/(r.por||1)))])})}catch(e){}}
addRec();
const comidaViva=f=>!f[0].startsWith("rec_")||!(recDe(f[0])||{arq:1}).arq;
const nutLinha=(t,por=1)=>`<div class="kp nut"><div><b>${Math.round(t.k/por)}</b><small>kcal</small></div><div><b>${f1(t.p/por)}</b><small>g proteína</small></div><div><b>${f1(t.c/por)}</b><small>g carbo.</small></div><div><b>${f1(t.l/por)}</b><small>g gordura</small></div><div><b>${f1(t.f/por)}</b><small>g fibra</small></div></div>${t.falta?`<p class="m" style="margin:0">Carboidrato, gordura e fibra parciais: ${t.falta} alimento(s) sem esses números.</p>`:""}`;
function receitasV(){const L=(S.rec||[]).filter(r=>!r.arq).sort((a,b)=>a.n.localeCompare(b.n));return`<div class="c"><h2>Minhas receitas</h2><p class="m" style="margin-top:0">Junte os ingredientes, diga quantas porções rende e o app soma os nutrientes. Depois a receita aparece em Adicionar alimento, como qualquer outro.</p><button class="p wide lg" data-recnova="1">${I("plus",18)} Criar receita</button></div>${L.map(r=>{const t=recSoma(r);return`<div class="c"><div class="r sp"><b style="font-size:17px">${esc(r.n)}</b><button class="sm" data-recver="${r.id}" style="flex:0 0 auto">Editar</button></div><small>${r.por} ${r.por>1?"porções":"porção"} de ${Math.round(t.g/r.por)} g · por porção:</small>${nutLinha(t,r.por)}<p class="m" style="margin:6px 0 0">${r.it.map(([id,g])=>FD(id)?esc(nomeC(FD(id)))+" "+f1(g,0)+" g":"").filter(Boolean).join(" + ")}</p></div>`}).join("")||`<div class="c" style="text-align:center"><div style="font-size:40px">🍲</div><p class="m">Nenhuma receita ainda.</p></div>`}`}
let REC=null;
function recAbrir(id){const r=id&&recDe(id);REC=r?JSON.parse(JSON.stringify(r)):{id:"",n:"",por:4,pf:null,it:[]};openSheet("rec:1")}
const recResumo=()=>{const t=recSoma(REC),p=Math.max(1,+REC.por||1);return REC.it.length?`<small>Por porção (${Math.round(t.g/p)} g)</small>${nutLinha(t,p)}<small>Receita inteira: ${Math.round(t.k)} kcal · ${f1(t.p)} g de proteína · ${Math.round(t.g)} g</small>`:`<p class="m">Adicione os ingredientes para ver a soma.</p>`};
const recBusca=()=>{const q=nrm((SH.q||"").trim());if(!q)return"";const r=FOOD.filter(f=>!f[0].startsWith("rec_")&&nrm(f[1]).includes(q)).slice(0,12);return r.map(f=>`<div class="fr" data-recadd="${f[0]}"><div>${esc(f[1])}<small>${f[2]} kcal e ${f1(f[3])} g prot. por 100 g</small></div><span class="addc">${I("plus",18)}</span></div>`).join("")||`<p class="m">Nada encontrado. Crie o alimento pelo rótulo abaixo.</p>`};
SHX.rec=()=>{if(!REC)return"";return`<h2>${REC.id?"Editar receita":"Criar receita"}</h2><label>Nome</label><input data-recv="n" maxlength="60" value="${esc(REC.n)}" placeholder="Ex.: Panqueca de banana"><div class="r" style="margin-top:12px"><div><label>Rende quantas porções</label><input data-recv="por" inputmode="numeric" value="${REC.por??""}"></div><div><label>Peso pronto (g)</label><input data-recv="pf" inputmode="numeric" value="${REC.pf??""}" placeholder="opcional"></div></div><small style="margin:6px 0 12px">O peso pronto corrige a água que evapora ou entra no cozimento. Sem ele, vale a soma dos ingredientes.</small>
<label>Ingredientes</label>${REC.it.map(([id,g],i)=>{const f=FD(id);return f?`<div class="it"><div>${esc(nomeC(f))}<small>${Math.round(f[2]*g/100)} kcal</small></div><input data-recg="${i}" inputmode="decimal" value="${g}" aria-label="Gramas de ${esc(nomeC(f))}" style="width:84px;flex:0 0 84px;min-height:42px;text-align:center"><span class="m">g</span><button class="ib" data-recx="${i}" aria-label="Tirar ${esc(nomeC(f))}">${I("x",16)}</button></div>`:""}).join("")}<input id="recq" placeholder="🔎 Adicionar ingrediente" value="${esc(SH.q||"")}" autocomplete="off" style="margin-top:8px"><div id="recl">${recBusca()}</div><button class="wide ghost" data-mccb="1">${I("cam",16)} Ingrediente pelo código de barras ou pelo rótulo</button>
<div id="recs" style="margin-top:8px">${recResumo()}</div><button class="p wide lg" data-recsv="1" style="margin-top:14px">Salvar receita</button>${REC.id?`<button class="wide ghost" data-recdel="1" style="color:var(--wa)">Apagar receita</button>`:""}`};
function recSalvar(){const r=REC;r.n=limpaNome(r.n).slice(0,60);r.por=Math.round(+r.por);r.pf=num(r.pf)||null;r.it=r.it.filter(([id,g])=>FD(id)&&g>0);if(r.n.length<2){toast("Dê um nome à receita.");return}if(!(r.por>=1&&r.por<=100)){toast("Diga quantas porções a receita rende (1 a 100).");return}if(!r.it.length){toast("Adicione pelo menos um ingrediente com a quantidade.");return}if(r.pf&&(r.pf<10||r.pf>50000)){toast("Confira o peso pronto, em gramas.");return}
S.rec=S.rec||[];const a=r.id&&recDe(r.id),usada=r.id&&Object.values(S.food).some(L=>L.some(e=>e[0]==r.id));if(a&&!usada)S.rec=S.rec.filter(x=>x!==a);else if(a)a.arq=1;
(S.fav||[]).forEach(f=>f.it.forEach(x=>{if(a&&x[0]==a.id)x[0]="rec_tmp"}));r.id="rec_"+Date.now().toString(36);(S.fav||[]).forEach(f=>f.it.forEach(x=>{if(x[0]=="rec_tmp")x[0]=r.id}));delete r.arq;S.rec.push(r);addRec();sv();REC=null;closeSheet();draw(1);toast("✅ Receita salva")}
function recApagar(){const id=REC.id;ask("Apagar esta receita? O que você já registrou com ela continua no diário.","Apagar",()=>{const r=recDe(id);if(r)r.arq=1;S.fav=(S.fav||[]).filter(f=>!f.it.some(x=>x[0]==id));addRec();REC=null;sv();draw(1)})}

/* ---------- Copiar refeições de um dia anterior ---------- */
/* o que foi comido na refeição i do dia d: alimentos registrados + a sugestão do cardápio marcada como "comi" */
function comidoEm(d,i){const ult=NM.length-1,L=(S.food[d]||[]).filter(e=>Math.min(e[2]??ult,ult)==i).map(e=>[e[0],e[1]]);if((S.ate[d]||{})[i]){const x=(dia(wi(d))||{m:[]}).m[i];if(x&&Array.isArray(x[3]))x[3].forEach(z=>L.push([z.id,Math.round(z.g)]))}return L.filter(([id])=>FD(id))}
/* dia mais recente (até 7 atrás) em que a refeição teve comida */
function copiaDia(i){for(let n=1;n<=7;n++){const d=diaAnt(dt,n);if(comidoEm(d,i).length)return d}return null}
const copiaRot=d=>d==diaAnt(td())&&dt==td()?"de ontem":"de "+fd(d).slice(0,5);
const copiaBotao=i=>{if(comidoEm(dt,i).length)return"";const d=copiaDia(i);return d?`<button class="add" data-copref="${d}:${i}" style="border-style:solid">↻ Copiar ${copiaRot(d)}</button>`:""};
function copiaCard(){const d=diaAnt(dt);if(NM.some((_,i)=>comidoEm(dt,i).length))return"";const q=NM.map((_,i)=>comidoEm(d,i)),n=q.filter(x=>x.length).length;if(n<2)return"";return`<div class="c act"><div class="ai g">${I("food")}</div><div><small>Comeu parecido?</small><b>Repetir o dia ${copiaRot(d)}</b><span class="m">${n} refeições · ${Math.round(nutSoma(q.flat()).k)} kcal</span></div><button class="p sm" data-copdia="${d}">Copiar</button></div>`}
function copiaDe(d,is){const novo=[];is.forEach(i=>comidoEm(d,i).forEach(([id,g])=>novo.push([id,g,i])));if(!novo.length)return;const alvo=dt,L=S.food[alvo]=S.food[alvo]||[];L.push(...novo);sumAte();sv();draw(1);toastAcao(is.length>1?"Dia copiado":"Refeição copiada","Desfazer",()=>{const F=S.food[alvo]||[];novo.forEach(e=>{const k=F.findIndex(x=>x===e||(x[0]==e[0]&&x[1]==e[1]&&x[2]==e[2]));if(k>=0)F.splice(k,1)});if(!F.length)delete S.food[alvo];const v=dt;dt=alvo;sumAte();dt=v;sv();draw(1)})}
/* carboidrato, gordura e fibra do dia aberto no Diário */
function macrosDia(){const t=nutSoma(NM.flatMap((_,i)=>comidoEm(dt,i)));return t.k?`<div class="hs" style="margin-top:10px">Carboidrato ${f1(t.c,0)} g · gordura ${f1(t.l,0)} g · fibra ${f1(t.f,0)} g${t.falta?" (parcial)":""}</div>`:""}

document.addEventListener("input",e=>{const t=e.target,D=t.dataset;if(!REC||!SH||!SH.k.startsWith("rec"))return;
if(t.id=="recq"){SH.q=t.value;$("#recl").innerHTML=recBusca();return}
if(D.recv){REC[D.recv]=D.recv=="n"?t.value:num(t.value)??null;if(D.recv!="n")$("#recs").innerHTML=recResumo();return}
if(D.recg!=null){REC.it[+D.recg][1]=num(t.value)||0;$("#recs").innerHTML=recResumo()}});
document.addEventListener("click",e=>{const t=e.target.closest("[data-recnova],[data-recver],[data-recadd],[data-recx],[data-recsv],[data-recdel],[data-copref],[data-copdia]");if(!t)return;const D=t.dataset;
if(D.copref){const[d,i]=D.copref.split(":");copiaDe(d,[+i]);return}
if(D.copdia){copiaDe(D.copdia,NM.map((_,i)=>i));return}
if(D.recnova){recAbrir();return}
if(D.recver){recAbrir(D.recver);return}
if(!REC)return;
if(D.recadd){const f=FD(D.recadd);REC.it.push([f[0],f[4]]);SH.q="";renderSheet();return}
if(D.recx){REC.it.splice(+D.recx,1);renderSheet();return}
if(D.recsv){recSalvar();return}
if(D.recdel)recApagar()});
