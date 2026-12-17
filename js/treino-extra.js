/* Vallen Fitness · treino a mais: exercícios da própria pessoa, biblioteca com demonstração, exercício extra no treino,
   bi-set e drop-set. Arquivos carregados em ordem pelo index.html (scripts comuns, escopo global compartilhado).
   Criado e desenvolvido por VALLEN TECNOLOGIA */

/* ---------- Exercícios da própria pessoa: S.tr.meus = [{id, n, g, eq, t, u, s, lo, hi, rest, dica, arq}] ----------
   Entram na lista EXL com as mesmas 8 posições dos outros. O norm() chama addEx() a cada dado novo da nuvem.
   Apagado vira arquivado (arq): some da lista, mas o histórico dos treinos continua com o nome. */
const GEX=[["ph","Peito"],["rh","Costas (remar)"],["vv","Costas (puxar)"],["pv","Ombros"],["sq","Quadríceps"],["hg","Posterior e glúteos"],["bi","Bíceps"],["tr","Tríceps"],["co","Core"],["ca","Panturrilha"]],GISO={ph:"pa",pv:"la",sq:"qa",hg:"ha"};
function addEx(){try{for(let i=EXL.length-1;i>=0;i--)if(EXL[i][0].startsWith("meu_"))EXL.splice(i,1);((S.tr&&S.tr.meus)||[]).forEach(m=>{if(!m||!/^meu_[a-z0-9]+$/.test(m.id)||!GR[m.g])return;EXL.push([m.id,limpaNome(m.n)||"Exercício",m.t=="A"?GISO[m.g]||m.g:m.g,EQ.some(x=>x[0]==m.eq)?m.eq:"","",m.t=="A"?"A":"C",esc(m.dica||"Exercício criado por você."),{s:+m.s||3,lo:+m.lo||10,hi:+m.hi||12,rest:+m.rest||60,u:m.u=="s"?" s":" reps",meu:1,arq:m.arq?1:0}])})}catch(e){}}
addEx();
const exVivo=e=>!(e[7]&&e[7].arq);
/* exercícios que a pessoa juntou a um treino do programa: S.tr.extra = {A: ["rosca", "meu_x"]} */
const exExtras=key=>((S.tr.extra||{})[key]||[]).map(EXF).filter(e=>e&&exVivo(e)).map(e=>({sk:key+":x"+e[0],e,o:[e],mais:1}));

