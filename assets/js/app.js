const $=s=>document.querySelector(s);
const players=["Арсюша","Никитка"];
const state={civilizations:[],games:[]};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function tab(name){document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x.dataset.tab===name));document.querySelectorAll(".panel").forEach(x=>x.classList.toggle("active",x.id==="panel-"+name));}
document.querySelectorAll(".tab").forEach(x=>x.addEventListener("click",()=>tab(x.dataset.tab)));
function slug(s){return String(s||"").toLocaleLowerCase("ru").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zа-яё0-9]+/gi,"-").replace(/^-|-$/g,"");}
function locked(id){return state.games.some(g=>(g.winner==="Арсюша"&&g.arsCiv===id)||(g.winner==="Никитка"&&g.nikCiv===id));}
function normalizeName(s){return String(s??"").trim().toLocaleLowerCase("ru").normalize("NFKC").replace(/ё/g,"е");}
const secondUniqueIsUnit=new Set(["Америка","Англия","Германия","Греция","Япония","Османы","Рим","Монголия","Испания","Дания","Корея","Карфаген","Гунны","Швеция","Византия","Шошоны","Венеция"]);
function uniqueKind(c,index){return index===0||secondUniqueIsUnit.has(c.nameRu)?"unit":"building";}
const civImageAliases={"Китай":"Китай.webp","Майя":"Майа.webp","Сонгай":"Сонгай.webp","Османы":"Турия.webp"};
function renderCivs(){
 const q=$("#civ-search").value.trim().toLocaleLowerCase("ru"),f=$("#civ-filter").value;
 const list=state.civilizations.filter(c=>(!q||[c.nameRu,c.leaderRu].join(" ").toLocaleLowerCase("ru").includes(q))&&(f==="all"||(f==="locked"?locked(c.id):!locked(c.id))));
 $("#civilization-grid").innerHTML=list.map(c=>{
  const iconName=(c.icon||"").trim();
  const candidates=[iconName,iconName?iconName+".webp":"",civImageAliases[c.nameRu],c.nameRu+".webp"].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i);
  return '<article class="civ-card"><div class="civ-card-top"><img class="civ-emblem" src="./data/civ/'+encodeURIComponent(candidates[0])+'" data-candidates="'+esc(JSON.stringify(candidates))+'" data-index="0" alt="'+esc(c.nameRu)+'" loading="lazy" onerror="const a=JSON.parse(this.dataset.candidates);let i=Number(this.dataset.index)+1;if(i<a.length){this.dataset.index=i;this.src=\'./data/civ/\'+encodeURIComponent(a[i])}else{this.hidden=true}"><div><h3>'+esc(c.nameRu)+'</h3><p>'+esc(c.leaderRu)+'</p></div></div><div class="civ-ability"><p>'+esc(c.abilityText)+'</p></div><div class="civ-uniques">'+c.uniques.map((u,i)=>u.name?'<a class="unique-chip" data-kind="'+uniqueKind(c,i)+'" href="'+esc(u.url)+'" target="_blank" rel="noopener noreferrer">'+esc(u.name)+'</a>':"").join("")+'</div><div class="civ-status '+(locked(c.id)?"locked":"available")+'">'+(locked(c.id)?"Заблокирована":"Доступна")+'</div></article>';
 }).join("");
}
function name(id){return state.civilizations.find(c=>c.id===id)?.nameRu||id}
function stats(){return players.map(p=>({p,total:state.games.length,wins:state.games.filter(g=>g.winner===p).length,losses:state.games.filter(g=>g.winner==="ИИ"||(g.winner==="Арсюша"&&p==="Никитка")||(g.winner==="Никитка"&&p==="Арсюша")).length}));}
function totalWonCountries(){return new Set(state.games.filter(g=>g.winner==="Арсюша"||g.winner==="Никитка").map(g=>g.winner==="Арсюша"?g.arsCiv:g.nikCiv)).size;}
function renderHistory(){
 const s=stats();$("#history-summary").innerHTML=s.map(x=>`<div class="summary-card"><b>${x.p}</b><span>Побед: ${x.wins}</span><span>Поражений: ${x.losses}</span></div>`).join("")+`<div class="summary-card"><b>Общий счёт</b><span>Всего партий: ${state.games.length}</span><span>Побед: ${totalWonCountries()}/34</span></div>`;
 const rows=[...state.games].sort((a,b)=>(Number(b.gameNo)||0)-(Number(a.gameNo)||0));
 $("#history-list").innerHTML=rows.map(g=>`<tr><td>${esc(g.gameNo??"")}</td><td>${esc(name(g.arsCiv))}</td><td>${esc(name(g.nikCiv))}</td><td class="winner">${g.winner==="ИИ"?"Победа ИИ":g.winner?"Победа "+esc(g.winner):"—"}</td><td><button class="delete-game" data-id="${esc(g.id)}" aria-label="Удалить партию">×</button></td></tr>`).join("");
 $("#history-empty").hidden=rows.length>0;
 document.querySelectorAll(".delete-game").forEach(b=>b.addEventListener("click",()=>{state.games=state.games.filter(g=>g.id!==b.dataset.id);render();}));
}
function persist(){}
function render(){renderCivs();renderHistory();}
function fillSelects(){for(const id of ["#ars-civ","#nik-civ"]){$(id).innerHTML=state.civilizations.map(c=>`<option value="${esc(c.id)}">${esc(c.nameRu)}</option>`).join("");}}
$("#add-game").addEventListener("click",()=>{$("#game-form").reset();$("#game-form").elements.date.value=new Date().toISOString().slice(0,7);$("#game-form").elements.dateMode.value="month";$("#date-month-label").hidden=false;$("#game-dialog").showModal();});
$("#game-form").addEventListener("submit",e=>{e.preventDefault();const g=Object.fromEntries(new FormData(e.currentTarget));const error=$("#game-error");if(g.dateMode==="unknown")g.date="";delete g.dateMode;if(g.arsCiv===g.nikCiv){error.textContent="Выберите разные цивилизации для игроков.";return;}if(locked(g.arsCiv)||locked(g.nikCiv)){error.textContent="Одна из выбранных цивилизаций уже заблокирована после победы.";return;}error.textContent="";g.id=crypto.randomUUID();g.gameNo=Math.max(0,...state.games.map(x=>Number(x.gameNo)||0))+1;state.games.push(g);$("#game-dialog").close();render();});
$("#game-form").elements.dateMode.addEventListener("change",e=>{$("#date-month-label").hidden=e.target.value==="unknown";});$("#cancel-dialog").addEventListener("click",()=>$("#game-dialog").close());$("#close-dialog").addEventListener("click",()=>$("#game-dialog").close());
$("#civ-search").addEventListener("input",renderCivs);$("#civ-filter").addEventListener("change",renderCivs);
async function readWorkbook(path){
 const response=await fetch(path);
 if(!response.ok)throw new Error("Не удалось загрузить "+path+" ("+response.status+").");
 const wb=XLSX.read(await response.arrayBuffer(),{type:"array"});
 return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:""});
}
async function init(){
 try{
  if(!window.XLSX)throw new Error("Не загрузилась библиотека XLSX.");
  const rows=await readWorkbook("./data/civilizations.xlsx");
  const headerIndex=rows.findIndex(r=>String(r[0]??"").trim().toLocaleLowerCase("ru")==="цивилизация");
  if(headerIndex<0)throw new Error("Не найдена строка заголовков таблицы цивилизаций.");
  const headers=rows[headerIndex].map(v=>String(v??"").trim().toLocaleLowerCase("ru"));
  const col=name=>{const i=headers.indexOf(name);if(i<0)throw new Error("Нет столбца "+name);return i;};
  const ix={name:col("цивилизация"),icon:col("иконка"),leader:col("лидер"),ability:col("особенность"),u1:col("уник 1"),url1:col("ссылка 1"),u2:col("уник 2"),url2:col("ссылка 2")};
  const val=(r,i)=>String(r[i]??"").trim();
  state.civilizations=rows.slice(headerIndex+1).filter(r=>val(r,ix.name)).map(r=>{const nameRu=val(r,ix.name);return{id:slug(nameRu),nameRu,icon:val(r,ix.icon)||nameRu+".webp",leaderRu:val(r,ix.leader),abilityText:val(r,ix.ability),uniques:[{name:val(r,ix.u1),url:val(r,ix.url1)},{name:val(r,ix.u2),url:val(r,ix.url2)}].filter(u=>u.name)};});
  const civByName=new Map(state.civilizations.map(c=>[normalizeName(c.nameRu),c.id]));
  const partyRows=await readWorkbook("./data/parties.xlsx");
  const partyHeader=partyRows.findIndex(r=>String(r[0]??"").trim().toLocaleLowerCase("ru")==="игра");
  if(partyHeader<0)throw new Error("Не найдена строка заголовков data/parties.xlsx.");
  const ph=partyRows[partyHeader].map(v=>String(v??"").trim().toLocaleLowerCase("ru"));
  const pc=name=>{const i=ph.indexOf(name);if(i<0)throw new Error("В parties.xlsx отсутствует столбец "+name);return i;};
  const pi={game:pc("игра"),ars:pc("цивилизация арсюши"),nik:pc("цивилизация никитки"),result:pc("итог")};
  const cell=(r,i)=>String(r[i]??"").trim();
  state.games=partyRows.slice(partyHeader+1).filter(r=>cell(r,pi.game)!=="").map(r=>{
   const result=normalizeName(cell(r,pi.result));
   const winner=result==="победа арсюшки"||result==="победа арсюши"?"Арсюша":result==="победа никитки"?"Никитка":result==="победа ии"?"ИИ":null;
   const arsName=cell(r,pi.ars),nikName=cell(r,pi.nik);
   return{id:"imported-"+cell(r,pi.game),gameNo:Number(r[pi.game])||cell(r,pi.game),arsCiv:civByName.get(normalizeName(arsName))||slug(arsName),nikCiv:civByName.get(normalizeName(nikName))||slug(nikName),winner,note:""};
  });
  fillSelects();render();
 }catch(e){$("#civilization-grid").innerHTML='<div class="empty-state">Не удалось загрузить данные: '+esc(e.message)+'</div>';console.error(e);}
}
init();
document.addEventListener("click",e=>{if(!e.target.closest(".unique-detail")&&!e.target.closest(".unique-chip"))document.querySelector(".unique-detail")?.remove();});document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelector(".unique-detail")?.remove();});window.addEventListener("scroll",()=>document.querySelector(".unique-detail")?.remove(),{passive:true});window.addEventListener("resize",()=>document.querySelector(".unique-detail")?.remove());
