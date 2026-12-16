/* Vallen Fitness · corrida, caminhada e bicicleta com GPS: distância, ritmo, parciais por km e desenho do trajeto.
   No APK quem lê o GPS é o plugin nativo (CorridaService.java), que continua com a tela bloqueada. No site é o navegador,
   que só funciona com a tela ligada. O trajeto só é guardado se a pessoa escolher, ao salvar.
   Arquivos carregados em ordem pelo index.html (scripts comuns, escopo global compartilhado).
   Criado e desenvolvido por VALLEN TECNOLOGIA */

const GPT={Caminhada:["🚶",8,.6],Corrida:["🏃",12,1.03],Bike:["🚴",25,.3]}; // emoji, velocidade máxima aceita (m/s), kcal por kg por km
const gpPlug=()=>NATIVE&&window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.Corrida;
let GP=null; // {tipo, ini, pts:[[t, lat, lon, precisão, altitude]], pausas:[[de, até]], fim, voz, kmDito}
let GPW=null,GPT1=null,GPL=null;
const gpGuarda=()=>{try{if(GP)localStorage.setItem("mc_corrida",JSON.stringify(gpPlug()?{...GP,pts:[]}:GP));else localStorage.removeItem("mc_corrida")}catch(e){}};
const gpMetros=(a,b)=>{const r=Math.PI/180,x=(b[2]-a[2])*r*Math.cos((a[1]+b[1])/2*r),y=(b[1]-a[1])*r;return Math.sqrt(x*x+y*y)*6371008.8};
const gpPausado=()=>!!GP&&GP.pausas.some(p=>!p[1]);
const gpSeg=()=>{if(!GP)return 0;const f=GP.fim||Date.now();return Math.max(0,(f-GP.ini-GP.pausas.reduce((a,p)=>a+((p[1]||f)-p[0]),0))/1000)};
/* Resumo a partir dos pontos: descarta leitura ruim, salto impossível e o tremido do GPS parado; pausa corta o trajeto. */
function gpCalc(g){const vmax=GPT[g.tipo][1],emP=t=>g.pausas.some(p=>t>=p[0]&&t<=(p[1]||Infinity)),cort=(a,b)=>g.pausas.some(p=>p[0]>=a&&p[0]<=b),tp=t=>(t-g.ini-g.pausas.reduce((a,p)=>a+Math.max(0,Math.min(t,p[1]||t)-p[0])*(p[0]<t?1:0),0))/1000;
let m=0,ult=null,sobe=0,alt=null,seg=[],segs=[seg],spl=[],t0=0;for(const p of g.pts){if(p[0]<g.ini||emP(p[0])||p[3]>35)continue;if(ult&&cort(ult[0],p[0])){ult=null;seg=[];segs.push(seg)}if(!ult){ult=p;seg.push(p);alt=p[4];continue}
const d=gpMetros(ult,p),dt=(p[0]-ult[0])/1000;if(dt<=0||d/dt>vmax)continue;if(d<Math.max(4,p[3]*.4))continue;const antes=m;m+=d;while(Math.floor(m/1000)>spl.length){const f=((spl.length+1)*1000-antes)/d,t=tp(ult[0]+(p[0]-ult[0])*f);spl.push(Math.round(t-t0));t0=t}
if(p[4]!=null){if(alt==null)alt=p[4];else if(p[4]-alt>4){sobe+=p[4]-alt;alt=p[4]}else if(alt-p[4]>4)alt=p[4]}ult=p;seg.push(p)}
return{km:m/1000,spl,sobe:Math.round(sobe),segs:segs.filter(s=>s.length>1)}}
const gpTempo=s=>{s=Math.floor(s);const h=Math.floor(s/3600),mi=Math.floor(s%3600/60);return(h?h+":"+String(mi).padStart(2,"0"):mi)+":"+String(s%60).padStart(2,"0")};
const gpKcal=(tipo,km)=>Math.round(GPT[tipo][2]*(lastPeso()||S.p.peso0||70)*km);

