/* Vallen Fitness · página pública do professor (item 29 da 4ª rodada).
   Professor (Mais → Profissional → Meus alunos, mesmo plano de Meus alunos): cartão "Sua página" com o link
   https://fitness.vallentecnologia.com.br/professor.html?p=<endereço>, e a folha para montar: endereço, nome,
   especialidade, cidade, CREF, Instagram, texto curto, foto (reduzida no aparelho) e "Página no ar".
   O botão "Quero ser aluno" da página usa o convite fixo (js/convite-prof.js). Página: www/professor.html.
   Banco: docs/sql/2026-12-18-pagina-do-professor.sql. Sem ele, o cartão fica escondido.
   Arquivos carregados em ordem pelo index.html (scripts comuns, escopo global compartilhado).
   Criado e desenvolvido por VALLEN TECNOLOGIA */

let PG={d:null,erro:"",f:null};
const pgLink=s=>CV_SITE+"professor.html?p="+encodeURIComponent(s);
/* sugestão de endereço a partir do nome: "Ana Souza" -> "ana-souza" */
const pgSlug=n=>String(n||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,40).replace(/-+$/,"");
async function pgCarregar(){try{PG.d=await sbFn("meucorpo_pagina_minha")||false;PG.erro=""}catch(e){PG.erro=e.message}pfPinta()}
function pgCartao(){if(PG.d===null&&!PG.erro)setTimeout(pgCarregar,0);if(/não está no ar/.test(PG.erro))return"";if(PG.erro)return`<div class="c"><h2>Sua página</h2><p class="w" style="margin:0">${esc(PG.erro)}</p></div>`;if(PG.d===null)return"";const d=PG.d;
if(!d)return`<div class="c"><h2>Sua página</h2><p class="m" style="margin-top:0">Um link seu para divulgar no Instagram e no WhatsApp: foto, especialidade e o botão "Quero ser aluno". Quem toca entra direto na sua lista.</p><button class="p wide" data-pg="ed">Montar minha página</button></div>`;
return`<div class="c"><div class="r sp"><h2 style="margin:0">Sua página</h2><span class="pill" style="background:${d.publicada?"var(--ok)":"var(--mu)"}">${d.publicada?"no ar":"fora do ar"}</span></div><p class="m" style="overflow-wrap:anywhere">${esc(pgLink(d.slug))}</p>${d.publicada?`<small>${+d.usos||0} ${+d.usos==1?"aluno entrou":"alunos entraram"} pela página</small>`:""}
<div class="r" style="margin-top:10px">${d.publicada?`<button class="p" data-pg="env">Divulgar</button><button data-pg="ver">Ver</button>`:""}<button data-pg="ed">Editar</button></div></div>`}
function pgForm(){const d=PG.d||{},nome=d.nome||S.prof&&S.prof.nome||S.p.nome||"";PG.f={slug:d.slug||pgSlug(nome),nome,especialidade:d.especialidade||"",cidade:d.cidade||"",cref:d.cref||"",instagram:d.instagram||"",sobre:d.sobre||"",foto:d.foto||"",publicada:PG.d?!!d.publicada:true};openSheet("pgf")}
SHX.pgf=()=>{const f=PG.f;if(!f)return"";const C=(k,l,max,ph,tipo)=>`<label for="pg_${k}" style="margin-top:10px">${l}</label><input id="pg_${k}" data-pgv="${k}" maxlength="${max}" ${tipo||""} placeholder="${ph||""}" value="${esc(f[k])}">`;
return`<h2 style="padding-right:44px">Sua página</h2><div style="display:flex;align-items:center;gap:14px">${f.foto?`<img src="${esc(f.foto)}" alt="Sua foto" style="width:72px;height:72px;border-radius:50%;object-fit:cover">`:`<span class="mic" style="width:72px;height:72px;font-size:28px">${esc((f.nome||"?")[0].toUpperCase())}</span>`}<div><label for="pg_foto" class="sm" style="display:inline-block;cursor:pointer;border:1px solid var(--ln);border-radius:10px;padding:8px 12px;margin:0">${f.foto?"Trocar foto":"Pôr foto"}</label><input id="pg_foto" type="file" accept="image/*" style="position:absolute;width:1px;height:1px;opacity:0">${f.foto?` <button class="sm ghost" data-pg="semfoto">Tirar</button>`:""}</div></div>
${C("nome","Nome",60,"Ex.: Ana Souza")}${C("especialidade","Especialidade (opcional)",80,"Ex.: Emagrecimento e treino para iniciantes")}${C("cidade","Cidade (opcional)",60,"Ex.: Salvador, BA")}<div class="r"><div>${C("cref","CREF (opcional)",30,"Ex.: 012345-G/BA")}</div><div>${C("instagram","Instagram (opcional)",31,"Ex.: anapersonal")}</div></div>
<label for="pg_sobre" style="margin-top:10px">Sobre você (opcional)</label><textarea id="pg_sobre" data-pgv="sobre" rows="4" maxlength="600" placeholder="Como você trabalha, onde atende, presencial ou online">${esc(f.sobre)}</textarea>
${C("slug","Endereço da página",40,"Ex.: ana-souza",'autocapitalize="none" autocomplete="off"')}<small style="overflow-wrap:anywhere">${esc(pgLink(f.slug||"seu-nome"))}</small>
<div class="lv"><span><b>Página no ar</b><small>Desligada, o link e o botão "Quero ser aluno" param de funcionar</small></span><button class="sw ${f.publicada?"on":""}" data-pg="pub" aria-label="Página no ar" aria-pressed="${f.publicada}"><i></i></button></div>
<p class="m">Tudo o que você escrever aqui fica público. Não ponha telefone nem endereço de casa.</p><button class="p wide lg" data-pg="salva">Salvar</button>${PG.d?`<button class="wide ghost" data-pg="apaga" style="margin-top:8px">Apagar a página</button>`:""}`};
function pgDivulgar(){const d=PG.d;if(!d)return;enviarTexto(`Quer treinar comigo? Veja a minha página e toque em "Quero ser aluno": ${pgLink(d.slug)}`,pgLink(d.slug))}
document.addEventListener("input",e=>{const t=e.target;if(t.dataset.pgv&&PG.f){PG.f[t.dataset.pgv]=t.value;if(t.dataset.pgv=="slug"){const s=t.nextElementSibling;if(s&&s.tagName=="SMALL")s.textContent=pgLink(t.value.trim().toLowerCase()||"seu-nome")}}});
document.addEventListener("change",async e=>{const t=e.target;if(t.id!="pg_foto"||!t.files||!t.files[0]||!PG.f)return;try{let q=.82,x=await shrink(t.files[0],400,q);while(x.length>150000&&q>.4){q-=.12;x=await shrink(t.files[0],400,q)}if(x.length>150000){toast("A foto ficou grande demais. Escolha outra.");return}PG.f.foto=x;renderSheet()}catch(er){toast("Não consegui usar esta foto.")}});
document.addEventListener("click",e=>{const t=e.target.closest("[data-pg]");if(!t)return;const a=t.dataset.pg;
if(a=="ed"){pgForm();return}if(a=="env"){pgDivulgar();return}if(a=="ver"){if(PG.d)window.open(pgLink(PG.d.slug),"_blank","noopener");return}
if(a=="pub"&&PG.f){PG.f.publicada=!PG.f.publicada;renderSheet();return}if(a=="semfoto"&&PG.f){PG.f.foto="";renderSheet();return}
if(a=="salva"&&PG.f){const f=PG.f,s=f.slug.trim().toLowerCase();if(!f.nome.trim()){toast("Escreva o seu nome.");return}if(!/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(s)||/--/.test(s)){toast("O endereço tem de 3 a 40 letras minúsculas, números ou hífen (sem acento e sem espaço).");return}
pfFaz(t,async()=>{const r=await sbFn("meucorpo_pagina_salvar",{p:{...f,slug:s}});PG.d=r;PG.f=null;closeSheet();draw(1);toast(r.publicada?"✅ Página no ar":"Página salva (fora do ar)")});return}
if(a=="apaga"){ask("Apagar a sua página? O link e o botão \"Quero ser aluno\" param de funcionar. Os alunos que já entraram continuam.","Apagar página",async()=>{try{await sbFn("meucorpo_pagina_apagar");PG.d=false;PG.f=null;draw(1);toast("Página apagada")}catch(x){toast(x.message)}});return}});
