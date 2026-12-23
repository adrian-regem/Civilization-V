const $=s=>document.querySelector(s);
const players=["Арсюша","Никитка"];
const state={civilizations:[],games:[]};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function tab(name){document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x.dataset.tab===name));document.querySelectorAll(".panel").forEach(x=>x.classList.toggle("active",x.id==="panel-"+name));}
document.querySelectorAll(".tab").forEach(x=>x.addEventListener("click",()=>tab(x.dataset.tab)));
function slug(s){return String(s||"").toLocaleLowerCase("ru").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zа-яё0-9]+/gi,"-").replace(/^-|-$/g,"");}
function locked(id){return state.games.some(g=>(g.winner==="Арсюша"&&g.arsCiv===id)||(g.winner==="Никитка"&&g.nikCiv===id));}
const secondUniqueIsUnit=new Set(["Америка","Англия","Германия","Греция","Япония","Османы","Рим","Монголия","Испания","Дания","Корея","Карфаген","Гунны","Швеция","Византия","Шошоны","Венеция"]);
function uniqueKind(c,index){return index===0||secondUniqueIsUnit.has(c.nameRu)?"unit":"building";}
function renderCivs(){
 const q=$("#civ-search").value.trim().toLocaleLowerCase("ru"),f=$("#civ-filter").value;
 const list=state.civilizations.filter(c=>(!q||[c.nameRu,c.leaderRu].join(" ").toLocaleLowerCase("ru").includes(q))&&(f==="all"||(f==="locked"?locked(c.id):!locked(c.id))));
 $("#civilization-grid").innerHTML=list.map(c=>'<article class="civ-card"><div class="civ-card-top"><img class="civ-emblem" src="./data/civ/'+encodeURIComponent(c.icon.trim())+'" alt="'+esc(c.nameRu)+'" loading="lazy" onerror="if(!this.dataset.fallback){this.dataset.fallback="1";this.src="./data/civ/'+encodeURIComponent(c.nameRu)+'.webp"}else{this.hidden=true}"><div><h3>'+esc(c.nameRu)+'</h3><p>'+esc(c.leaderRu)+'</p></div></div><div class="civ-ability"><p>'+esc(c.abilityText)+'</p></div><div class="civ-uniques">'+c.uniques.map((u,i)=>u.name?'<a class="unique-chip" data-kind="'+uniqueKind(c,i)+'" href="'+esc(u.url)+'" target="_blank" rel="noopener noreferrer">'+esc(u.name)+'</a>':"").join("")+'</div><div class="civ-status '+(locked(c.id)?"locked":"available")+'">'+(locked(c.id)?"Заблокирована":"Доступна")+'</div></article>').join("");