/* ---------- Trajeto: simplifica (Douglas-Peucker) e codifica em texto curto (polyline) ---------- */
function gpSimples(P,tol){if(P.length<3)return P;const a=P[0],b=P[P.length-1],r=Math.cos(a[1]*Math.PI/180),X=p=>p[2]*r,bx=X(b)-X(a),by=b[1]-a[1],L=Math.hypot(bx,by);let mx=0,k=0;for(let i=1;i<P.length-1;i++){const px=X(P[i])-X(a),py=P[i][1]-a[1],d=(L?Math.abs(px*by-py*bx)/L:Math.hypot(px,py))*111195;if(d>mx){mx=d;k=i}}return mx>tol?gpSimples(P.slice(0,k+1),tol).slice(0,-1).concat(gpSimples(P.slice(k),tol)):[a,b]}
function gpCod(P){let o="",la=0,lo=0;const n=v=>{v=v<0?~(v<<1):v<<1;while(v>=32){o+=String.fromCharCode((32|v&31)+63);v>>=5}o+=String.fromCharCode(v+63)};P.forEach(p=>{const a=Math.round(p[1]*1e5),b=Math.round(p[2]*1e5);n(a-la);n(b-lo);la=a;lo=b});return o}
function gpDec(s){const P=[];let i=0,la=0,lo=0;const n=()=>{let r=0,d=0,b;do{b=s.charCodeAt(i++)-63;r|=(b&31)<<d;d+=5}while(b>=32&&i<=s.length);return r&1?~(r>>1):r>>1};while(i<s.length){la+=n();lo+=n();P.push([0,la/1e5,lo/1e5])}return P}
const gpRota=segs=>{let tol=5,r;do{r=segs.map(s=>gpSimples(s,tol));tol*=1.6}while(r.reduce((a,s)=>a+s.length,0)>240&&tol<400);return r.map(gpCod)};
function gpMapa(segs,h=200){const A=segs.flat();if(A.length<2)return"";const r=Math.cos(A[0][1]*Math.PI/180),xs=A.map(p=>p[2]*r),ys=A.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),W=330,esc1=Math.min((W-32)/Math.max(x1-x0,1e-6),(h-32)/Math.max(y1-y0,1e-6)),px=p=>(W/2+(p[2]*r-(x0+x1)/2)*esc1).toFixed(1),py=p=>(h/2-(p[1]-(y0+y1)/2)*esc1).toFixed(1),i=A[0],f=A[A.length-1];
return`<svg class="gpm" viewBox="0 0 ${W} ${h}" width="100%" role="img" aria-label="Desenho do trajeto">${segs.map(s=>`<polyline fill="none" stroke="var(--tc)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" points="${s.map(p=>px(p)+","+py(p)).join(" ")}"/>`).join("")}<circle cx="${px(i)}" cy="${py(i)}" r="6" fill="var(--ok)"/><circle cx="${px(f)}" cy="${py(f)}" r="6" fill="var(--wa)"/></svg>`}
function gpParciais(spl){if(!spl||!spl.length)return"";const mn=Math.min(...spl),mx=Math.max(...spl);return`<h3 class="sec" style="margin-top:14px">Parciais</h3>${spl.map((s,i)=>`<div class="bar2"><span class="m" style="flex:0 0 46px">${i+1} km</span><div class="b"><i style="width:${mx>mn?Math.round(100-(s-mn)/(mx-mn)*55):100}%"></i></div><b>${gpTempo(s)}</b></div>`).join("")}`}