/* ---------- Demonstração: foto da pessoa, duas fotos alternando ou desenho animado próprio ---------- */
const BONECO={
roscae:{t:"M150 66L150 116L148 146L150 176L164 176",a:[["150,68 152,100 160,130","150,68 153,100 176,80"],["160,130 158,176","176,80 158,176"]]},
trice:{t:"M150 66L150 116L148 146L150 176L164 176",a:[["150,68 156,100 182,80","150,68 154,100 166,134"],["182,80 206,14","166,134 206,14"]],f:"M190 14L222 14"},
reme:{t:"M150 66L150 116L148 146L150 176L164 176",a:[["150,70 178,86 206,84","150,70 130,102 168,98"],["206,84 280,92","168,98 280,92"]],f:"M280 60L280 124"},
puxe:{t:"M150 92L150 138L170 176L128 176",c:[150,74],a:[["150,96 168,70 182,40","150,96 138,124 168,96"],["182,40 206,12","168,96 206,12"]],f:"M188 12L224 12"},
remtoalha:{corpo:["112,72 146,122 170,148 194,176","160,58 174,112 184,144 194,176"],cab:[[104,57],[156,42]],a:[["112,74 162,84 214,86","160,60 168,98 214,86"],["214,86 232,86","214,86 232,86"]],f:"M232 20L232 178"}};
function bonecoSvg(id){const b=BONECO[id],an=(at,v)=>`<animate attributeName="${at}" values="${v[0]};${v[1]};${v[1]};${v[0]}" keyTimes="0;.4;.6;1" dur="3s" repeatCount="indefinite"/>`,l=`fill="none" stroke-linecap="round" stroke-linejoin="round"`,cb=b.cab||[b.c||[150,48],b.c||[150,48]];
return`<svg class="bonec" viewBox="60 0 240 190" role="img" aria-label="Desenho do movimento"><path d="M70 180L290 180" stroke="var(--ln)" stroke-width="3"/>${b.f?`<path d="${b.f}" stroke="var(--mu)" stroke-width="5" ${l}/>`:""}${b.corpo?`<polyline points="${b.corpo[0]}" stroke="var(--tx)" stroke-width="9" ${l}>${an("points",b.corpo)}</polyline>`:`<path d="${b.t}" stroke="var(--tx)" stroke-width="9" ${l}/>`}<circle cx="${cb[0][0]}" cy="${cb[0][1]}" r="13" fill="var(--tx)">${b.cab?an("cx",cb.map(x=>x[0]))+an("cy",cb.map(x=>x[1])):""}</circle><polyline points="${b.a[1][0]}" stroke="var(--tc)" stroke-width="4" ${l}>${an("points",b.a[1])}</polyline><polyline points="${b.a[0][0]}" stroke="var(--tc)" stroke-width="8" ${l}>${an("points",b.a[0])}</polyline></svg>`}
function exMidia(e){const own=S.tr.ph&&S.tr.ph[e[0]];if(own)return`<img src="${esc(srcOf(own))}" alt="" style="width:100%;border-radius:18px;display:block">`;
if(IMGS.has(e[0]))return`<div class="anim"><img src="img/${e[0]}_0.jpg" alt="${esc(e[1])}"><img class="a2" src="img/${e[0]}_1.jpg" alt=""></div>`;
return BONECO[e[0]]?bonecoSvg(e[0]):""}
const VIDOK=/^https:\/\/([\w-]+\.)*(youtube\.com|youtu\.be|instagram\.com|vimeo\.com|tiktok\.com)\/\S{1,300}$/i;
/* passo a passo, vídeo guardado pela pessoa e busca de vídeos (o link abre fora do app) */
function exComo(e){const v=(S.tr.vd||{})[e[0]],P=e[6].split(/(?<=[.;]) +/).filter(Boolean);
return`${P.length>1?`<ol class="passos">${P.map(p=>`<li>${cap(p.replace(/;$/,"."))}</li>`).join("")}</ol>`:`<p class="m">${e[6]}</p>`}${v&&VIDOK.test(v)?`<a class="btl p" href="${esc(v)}" target="_blank" rel="noopener noreferrer">${I("play",16)} Abrir meu vídeo</a>`:""}<a class="btl" href="https://www.youtube.com/results?search_query=${encodeURIComponent("como fazer "+e[1]+" execução correta")}" target="_blank" rel="noopener noreferrer">${I("play",16)} Procurar vídeos no YouTube</a><div class="r" style="margin-top:8px"><input data-xvid="${e[0]}" inputmode="url" placeholder="Guardar o link de um vídeo" value="${esc(v||"")}" aria-label="Link de um vídeo deste exercício"></div>`}
const exPill=e=>`<span class="pill" style="background:${GCOL[GR[e[2]]]||"#64748b"}">${GR[e[2]]}</span>`;
SHX.demo=id=>{const e=EXF(id);if(!e)return"";const m=e[7]&&e[7].meu,b=best(id),l=lastOf(id),pr=S.tr.cfg&&!isPF()?presc(e,fase(),0):null;
return`${exMidia(e)}<h2 style="font-size:22px;margin:14px 0 8px;padding-right:${exMidia(e)?0:44}px">${e[1]}</h2><p style="margin:0 0 10px">${exPill(e)} ${m?`<span class="pill" style="background:#0ea5e9">criado por você</span>`:""}</p>${pr?`<p class="m" style="margin:0 0 8px">${pr.s} séries de ${pr.lo} a ${pr.hi}${pr.u} · descanso de ${fmtT(pr.rest)}</p>`:""}${exComo(e)}${l?`<p class="m" style="margin:12px 0 0">Última vez em ${fd(l.d)}${b?` · melhor marca ${f1(b,1)} kg em 1 repetição (estimado)`:""}.</p>`:""}
${m?`<div class="r" style="margin-top:14px"><button data-mexed="${id}">Editar</button><button data-mexdel="${id}" style="color:var(--wa)">Apagar</button></div><label class="btl" style="cursor:pointer">${I("cam",16)} Foto do exercício<input type="file" accept="image/*" data-xph="${id}" hidden></label>`:""}`};

