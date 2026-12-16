/* Vallen Fitness · retrospectiva do mês: uma imagem de 1080 por 1920 (formato de story) com o que a pessoa fez,
   para guardar ou compartilhar. Peso só entra se ela ligar. Feita no aparelho: nada é enviado.
   Arquivos carregados em ordem pelo index.html (scripts comuns, escopo global compartilhado).
   Criado e desenvolvido por VALLEN TECNOLOGIA */

const RTM=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
let RTR={mes:null,peso:false,nome:true};
const rtAnterior=m=>{const d=new Date(m+"-15T12:00:00");d.setMonth(d.getMonth()-1);return d.toISOString().slice(0,7)};
const rtNome=m=>`${RTM[+m.slice(5)-1]} de ${m.slice(0,4)}`;
/* números do mês "AAAA-MM" */
function rtDados(m){const D=[];for(let i=1;i<=new Date(+m.slice(0,4),+m.slice(5),0).getDate();i++){const d=`${m}-${String(i).padStart(2,"0")}`;if(d<=td())D.push(d)}
const L=d=>S.log[d]||{},som=f=>D.reduce((s,d)=>s+(+L(d)[f]||0),0),seq=ok=>{let c=0,b=0;D.forEach(d=>{c=ok(d)?c+1:0;b=Math.max(b,c)});return b},ses=S.tr.ses.filter(s=>s.d.startsWith(m)),car=S.tr.cardio.filter(c=>(c.d||"").startsWith(m)),pes=D.filter(d=>L(d).peso!=null),dp=D.filter(d=>L(d).passos!=null);
/* recordes: maior 1RM estimado do mês que passa do melhor de antes */
const rec={},ant={};S.tr.ses.forEach(s=>{if(s.d>=m+"-32")return;const O=s.d.startsWith(m)?rec:s.d<m?ant:null;if(O)(s.ex||[]).forEach(x=>(x.sets||[]).forEach(z=>{const v=e1(Array.isArray(z)?{kg:z[0],r:z[1]}:z);if(v)O[x.id]=Math.max(O[x.id]||0,v)}))});
return{m,dias:D.length,treinos:D.filter(treinouEm).length,vol:ses.reduce((s,x)=>s+(+x.vol||0),0),min:ses.reduce((s,x)=>s+(+x.dur||0),0)+car.reduce((s,x)=>s+(+x.min||0),0),km:car.reduce((s,x)=>s+(+x.km||0),0),passos:som("passos"),dp:dp.length,agua:D.filter(d=>okAgua(L(d))).length,prot:S.p.prot?D.filter(d=>okProt(L(d))).length:0,seqA:seq(d=>okAgua(L(d))),rec:Object.keys(rec).filter(k=>ant[k]&&rec[k]>ant[k]*1.001).length,peso:pes.length>1?L(pes[pes.length-1]).peso-L(pes[0]).peso:null}}
const rtTem=r=>r.treinos+r.km+r.passos+r.agua+r.prot>0;
/* blocos que aparecem na imagem, do mais forte para o mais simples (até 6) */
function rtBlocos(r,peso){const n=v=>Math.round(v).toLocaleString("pt-BR"),B=[];if(r.treinos)B.push([n(r.treinos),r.treinos==1?"dia de treino":"dias de treino"]);if(r.vol>=1e3)B.push([`${f1(r.vol/1e3,r.vol<1e5?1:0)} t`,"levantadas na musculação"]);if(r.km>=.1)B.push([`${f1(r.km,1)} km`,"de corrida, caminhada e bike"]);if(r.passos)B.push([r.passos>=1e6?`${f1(r.passos/1e6,2)} mi`:n(r.passos),`passos · ${n(r.passos/r.dp)} por dia`]);if(r.min>=60)B.push([`${n(r.min/60)} h`,"em movimento"]);if(r.rec)B.push([n(r.rec),r.rec==1?"recorde de carga":"recordes de carga"]);
if(peso&&r.peso!=null)B.unshift([`${r.peso>0?"+":r.peso<0?"−":""}${f1(Math.abs(r.peso),1)} kg`,"no peso"]);if(r.agua)B.push([`${r.agua} ${r.agua==1?"dia":"dias"}`,r.seqA>2?`com a água na meta · ${r.seqA} seguidos`:"com a água na meta"]);if(r.prot)B.push([`${r.prot} ${r.prot==1?"dia":"dias"}`,"com a proteína na meta"]);return B.slice(0,6)}
function rtFrase(r){const p=r.treinos/Math.max(1,r.dias);return p>=.5?"Mais da metade do mês em treino.":r.treinos>=8?"Constância de verdade.":r.rec?"Mais forte que no mês passado.":r.treinos+r.km+r.passos>0?"Cada dia contou.":"O hábito já começou."}
/* desenha no canvas. Fonte do sistema, cores do app; nada vem de fora. */
function rtDesenha(cv,r,o){const W=1080,H=1920,c=cv.getContext("2d"),F=(p,s)=>`${p} ${s}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`,cabe=(t,p,s,w)=>{c.font=F(p,s);while(c.measureText(t).width>w&&s>24){s-=2;c.font=F(p,s)}};cv.width=W;cv.height=H;
const g=c.createLinearGradient(0,0,W*.6,H);g.addColorStop(0,"#0f766e");g.addColorStop(1,"#0b3b38");c.fillStyle=g;c.fillRect(0,0,W,H);
/* pistas dos anéis do Início, grandes e apagadas, saindo do canto */
c.save();c.lineCap="round";[["#a8f04a",430],["#5cc8ff",350],["#ffd23f",270],["#ff6a2b",190]].forEach(([k,q],i)=>{c.globalAlpha=.9;c.strokeStyle=k;c.lineWidth=46;c.beginPath();c.arc(W-40,90,q,Math.PI*(.52+i*.03),Math.PI*(.98-i*.07));c.stroke()});c.restore();
c.textBaseline="alphabetic";c.fillStyle="rgba(255,255,255,.75)";c.font=F(600,40);const pnome=o.nome?pn():"";c.fillText(pnome?`O mês de ${pnome}`:"Meu mês",84,640);c.fillStyle="#fff";c.font=F(800,124);c.fillText(RTM[+r.m.slice(5)-1],78,760);c.fillStyle="rgba(255,255,255,.75)";c.font=F(600,40);c.fillText(r.m.slice(0,4),84,820);
const B=rtBlocos(r,o.peso),lin=Math.ceil(B.length/2),alt=Math.min(236,720/lin);B.forEach(([v,l],i)=>{const so=B.length%2&&i==B.length-1,x=84+(i%2)*468,y=1010+Math.floor(i/2)*alt,w=so?912:430;c.fillStyle="#fff";cabe(v,800,92,w);c.fillText(v,x,y);c.fillStyle="rgba(255,255,255,.82)";cabe(l,500,34,w);c.fillText(l,x+3,y+52)});
c.fillStyle="#ffd23f";cabe(rtFrase(r),700,46,912);c.fillText(rtFrase(r),84,1742);c.fillStyle="rgba(255,255,255,.7)";c.font=F(600,32);c.fillText("Vallen Fitness",84,1830);return B.length}
const rtMeses=()=>{const L=[];let m=td().slice(0,7);for(let i=0;i<12;i++){if(rtTem(rtDados(m)))L.push(m);m=rtAnterior(m)}return L};
function retroV(){const L=rtMeses(),pre=rtAnterior(td().slice(0,7));if(!L.length)return`<div class="c"><p class="m" style="margin:0">Registre treinos, água ou passos e a retrospectiva do mês aparece aqui.</p></div>`;const m=RTR.mes&&L.includes(RTR.mes)?RTR.mes:L.includes(pre)?pre:L[0],r=rtDados(m);RTR.mes=m;setTimeout(()=>{const cv=document.getElementById("rtcv");if(cv)rtDesenha(cv,rtDados(RTR.mes),RTR)},0);
return`<div class="c"><label for="rtmes">Mês</label><select id="rtmes">${L.map(x=>`<option value="${x}" ${x==m?"selected":""}>${rtNome(x)}${x==td().slice(0,7)?" (até hoje)":""}</option>`).join("")}</select><canvas id="rtcv" role="img" aria-label="Retrospectiva de ${rtNome(m)}: ${esc(rtBlocos(r,RTR.peso).map(b=>b.join(" ")).join("; "))}" style="width:100%;max-width:320px;display:block;margin:14px auto;border-radius:18px;aspect-ratio:9/16"></canvas>
<div class="lv"><span><b>Mostrar o meu nome</b><small>Só o primeiro nome</small></span><button class="sw ${RTR.nome?"on":""}" data-rtop="nome" aria-label="Mostrar o meu nome"><i></i></button></div>${r.peso!=null?`<div class="lv"><span><b>Mostrar a mudança de peso</b><small>Se desligar, o peso não aparece</small></span><button class="sw ${RTR.peso?"on":""}" data-rtop="peso" aria-label="Mostrar a mudança de peso"><i></i></button></div>`:""}<button class="p wide lg" data-rtenv="1" style="margin-top:12px">Compartilhar ou salvar</button></div><p class="m">A imagem é feita no seu aparelho e só sai dele se você compartilhar.</p>`}
/* nos 7 primeiros dias do mês, um convite no Início (some depois de aberto) */
function rtInicio(){const h=td(),m=rtAnterior(h.slice(0,7));if(+h.slice(8)>7||S.retro==m)return"";const r=rtDados(m);if(r.treinos<3&&r.agua<5&&r.dp<10)return"";return`<div class="c act tap" data-rtabre="${m}"><div class="ai o">${I("spark")}</div><div><small>Retrospectiva</small><b>Seu ${RTM[+m.slice(5)-1].toLowerCase()} em uma imagem</b></div>${I("chev")}</div>`}
const rtPng=cv=>new Promise((ok,e)=>cv.toBlob(b=>b?ok(b):e(new Error("sem imagem")),"image/png"));
document.addEventListener("change",e=>{if(e.target.id=="rtmes"){RTR.mes=e.target.value;draw(1)}});
document.addEventListener("click",async e=>{const t=e.target.closest("[data-rtop],[data-rtenv],[data-rtabre]");if(!t)return;const D=t.dataset;
if(D.rtop){RTR[D.rtop]=!RTR[D.rtop];draw(1);return}if(D.rtabre){S.retro=D.rtabre;sv();RTR.mes=D.rtabre;tab="mais";sub="retro";draw();return}
if(t.disabled)return;t.disabled=true;try{await baixar(`vallen-fitness-${RTR.mes}.png`,await rtPng(document.getElementById("rtcv")),"image/png")}catch(x){toast("Não consegui gerar a imagem.")}t.disabled=false});