/* ---------- Ler o GPS ---------- */
async function gpComeca(tipo){if(GP){gpTela();return}const g={tipo,ini:Date.now(),pts:[],pausas:[],voz:S.tr.voz!==0,kmDito:0},P=gpPlug();
if(P){try{await P.iniciar({titulo:tipo})}catch(e){toast(/permiss/i.test(e&&e.message||"")?"Permita a localização do Vallen Fitness para medir a distância.":e&&e.message||"Não consegui ligar o GPS.");return}}
else if(!navigator.geolocation){toast("Este navegador não tem GPS.");return}
GP=g;gpGuarda();gpOuve();gpTela()}
function gpOuve(){clearInterval(GPT1);GPT1=setInterval(gpPasso,1000);if(gpPlug())return;GPW=navigator.geolocation.watchPosition(p=>{if(!GP||GP.fim)return;GP.erro="";GP.pts.push([Date.now(),p.coords.latitude,p.coords.longitude,p.coords.accuracy,p.coords.altitude]);if(GP.pts.length%10==0)gpGuarda()},e=>{if(!GP)return;GP.erro=e.code==1?"A localização está bloqueada para o Vallen Fitness. Libere nas configurações do navegador.":"Procurando o sinal do GPS…";gpPinta()},{enableHighAccuracy:true,maximumAge:0,timeout:20000});gpAcorda()}
async function gpAcorda(){try{if(navigator.wakeLock&&!document.hidden&&!GPL){GPL=await navigator.wakeLock.request("screen");GPL.addEventListener("release",()=>{GPL=null})}}catch(e){}}
async function gpPasso(){if(!GP||GP.fim)return;const P=gpPlug();if(P&&!document.hidden){try{const r=await P.pontos({desde:GP.pts.length});if(GP&&!GP.fim&&r&&r.p)GP.pts.push(...r.p);if(GP&&r&&r.desligado)GP.erro="O GPS do celular está desligado.";else if(GP)GP.erro=""}catch(e){}}if(GP&&!GP.fim)gpPinta()}
function gpDesliga(){clearInterval(GPT1);if(GPW!=null){navigator.geolocation.clearWatch(GPW);GPW=null}try{if(GPL)GPL.release()}catch(e){}GPL=null;const P=gpPlug();if(P)P.parar().catch(()=>{})}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&GP&&!GP.fim){gpPasso();if(!gpPlug())gpAcorda()}});
/* fala a cada km, com a tela ligada */
function gpFala(r){if(!GP.voz||r.spl.length<=GP.kmDito)return;GP.kmDito=r.spl.length;try{const s=r.spl[r.spl.length-1],u=new SpeechSynthesisUtterance(`${GP.kmDito} ${GP.kmDito>1?"quilômetros":"quilômetro"}. Último em ${Math.floor(s/60)} minutos${s%60?` e ${s%60} segundos`:""}.`);u.lang="pt-BR";speechSynthesis.speak(u)}catch(e){}}