/* ---------- Biblioteca (Treino → Exercícios) ---------- */
let BIB={q:"",g:""};
const bibFiltro=(q,g)=>EXL.filter(e=>exVivo(e)&&(!e[7]||e[7].meu||isSF())&&(!g||GR[e[2]]==g)&&(!q||nrm(e[1]+" "+GR[e[2]]).includes(q)));
const bibLinha=(e,at,lado)=>`<div class="xr tap" ${at}>${xa(e)}<div><b>${e[1]}</b><small>${GR[e[2]]}${e[7]&&e[7].meu?" · criado por você":""}</small></div>${lado}</div>`;
const bibLista=()=>{const L=bibFiltro(nrm(BIB.q.trim()),BIB.g);return L.length?L.map(e=>bibLinha(e,`data-sheet="demo:${e[0]}"`,I("chev",18))).join(""):`<p class="m">Nenhum exercício com esse nome. Crie o seu no botão acima.</p>`};
function trBibV(){const gs=[...new Set(Object.values(GR))];return`<div class="c"><h2>Meus exercícios</h2><p class="m" style="margin-top:0">Crie um exercício que falta, com foto e explicação. Ele aparece aqui, nas trocas do programa e no botão Adicionar exercício do treino.</p><button class="p wide lg" data-mexnovo="1">${I("plus",18)} Criar exercício</button></div><div class="c"><h2>Todos os exercícios</h2><input id="bibq" placeholder="🔎 Buscar exercício" value="${esc(BIB.q)}" autocomplete="off"><div class="sg" style="margin:10px 0 4px;box-shadow:none;background:var(--sf)">${["",...gs].map(g=>`<button class="${BIB.g==g?"on":""}" data-bibg="${g}">${g||"Todos"}</button>`).join("")}</div><div id="bibl">${bibLista()}</div></div>`}

/* ---------- Criar e editar ---------- */
let MEX=null;
function mexAbrir(id){const m=id?(S.tr.meus||[]).find(x=>x.id==id):null;MEX=m?JSON.parse(JSON.stringify(m)):{id:"",n:BIB.q.trim(),g:"ph",eq:"",t:"C",u:"r",s:3,lo:10,hi:12,rest:60,dica:""};openSheet("mex:1")}
SHX.mex=()=>{const m=MEX||{},B=(k,L)=>`<div class="tg">${L.map(x=>`<button class="${m[k]==x[0]?"on":""}" data-mexk="${k}:${x[0]}">${x[1]}</button>`).join("")}</div>`,n=(k,l,u)=>`<div><label>${l}</label><input data-mexv="${k}" inputmode="numeric" value="${m[k]??""}" ${u||""}></div>`;
return`<h2>${m.id?"Editar exercício":"Criar exercício"}</h2><label>Nome</label><input data-mexv="n" maxlength="60" value="${esc(m.n||"")}" placeholder="Ex.: Remada cavalinho"><label style="margin-top:12px">Músculo principal</label>${B("g",GEX)}<label>Equipamento</label>${B("eq",[["","Peso do corpo"],...EQ])}<label>Tipo</label>${B("t",[["C","Trabalha vários músculos"],["A","Isolado"]])}<label>Contar em</label>${B("u",[["r","Repetições"],["s","Segundos"]])}<div class="r">${n("s","Séries")}${n("lo","Mínimo")}${n("hi","Máximo")}${n("rest","Descanso (s)")}</div><label style="margin-top:12px">Como fazer</label><textarea data-mexv="dica" rows="3" maxlength="400" placeholder="Ex.: banco na posição 4, puxar até o umbigo">${esc(m.dica||"")}</textarea><button class="p wide lg" data-mexsv="1" style="margin-top:14px">Salvar</button>`};
function mexSalvar(){const m=MEX,i=k=>Math.round(+m[k]);m.n=limpaNome(m.n);if(m.n.length<3){toast("Dê um nome ao exercício.");return}
if(!(i("s")>=1&&i("s")<=10)||!(i("lo")>=1)||!(i("hi")>=i("lo")&&i("hi")<=600)||!(i("rest")>=0&&i("rest")<=600)){toast("Confira séries (1 a 10), mínimo e máximo, e o descanso em segundos.");return}
["s","lo","hi","rest"].forEach(k=>m[k]=i(k));m.dica=String(m.dica||"").trim().slice(0,400);S.tr.meus=S.tr.meus||[];const j=S.tr.meus.findIndex(x=>x.id==m.id);if(j>=0)S.tr.meus[j]=m;else{m.id="meu_"+Date.now().toString(36);S.tr.meus.push(m)}addEx();sv();MEX=null;closeSheet();draw(1);toast("✅ Exercício salvo")}

