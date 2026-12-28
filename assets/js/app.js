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
const civImageAliases={"Китай":"Китай.webp","Майя":"Майа.webp","Сонгай":"Сонгай.webp","Османы":"Турция.webp"};
function formatAbility(value){const lines=String(value??"").replace(/\r\n?/g,"\n").split("\n");return lines.length?`<strong>${esc(lines[0])}</strong>${lines.length>1?"<br>"+lines.slice(1).map(esc).join("<br>"):""}`:"";}
function imageTag(file,className,alt){
 const filename=String(file||"").trim();
 return filename?'<img class="'+className+'" src="./data/civ/'+encodeURIComponent(filename.endsWith(".webp")?filename:filename+".webp")+'" alt="'+esc(alt||"")+'" loading="lazy" onerror="this.hidden=true">':"";
}
function civImage(c){
 const candidates=[c.icon,civImageAliases[c.nameRu],c.nameRu+".webp"].filter(Boolean).map(x=>String(x).trim()).filter((x,i,a)=>a.indexOf(x)===i);
 if(!candidates.length)return "";
 return '<img class="civ-emblem" src="./data/civ/'+encodeURIComponent(candidates[0].endsWith(".webp")?candidates[0]:candidates[0]+".webp")+'" data-candidates="'+esc(JSON.stringify(candidates))+'" data-index="0" alt="'+esc(c.nameRu)+'" loading="lazy" onerror="const a=JSON.parse(this.dataset.candidates);const i=Number(this.dataset.index)+1;if(i<a.length){this.dataset.index=i;this.src=\'./data/civ/\'+encodeURIComponent(a[i].endsWith(\'.webp\')?a[i]:a[i]+\'.webp\')}else{this.hidden=true}">';
}
function civImageById(id){const civ=state.civilizations.find(x=>x.id===id);return civ?civImage(civ):"";}
function renderCivs(){
 const q=$("#civ-search").value.trim().toLocaleLowerCase("ru"),f=$("#civ-filter").value;
 const list=state.civilizations.filter(c=>(!q||[c.nameRu,c.leaderRu].join(" ").toLocaleLowerCase("ru").includes(q))&&(f==="all"||(f==="locked"?locked(c.id):!locked(c.id))));
 const counter=$("#civ-count");if(counter)counter.textContent=list.length+"/"+state.civilizations.length;
 (document.getElementById("civilization-grid")||(()=>{throw new Error("В index.html отсутствует элемент #civilization-grid");})()).innerHTML=list.map(c=>{
  return '<article class="civ-card"><div class="civ-card-top">'+'<div class="civ-portraits">'+civImage(c)+imageTag(c.leaderRu,"leader-portrait",c.leaderRu)+'</div><div><h3>'+esc(c.nameRu)+'</h3><p>'+esc(c.leaderRu)+'</p></div></div><div class="civ-ability"><p>'+formatAbility(c.abilityText)+'</p></div><div class="civ-uniques">'+c.uniques.map((u,i)=>u.name?'<a class="unique-chip" data-kind="'+uniqueKind(c,i)+'" href="'+esc(u.url)+'" target="_blank" rel="noopener noreferrer">'+imageTag(u.name,"unique-icon",u.name)+'<span>'+esc(u.name)+'</span></a>':"").join("")+'</div><div class="civ-status '+(locked(c.id)?"locked":"available")+'"><span>'+(locked(c.id)?"Недоступна":"Доступна")+'</span><span class="civ-played">Сыграно игр: '+playedCount(c.id)+'</span></div></article>';
 }).join("");
}
function playedCount(id){return state.games.filter(g=>g.arsCiv===id||g.nikCiv===id).length;}
function name(id){return state.civilizations.find(c=>c.id===id)?.nameRu||id}
function stats(){return players.map(p=>({p,total:state.games.length,wins:state.games.filter(g=>g.winner===p).length,losses:state.games.filter(g=>g.winner==="ИИ"||(g.winner==="Арсюша"&&p==="Никитка")||(g.winner==="Никитка"&&p==="Арсюша")).length}));}
function totalWonCountries(){return new Set(state.games.filter(g=>g.winner==="Арсюша"||g.winner==="Никитка").map(g=>g.winner==="Арсюша"?g.arsCiv:g.nikCiv)).size;}
function renderHistory(){
 const s=stats();(document.getElementById("history-summary")||(()=>{throw new Error("В index.html отсутствует элемент #history-summary");})()).innerHTML=s.map(x=>`<div class="summary-card"><b>${x.p}</b><span>Побед: ${x.wins}</span><span>Поражений: ${x.losses}</span></div>`).join("")+`<div class="summary-card"><b>Общий счёт</b><span>Всего игр: ${state.games.length}</span><span>Побед: ${totalWonCountries()}/34</span></div>`;
 const rows=[...state.games].sort((a,b)=>(Number(b.gameNo)||0)-(Number(a.gameNo)||0));
 (document.getElementById("history-list")||(()=>{throw new Error("В index.html отсутствует элемент #history-list");})()).innerHTML=rows.map(g=>`<tr><td>${esc(g.gameNo??"")}</td><td class="history-date">${g.startDate?esc(g.startDate):'<span class="winner-empty">—</span>'}</td><td class="history-date">${g.endDate?esc(g.endDate):'<span class="winner-empty">—</span>'}</td><td class="history-civ">${civImageById(g.arsCiv)} <span>${esc(name(g.arsCiv))}</span></td><td class="history-civ">${civImageById(g.nikCiv)} <span>${esc(name(g.nikCiv))}</span></td><td class="winner">${g.winner==="ИИ"?'<span class="winner-ai">'+esc(g.winnerText)+'</span>':g.winner?esc(g.winnerText):'<span class="winner-empty">—</span>'}</td><td>${g.victoryText?esc(g.victoryText):'<span class="winner-empty">—</span>'}</td><td>${g.turnYearText?esc(g.turnYearText):'<span class="winner-empty">—</span>'}</td></tr>`).join("");
}
function render(){renderCivs();renderHistory();}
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
  const normalizeHeader=value=>String(value??"").normalize("NFKC").replace(/[\\s\\u00a0\\u200b\\ufeff]+/g,"").toLocaleLowerCase("ru");
  const ph=partyRows[partyHeader].map(normalizeHeader);
  const pc=name=>{const i=ph.indexOf(normalizeHeader(name));if(i<0)throw new Error("В parties.xlsx отсутствует столбец "+name+". Найдены заголовки: "+ph.join(", "));return i;};
  const pi={game:pc("игра"),start:pc("начало"),end:pc("конец"),ars:pc("цивилизация арсюши"),nik:pc("цивилизация никитки"),result:pc("победитель"),victory:pc("победа"),turnYear:pc("ход, год")};
  const cell=(r,i)=>String(r[i]??"").trim();
  const dateCell=(r,i)=>{const value=r[i];if(value===""||value===null||value===undefined)return "";if(value instanceof Date&&!Number.isNaN(value.getTime()))return value.toLocaleDateString("ru-RU");if(typeof value==="number"){const d=XLSX.SSF.parse_date_code(value);if(d)return String(d.d).padStart(2,"0")+"."+String(d.m).padStart(2,"0")+"."+d.y;}return String(value).trim();};
  state.games=partyRows.slice(partyHeader+1).filter(r=>cell(r,pi.game)!=="").map(r=>{
   const result=normalizeName(cell(r,pi.result));
   const winner=result.startsWith("ар")?"Арсюша":result.startsWith("ник")?"Никитка":result.startsWith("ии")||result==="компьютер"?"ИИ":null;
   const arsName=cell(r,pi.ars),nikName=cell(r,pi.nik);
   return{id:"imported-"+cell(r,pi.game),gameNo:Number(r[pi.game])||cell(r,pi.game),startDate:dateCell(r,pi.start),endDate:dateCell(r,pi.end),arsCiv:civByName.get(normalizeName(arsName))||slug(arsName),nikCiv:civByName.get(normalizeName(nikName))||slug(nikName),winner,winnerText:cell(r,pi.result),victoryText:cell(r,pi.victory),turnYearText:cell(r,pi.turnYear),note:""};
  });
  render();
 }catch(e){const grid=$("#civilization-grid");if(grid)grid.innerHTML='<div class="empty-state">Не удалось загрузить данные: '+esc(e.message)+'</div>';console.error("Ошибка загрузки Civilization V:",e);}
}
init();
document.addEventListener("click",e=>{if(!e.target.closest(".unique-detail")&&!e.target.closest(".unique-chip"))document.querySelector(".unique-detail")?.remove();});document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelector(".unique-detail")?.remove();});window.addEventListener("scroll",()=>document.querySelector(".unique-detail")?.remove(),{passive:true});window.addEventListener("resize",()=>document.querySelector(".unique-detail")?.remove());