/* ---------- Tela da corrida ---------- */
function gpTela(){let el=document.getElementById("mcgps");if(!el){el=document.createElement("div");el.id="mcgps";el.className="mcgps";document.body.appendChild(el)}const g=GP;if(!g){el.remove();return}
if(g.fim){const r=gpCalc(g),s=gpSeg(),mapa=gpMapa(r.segs,220);el.innerHTML=`<div class="gpc"><h2>${GPT[g.tipo][0]} ${g.tipo} concluída</h2><div class="kp"><div><b>${f1(r.km,2)}</b><small>km</small></div><div><b>${gpTempo(s)}</b><small>tempo</small></div><div><b>${r.km>.05?pace(s/60,r.km).replace("/km",""):"–"}</b><small>min por km</small></div></div><p class="m" style="margin:0 0 10px">~${gpKcal(g.tipo,r.km)} kcal (estimativa)${r.sobe>=10?` · subida de ${r.sobe} m`:""}</p>${mapa}${gpParciais(r.spl)}${r.km<.05?`<p class="w">A distância ficou em zero: o GPS não achou sinal bom. Você pode registrar à mão em Cardio.</p>`:""}
${r.km>=.05?`<div class="lv"><span><b>Guardar o trajeto</b><small>O desenho do caminho fica só na sua conta. Desligado, salva só distância, tempo e parciais.</small></span><button class="sw ${g.rota?"on":""}" data-gp="rota" aria-label="Guardar o trajeto" aria-pressed="${!!g.rota}"><i></i></button></div><button class="p wide lg" data-gp="salvar">${I("check",18)} Salvar</button>`:""}<button class="wide ghost" data-gp="descartar">Descartar</button></div>`;return}
el.innerHTML=`<div class="gpc viva"><small id="gpst">${GPT[g.tipo][0]} ${g.tipo}</small><div class="gpn" id="gpkm">0,00</div><small>quilômetros</small><div class="kp"><div><b id="gptm">0:00</b><small>tempo</small></div><div><b id="gprt">–</b><small>min por km</small></div><div><b id="gpag">–</b><small>último 1/4 km</small></div></div><p class="m" id="gpav"></p><div class="r"><button class="lg" data-gp="pausa" id="gppa">Pausar</button><button class="p lg" data-gp="fim">Terminar</button></div><div class="lv"><span><b>Falar a cada km</b><small>Com a tela ligada</small></span><button class="sw ${g.voz?"on":""}" data-gp="voz" aria-label="Falar a cada quilômetro" aria-pressed="${!!g.voz}"><i></i></button></div><button class="wide ghost" data-gp="esconder">Usar o app enquanto isso</button></div>`;gpPinta()}
function gpPinta(){if(!GP||GP.fim)return;const r=gpCalc(GP),s=gpSeg(),b=document.getElementById("gpfaixa");if(b)b.textContent=`${f1(r.km,2)} km · ${gpTempo(s)}`;gpFala(r);const q=id=>document.getElementById(id);if(!q("gpkm"))return;const u=GP.pts[GP.pts.length-1],pa=gpPausado();q("gpkm").textContent=f1(r.km,2);q("gptm").textContent=gpTempo(s);q("gprt").textContent=r.km>.05?pace(s/60,r.km).replace("/km",""):"–";q("gppa").textContent=pa?"Continuar":"Pausar";
let ag="–";const F=r.segs[r.segs.length-1];if(F&&!pa){let d=0,k=F.length-1;while(k>0&&d<250)d+=gpMetros(F[k],F[--k]);if(d>=200)ag=pace((F[F.length-1][0]-F[k][0])/6e4,d/1000).replace("/km","")}q("gpag").textContent=ag;
q("gpav").textContent=pa?"Pausado. O que você andar agora não conta.":GP.erro||(!u?"Procurando o sinal do GPS. Comece a céu aberto.":u[3]>35?"Sinal fraco: a distância pode demorar a contar.":gpPlug()?"Pode bloquear a tela: a medição continua.":"Deixe a tela ligada e o app aberto: no navegador, o GPS para quando a tela apaga.")}
function gpFim(){const P=gpPlug(),fecha=()=>{GP.fim=Date.now();GP.pausas.forEach(p=>{if(!p[1])p[1]=GP.fim});gpDesliga();gpGuarda();gpTela();draw(1)};if(P)P.pontos({desde:GP.pts.length}).then(r=>{if(r&&r.p)GP.pts.push(...r.p)}).catch(()=>{}).finally(fecha);else fecha()}
function gpSalvar(){const g=GP,r=gpCalc(g),s=gpSeg(),d=new Date(g.ini-new Date(g.ini).getTimezoneOffset()*6e4).toISOString(),o={d:d.slice(0,10),h:d.slice(11,16),tipo:g.tipo,min:Math.max(1,Math.round(s/60)),seg:Math.round(s),km:Math.round(r.km*100)/100,kcal:gpKcal(g.tipo,r.km),gps:1};if(r.spl.length)o.spl=r.spl;if(r.sobe>=10)o.sobe=r.sobe;if(g.rota&&r.segs.length)o.rt=gpRota(r.segs);S.tr.cardio.push(o);if(S.tr.day)delete S.tr.day[o.d];GP=null;gpGuarda();gpTela();sv();tab="treino";tv="cardio";draw();toast(`✅ ${g.tipo} de ${f1(o.km,2)} km salva`)}
const gpFaixa=()=>GP?`<button class="c act tap gpfx" data-gp="abrir" style="width:100%;text-align:left"><div class="ai o">${GPT[GP.tipo][0]}</div><div><small>${GP.fim?"Falta salvar":gpPausado()?"Pausada":"Em andamento"}</small><b>${GP.tipo}</b><span class="m" id="gpfaixa"></span></div>${I("chev")}</button>`:"";
const gpCard=()=>gpFaixa()||`<div class="c"><h2>Medir com GPS</h2><p class="m" style="margin-top:0">Distância, ritmo e parciais por km. ${NATIVE?"Continua medindo com a tela bloqueada.":"No navegador, deixe a tela ligada. No app do Android funciona com a tela bloqueada."}</p><div class="tg" style="margin:0">${Object.keys(GPT).map(t=>`<button data-gpini="${t}">${GPT[t][0]} ${t}</button>`).join("")}</div></div>`;
SHX.corrida=i=>{const c=S.tr.cardio[+i];if(!c)return"";const s=c.seg||c.min*60;return`<h2>${(GPT[c.tipo]||["🏃"])[0]} ${esc(c.tipo)}</h2><p class="m" style="margin-top:0">${cap(longDate(c.d))}${c.h?" às "+c.h:""}</p>${c.rt?gpMapa(c.rt.map(gpDec),220):""}<div class="kp"><div><b>${f1(c.km,2)}</b><small>km</small></div><div><b>${gpTempo(s)}</b><small>tempo</small></div><div><b>${pace(s/60,c.km).replace("/km","")||"–"}</b><small>min por km</small></div></div><p class="m">${c.kcal?`~${c.kcal} kcal (estimativa)`:""}${c.sobe?` · subida de ${c.sobe} m`:""}</p>${gpParciais(c.spl)}${c.rt?`<button class="wide ghost" data-gprt="${i}">Apagar só o trajeto</button>`:""}`};
/* app fechado no meio da corrida: no Android o serviço continuou; no site volta com o que já tinha, em pausa */
async function gpVolta(){try{const g=JSON.parse(localStorage.getItem("mc_corrida")||"null");if(!g||!GPT[g.tipo]||Date.now()-g.ini>864e5)throw 0;const P=gpPlug();if(P){const r=await P.pontos({desde:0});g.pts=(r&&r.p||[]).filter(p=>p[0]>=g.ini);if(!g.fim&&!r.ativo)g.fim=g.pts.length?g.pts[g.pts.length-1][0]:g.ini}else if(!g.fim&&!g.pausas.some(p=>!p[1]))g.pausas.push([g.pts.length?g.pts[g.pts.length-1][0]+1:Date.now(),null]);GP=g;if(!g.fim)gpOuve();draw(1);gpPinta()}catch(e){GP=null;gpGuarda();/* sem corrida guardada: o GPS não fica ligado à toa */const P=gpPlug();if(P)P.parar().catch(()=>{})}}
document.addEventListener("click",e=>{const t=e.target.closest("[data-gpini],[data-gp],[data-gprt]");if(!t)return;const D=t.dataset;
if(D.gpini){gpComeca(D.gpini);return}
if(D.gprt){const c=S.tr.cardio[+D.gprt];if(c)delete c.rt;sv();renderSheet();toast("Trajeto apagado");return}
if(!GP)return;const a=D.gp;
if(a=="abrir")gpTela();
else if(a=="esconder"){document.getElementById("mcgps").remove();tab="treino";tv="cardio";draw();gpPinta()}
else if(a=="voz"){GP.voz=!GP.voz;S.tr.voz=GP.voz?1:0;sv();gpTela()}
else if(a=="pausa"){const p=GP.pausas.find(x=>!x[1]);if(p)p[1]=Date.now();else GP.pausas.push([Date.now(),null]);gpGuarda();gpPinta()}
else if(a=="fim"){if(t.dataset.certo||gpCalc(GP).km>=.05)gpFim();else{t.dataset.certo=1;t.textContent="Terminar mesmo assim"}}
else if(a=="rota"){GP.rota=!GP.rota;gpTela()}
else if(a=="salvar")gpSalvar();
else if(a=="descartar"){if(t.dataset.certo){GP=null;gpGuarda();gpTela();draw(1)}else{t.dataset.certo=1;t.textContent="Toque de novo para descartar"}}});