/* ---------- Adicionar exercício no treino aberto ---------- */
SHX.addx=()=>`<h2>Adicionar exercício</h2><input id="addxq" placeholder="🔎 Buscar exercício" value="${esc(SH.q)}" autocomplete="off"><div class="lv"><span><b>Sempre neste treino</b><small>Desligado: entra só hoje</small></span><button class="sw ${SH.fixo?"on":""}" data-addxfixo="1" aria-label="Sempre neste treino" aria-pressed="${!!SH.fixo}"><i></i></button></div><div id="addxl">${addxLista()}</div><button class="wide ghost" data-mexnovo="1">${I("plus",16)} Criar exercício novo</button>`;
function addxLista(){const c=S.tr.cur,ja=new Set((c?c.ex:[]).map(x=>x.id)),L=bibFiltro(nrm(SH.q.trim()),"").filter(e=>!ja.has(e[0]));return L.length?L.map(e=>bibLinha(e,`data-addx="${e[0]}"`,`<span class="addc">${I("plus",18)}</span>`)).join(""):`<p class="m">Nada encontrado.</p>`}
function addxPor(id){const c=S.tr.cur,e=EXF(id);if(!c||!e)return;c.ex.push(mkEx(e,c.key+":x"+id,fase(),c.leve));if(SH.fixo){const x=S.tr.extra=S.tr.extra||{};x[c.key]=[...new Set([...(x[c.key]||[]),id])]}sv();closeSheet();draw(1);toast(`✅ ${e[1]} no treino`)}

/* ---------- Bi-set: x.bi liga o exercício ao seguinte (sem descanso entre eles). S.tr.bi = {A: [sk, ...]} guarda a escolha ---------- */
const biGrupo=(c,i)=>{let a=i,b=i;while(a>0&&c.ex[a-1].bi)a--;while(b<c.ex.length-1&&c.ex[b].bi)b++;return b>a?[...Array(b-a+1)].map((_,k)=>a+k):null};
const BINOME={2:"Bi-set",3:"Tri-set"},biRot=g=>BINOME[g.length]||"Série gigante";
/* depois de marcar a série j do exercício i: o próximo do grupo que ainda não fez a série j, ou -1 */
function biProximo(c,i,j){const g=biGrupo(c,i);if(!g)return-1;const k=g.indexOf(i);for(let n=1;n<g.length;n++){const p=g[(k+n)%g.length],s=c.ex[p].sets[j];if(s&&!s.done)return p}return-1}
const biDescanso=(c,i)=>Math.max(...(biGrupo(c,i)||[i]).map(k=>presc(exDe(c.ex[k]),fase(),c.leve).rest));
function biTroca(i){const c=S.tr.cur,x=c.ex[i];if(i>=c.ex.length-1)return;x.bi=x.bi?0:1;const B=S.tr.bi=S.tr.bi||{},L=(B[c.key]||[]).filter(k=>k!=x.sk);if(x.bi)L.push(x.sk);if(L.length)B[c.key]=L;else delete B[c.key];sv();draw(1);renderSheet();toast(x.bi?`🔗 ${biRot(biGrupo(c,i))}: faça um logo depois do outro`:"Bi-set desfeito")}
const biAplica=(key,ex)=>{const L=(S.tr.bi||{})[key]||[];ex.forEach((x,i)=>{if(i<ex.length-1&&L.includes(x.sk))x.bi=1});return ex};

/* ---------- Drop-set: baixa a carga e segue sem descanso. s.dr = [{kg, r}] dentro da série ---------- */
const dropKg=kg=>kg?Math.max(1,Math.round(kg*.8*2)/2):null;
function dropNovo(i){const x=S.tr.cur.ex[i],s=x.sets[x.sets.length-1];s.dr=s.dr||[];if(s.dr.length>=4){toast("Até 4 quedas por série.");return}const a=s.dr.length?s.dr[s.dr.length-1].kg:s.kg;s.dr.push({kg:dropKg(a),r:null});sv();draw(1);renderSheet()}
const dropLinhas=(i,j,s)=>(s.dr||[]).map((d,k)=>`<div class="str drop"><span class="sn">↓</span><span class="pv">queda ${k+1}</span><input data-drp="${i}:${j}:${k}:kg" inputmode="decimal" placeholder="kg" aria-label="Carga da queda ${k+1}" value="${d.kg??""}"><input data-drp="${i}:${j}:${k}:r" inputmode="numeric" placeholder="reps" aria-label="Repetições da queda ${k+1}" value="${d.r??""}"><button class="ib" data-drpx="${i}:${j}:${k}" aria-label="Tirar a queda ${k+1}">${I("x",14)}</button></div>`).join("");
const dropVol=s=>(s.dr||[]).reduce((a,d)=>a+(d.kg||0)*(d.r||0),0);
/* série como vai para o histórico */
const serieFim=s=>{const o={kg:s.kg,r:s.r,rir:s.rir},d=(s.dr||[]).filter(x=>x.r);if(d.length)o.dr=d.map(x=>({kg:x.kg,r:x.r}));return o};

