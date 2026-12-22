const state = { games: [], civilizations: [] };
const $ = (selector) => document.querySelector(selector);
const playerNames = ["Арсюша", "Никитка"];

function setTab(name) {
  document.querySelectorAll(".tab").forEach((button) => button.classList.toggle("active", button.dataset.tab === name));
  document.querySelectorAll(".panel").forEach((panel) => panel.classList.toggle("active", panel.id === `panel-${name}`));
}
document.querySelectorAll(".tab").forEach((button) => button.addEventListener("click", () => setTab(button.dataset.tab)));

async function loadCivilizations() {
  try {
    const response = await fetch("./data/civilizations.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    state.civilizations = data.civilizations || [];
    $("#civ-count").textContent = `${state.civilizations.length} / 43`;
    renderCivilizations();
    const select = $("#game-civilization");
    select.innerHTML = '<option value="">Выберите цивилизацию</option>' + state.civilizations.map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.nameRu)}</option>`).join("");
  } catch (error) {
    $("#civilization-grid").innerHTML = '<div class="empty-state"><h3>Не удалось загрузить справочник</h3><p>Проверьте подключение и доступность data/civilizations.json.</p></div>';
    console.error("Civilization data loading failed:", error);
  }
}
function isLocked(player, civilizationId) {
  return state.games.some(g => g.player === player && g.civilizationId === civilizationId && g.result === "win");
}
function renderCivilizations() {
  const query = $("#civ-search").value.trim().toLocaleLowerCase("ru");
  const player = $("#civ-player").value;
  const filter = $("#civ-filter").value;
  const list = state.civilizations.filter(c => {
    const haystack = [c.nameRu,c.nameEn,c.leaderRu,c.ability?.nameEn,...(c.uniques||[]).map(x=>x.nameEn)].join(" ").toLocaleLowerCase("ru");
    const locked = player !== "all" && isLocked(player,c.id);
    return (!query || haystack.includes(query)) && (filter === "all" || (filter === "locked" ? locked : !locked));
  });
  $("#civilization-grid").innerHTML = list.length ? list.map(c => {
    const lockedA = isLocked("Арсюша",c.id), lockedN = isLocked("Никитка",c.id);
    return `<article class="civ-card">
      <div class="civ-card-top"><span class="civ-monogram">${escapeHtml(c.nameRu.slice(0,1))}</span><div><h3>${escapeHtml(c.nameRu)}</h3><p>${escapeHtml(c.leaderRu)}</p></div></div>
      <div class="civ-ability"><small>УНИКАЛЬНАЯ СПОСОБНОСТЬ · ${escapeHtml(c.ability?.nameEn||"")}</small><p>${escapeHtml(c.ability?.descriptionRu||"")}</p></div>
      <div class="civ-uniques">${(c.uniques||[]).map(u=>`<button class="unique-chip" data-civ="${escapeHtml(c.id)}" data-unique="${escapeHtml(u.id)}">${escapeHtml(u.nameEn)}</button>`).join("")}</div>
      <div class="civ-status"><span class="${lockedA?"locked":"available"}">Арсюша: ${lockedA?"заблокирована":"доступна"}</span><span class="${lockedN?"locked":"available"}">Никитка: ${lockedN?"заблокирована":"доступна"}</span></div>
      <small class="verification-note">Названия уникальных элементов требуют сверки с русской локализацией</small>
    </article>`;
  }).join("") : '<div class="empty-state compact"><h3>Ничего не найдено</h3><p>Измените поисковый запрос или фильтры.</p></div>';
  document.querySelectorAll(".unique-chip").forEach(button => button.addEventListener("click", () => {
    const civ = state.civilizations.find(x=>x.id===button.dataset.civ);
    const item = civ?.uniques.find(x=>x.id===button.dataset.unique);
    if (item) alert(`${item.nameEn}\\n\\n${item.descriptionRu}\\n\\nЦивилизация: ${civ.nameRu}`);
  }));
}
["#civ-search","#civ-player","#civ-filter"].forEach(s=>$(s).addEventListener("input",renderCivilizations));

$("#add-game").addEventListener("click", () => {
  const dialog = $("#game-dialog");
  $("#game-form").reset();
  $("#game-form").elements.date.value = new Date().toISOString().slice(0, 10);
  dialog.showModal();
});
$("#game-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const game = Object.fromEntries(new FormData(event.currentTarget).entries());
  if (!game.civilizationId) return;
  game.id = crypto.randomUUID();
  state.games.push(game);
  $("#game-dialog").close();
  render();
});
["#history-player", "#history-result", "#history-search"].forEach(s => $(s).addEventListener("input", renderHistory));

function renderHistory() {
  const player = $("#history-player").value, result = $("#history-result").value;
  const query = $("#history-search").value.trim().toLocaleLowerCase("ru");
  const rows = state.games.filter(g => (player==="all"||g.player===player)&&(result==="all"||g.result===result)&&(!query||`${civilizationName(g.civilizationId)} ${g.note} ${g.victoryType}`.toLocaleLowerCase("ru").includes(query))).sort((a,b)=>b.date.localeCompare(a.date));
  $("#history-list").innerHTML = rows.length ? rows.map(g=>`<article class="history-row"><div><strong>${escapeHtml(civilizationName(g.civilizationId))}</strong><small>${escapeHtml(g.date)} · ${escapeHtml(g.player)}${g.victoryType?` · ${escapeHtml(g.victoryType)}`:""}</small>${g.note?`<small>${escapeHtml(g.note)}</small>`:""}</div><span class="result-${g.result}">${g.result==="win"?"Победа":"Поражение"}</span></article>`).join("") : '<div class="empty-state compact"><h3>Партий пока нет</h3><p>Добавьте первую запись, чтобы начать вести статистику.</p></div>';
}
function civilizationName(id){return state.civilizations.find(c=>c.id===id)?.nameRu||id}
function escapeHtml(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function playerStats(player){const games=state.games.filter(g=>g.player===player),wins=games.filter(g=>g.result==="win").length;return{total:games.length,wins,losses:games.length-wins,rate:games.length?Math.round(wins/games.length*100):0}}
function renderStats(){
  $("#stats-grid").innerHTML=playerNames.map(player=>{const s=playerStats(player);const byCiv=state.civilizations.map(c=>({name:c.nameRu,games:state.games.filter(g=>g.player===player&&g.civilizationId===c.id),wins:state.games.filter(g=>g.player===player&&g.civilizationId===c.id&&g.result==="win").length})).filter(x=>x.games.length).sort((a,b)=>b.games.length-a.games.length);
  return `<article class="stat-card"><h3>${player}</h3><div class="stat-numbers"><div><b>${s.total}</b><small>Всего партий</small></div><div><b>${s.wins}</b><small>Победы</small></div><div><b>${s.losses}</b><small>Поражения</small></div><div><b>${s.rate}%</b><small>Winrate</small></div></div><div class="civ-stat-list">${byCiv.length?byCiv.map(x=>`<p><span>${escapeHtml(x.name)}</span><b>${x.wins} / ${x.games.length}</b></p>`).join(""):'<small>Пока нет сыгранных партий.</small>'}</div></article>`}).join("");
}
function render(){
  renderHistory();renderStats();renderCivilizations();
  playerNames.forEach((p,i)=>{const n=state.games.filter(g=>g.player===p).length;document.querySelector(i?"#nik-total":"#ars-total").textContent=`${n} ${pluralGames(n)}`});
}
function pluralGames(n){const x=Math.abs(n)%100,l=x%10;if(x>10&&x<20)return"партий";if(l>1&&l<5)return"партии";if(l===1)return"партия";return"партий"}
loadCivilizations().then(render);
