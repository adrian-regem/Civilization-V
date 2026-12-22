const $=s=>document.querySelector(s);
const players=["Арсюша","Никитка"];
const state={civilizations:[],games:JSON.parse(localStorage.getItem("civ5-games")||"[]")};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function tab(name){document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x.dataset.tab===name));document.querySelectorAll(".panel").forEach(x=>x.classList.toggle("active",x.id==="panel-"+name));}
document.querySelectorAll(".tab").forEach(x=>x.addEventListener("click",()=>tab(x.dataset.tab)));
function locked(id){return state.games.some(g=>(g.winner==="Арсюша"&&g.arsCiv===id)||(g.winner==="Никитка"&&g.nikCiv===id));}
function renderCivs(){
 const q=$("#civ-search").value.trim().toLocaleLowerCase("ru"),f=$("#civ-filter").value;
 const list=state.civilizations.filter(c=>(!q||[c.nameRu,c.leaderRu].join(" ").toLocaleLowerCase("ru").includes(q))&&(f==="all"||(f==="locked"?locked(c.id):!locked(c.id))));
 $("#civilization-grid").innerHTML=list.map(c=>`<article class="civ-card"><div class="civ-card-top"><div class="civ-emblem" aria-hidden="true">${esc(c.nameRu.slice(0,1))}</div><div><h3>${esc(c.nameRu)}</h3><p>${esc(c.leaderRu)}</p></div></div><div class="civ-ability"><p>${esc(c.ability?.descriptionRu||"")}</p></div><div class="civ-uniques">${(c.uniques||[]).map(u=>`<button class="unique-chip" data-civ="${esc(c.id)}" data-unique="${esc(u.id)}">${esc(u.nameRu||"Уникальный элемент")}</button>`).join("")}</div><div class="civ-status ${locked(c.id)?"locked":"available"}">${locked(c.id)?"Заблокирована":"Доступна"}</div></article>`).join("");
 document.querySelectorAll(".unique-chip").forEach(b=>b.addEventListener("click",()=>{const civ=state.civilizations.find(x=>x.id===b.dataset.civ),u=civ.uniques.find(x=>x.id===b.dataset.unique);$("#unique-title").textContent=u.nameRu||"Уникальный элемент";$("#unique-description").textContent=u.descriptionRu||"";$("#unique-kind").textContent=u.kindRu||"";$("#unique-dialog").showModal();}));
}
function name(id){return state.civilizations.find(c=>c.id===id)?.nameRu||id}
function stats(){return players.map(p=>{const won=state.games.filter(g=>g.winner===p).length;return {p,total:state.games.length,wins:won,losses:state.games.filter(g=>g.winner!==p).length};});}
function renderHistory(){
 const s=stats();$("#history-summary").innerHTML=s.map(x=>`<div class="summary-card"><b>${x.p}</b><span>Побед: ${x.wins}</span><span>Поражений: ${x.losses}</span></div>`).join("")+`<div class="summary-card"><b>Всего партий</b><span>${state.games.length}</span></div>`;
 const rows=[...state.games].sort((a,b)=>b.date.localeCompare(a.date));
 $("#history-list").innerHTML=rows.map(g=>`<tr><td>${esc(g.date)}</td><td>${esc(name(g.arsCiv))}</td><td>${esc(name(g.nikCiv))}</td><td class="winner">${g.winner==="ИИ"?"Победа ИИ":"Победа "+esc(g.winner)}</td><td><button class="delete-game" data-id="${esc(g.id)}" aria-label="Удалить партию">×</button></td></tr>`).join("");
 $("#history-empty").hidden=rows.length>0;
 document.querySelectorAll(".delete-game").forEach(b=>b.addEventListener("click",()=>{state.games=state.games.filter(g=>g.id!==b.dataset.id);persist();render();}));
}
function persist(){localStorage.setItem("civ5-games",JSON.stringify(state.games));}
function render(){renderCivs();renderHistory();}
function fillSelects(){for(const id of ["#ars-civ","#nik-civ"]){$(id).innerHTML=state.civilizations.map(c=>`<option value="${esc(c.id)}">${esc(c.nameRu)}</option>`).join("");}}
$("#add-game").addEventListener("click",()=>{$("#game-form").reset();$("#game-form").elements.date.value=new Date().toISOString().slice(0,10);$("#game-dialog").showModal();});
$("#game-form").addEventListener("submit",e=>{e.preventDefault();const g=Object.fromEntries(new FormData(e.currentTarget));const error=$("#game-error");if(g.arsCiv===g.nikCiv){error.textContent="Выберите разные цивилизации для игроков.";return;}error.textContent="";g.id=crypto.randomUUID();state.games.push(g);persist();$("#game-dialog").close();render();});
$("#cancel-dialog").addEventListener("click",()=>$("#game-dialog").close());$("#close-dialog").addEventListener("click",()=>$("#game-dialog").close());$("#close-unique").addEventListener("click",()=>$("#unique-dialog").close());
$("#civ-search").addEventListener("input",renderCivs);$("#civ-filter").addEventListener("change",renderCivs);
async function init(){try{const r=await fetch("./data/civilizations.json");if(!r.ok)throw Error(r.status);const d=await r.json();state.civilizations=d.civilizations||[];fillSelects();render();}catch(e){$("#civilization-grid").innerHTML='<div class="empty-state">Не удалось загрузить справочник цивилизаций.</div>';console.error(e);}}
init();