/* ---------- Eventos ---------- */
document.addEventListener("input",e=>{const t=e.target;
if(t.id=="bibq"){BIB.q=t.value;$("#bibl").innerHTML=bibLista();return}
if(t.id=="addxq"&&SH){SH.q=t.value;$("#addxl").innerHTML=addxLista();return}
if(t.dataset.mexv&&MEX)MEX[t.dataset.mexv]=t.value});
document.addEventListener("change",e=>{const t=e.target;
if(t.dataset.drp&&S.tr.cur){const[i,j,k,f]=t.dataset.drp.split(":"),d=S.tr.cur.ex[+i].sets[+j].dr[+k];d[f]=num(t.value)??null;sv();return}
if(t.dataset.xvid){const v=t.value.trim(),V=S.tr.vd=S.tr.vd||{};if(v&&!VIDOK.test(v)){toast("Cole um link do YouTube, Instagram, Vimeo ou TikTok.");t.value=V[t.dataset.xvid]||"";return}if(v)V[t.dataset.xvid]=v;else delete V[t.dataset.xvid];sv();toast(v?"✅ Vídeo guardado":"Vídeo tirado")}});
document.addEventListener("click",e=>{const t=e.target.closest("[data-bibg],[data-mexnovo],[data-mexed],[data-mexdel],[data-mexk],[data-mexsv],[data-addx],[data-addxfixo],[data-bit],[data-drpn],[data-drpx],[data-xtira],[data-xfixo]");if(!t)return;const D=t.dataset,c=S.tr.cur;
if(D.bibg!=null){BIB.g=D.bibg;draw(1);return}
if(D.mexnovo){mexAbrir();return}
if(D.mexed){mexAbrir(D.mexed);return}
if(D.mexk&&MEX){const[k,v]=D.mexk.split(":");MEX[k]=v;renderSheet();return}
if(D.mexsv){mexSalvar();return}
if(D.mexdel){const id=D.mexdel;if(c&&c.ex.some(x=>x.id==id)){toast("Este exercício está no treino aberto. Termine o treino antes.");return}ask("Apagar este exercício? Os treinos já feitos com ele continuam no histórico.","Apagar",()=>{const m=(S.tr.meus||[]).find(x=>x.id==id);if(m)m.arq=1;Object.keys(S.tr.extra||{}).forEach(k=>{S.tr.extra[k]=S.tr.extra[k].filter(x=>x!=id)});Object.keys(S.tr.sw||{}).forEach(k=>{if(S.tr.sw[k]==id)delete S.tr.sw[k]});addEx();sv();draw(1)});return}
if(D.addxfixo&&SH){SH.fixo=!SH.fixo;renderSheet();return}
if(D.addx){addxPor(D.addx);return}
if(D.xfixo){const[k,id]=D.xfixo.split(":");S.tr.extra[k]=(S.tr.extra[k]||[]).filter(x=>x!=id);if(!S.tr.extra[k].length)delete S.tr.extra[k];sv();draw(1);toast("Exercício tirado do programa");return}
if(!c)return;
if(D.bit!=null){biTroca(+D.bit);return}
if(D.drpn!=null){dropNovo(+D.drpn);return}
if(D.drpx){const[i,j,k]=D.drpx.split(":").map(Number),s=c.ex[i].sets[j];s.dr.splice(k,1);if(!s.dr.length)delete s.dr;sv();draw(1);renderSheet();return}
if(D.xtira!=null){const i=+D.xtira,x=c.ex[i],tira=()=>{if(i>0&&c.ex[i-1].bi&&!x.bi)c.ex[i-1].bi=0;c.ex.splice(i,1);sv();closeSheet();draw(1);toast("Exercício tirado do treino de hoje")};if(c.ex.length<2){toast("O treino precisa de pelo menos um exercício.");return}if(x.sets.some(s=>s.done))ask("Tirar este exercício apaga as séries já marcadas dele.","Tirar do treino",tira);else tira()}});
