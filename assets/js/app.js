const state = { games: [], civilizations: [] };
const $ = (selector) => document.querySelector(selector);
const playerNames = ["Арсюша", "Никитка"];

function setTab(name) {
  document.querySelectorAll(".tab").forEach((button) => button.classList.toggle("active", button.dataset.tab === name));
  document.querySelectorAll(".panel").forEach((panel) => panel.classList.toggle("active", panel.id === `panel-${name}`));
}

document.querySelectorAll(".tab").forEach((button) => button.addEventListener("click", () => setTab(button.dataset.tab)));
$("#add-game").addEventListener("click", () => {
  const dialog = $("#game-dialog");
  $("#game-form").reset();
  $("#game-form").elements.date.value = new Date().toISOString().slice(0, 10);
  dialog.showModal();
});

$("#game-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const game = Object.fromEntries(form.entries());
  game.id = crypto.randomUUID();
  state.games.push(game);
  $("#game-dialog").close();
  render();
});

["#history-player", "#history-result", "#history-search"].forEach((selector) => $(selector).addEventListener("input", renderHistory));
function renderHistory() {
  const player = $("#history-player").value;
  const result = $("#history-result").value;
  const query = $("#history-search").value.trim().toLocaleLowerCase("ru");
  const rows = state.games.filter((game) =>
    (player === "all" || game.player === player) &&
    (result === "all" || game.result === result) &&
    (!query || `${game.civilizationId} ${game.note} ${game.victoryType}`.toLocaleLowerCase("ru").includes(query))
  ).sort((a, b) => b.date.localeCompare(a.date));
  $("#history-list").innerHTML = rows.length ? rows.map((game) => `
    <article class="history-row">
      <div><strong>${escapeHtml(game.civilizationId)}</strong><small>${escapeHtml(game.date)} · ${escapeHtml(game.player)}${game.victoryType ? ` · ${escapeHtml(game.victoryType)}` : ""}</small>${game.note ? `<small>${escapeHtml(game.note)}</small>` : ""}</div>
      <span class="result-${game.result}">${game.result === "win" ? "Победа" : "Поражение"}</span>
    </article>`).join("") : '<div class="empty-state compact"><h3>Записей не найдено</h3><p>Измените фильтры или добавьте партию.</p></div>';
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[char]);
}
function playerStats(player) {
  const games = state.games.filter((game) => game.player === player);
  const wins = games.filter((game) => game.result === "win").length;
  const losses = games.length - wins;
  return { total: games.length, wins, losses, rate: games.length ? Math.round(wins / games.length * 100) : 0 };
}
function renderStats() {
  $("#stats-grid").innerHTML = playerNames.map((player) => {
    const stats = playerStats(player);
    return `<article class="stat-card"><h3>${player}</h3><div class="stat-numbers"><div><b>${stats.total}</b><small>Всего партий</small></div><div><b>${stats.wins}</b><small>Победы</small></div><div><b>${stats.losses}</b><small>Поражения</small></div><div><b>${stats.rate}%</b><small>Winrate</small></div></div></article>`;
  }).join("");
}
function render() {
  renderHistory();
  renderStats();
  playerNames.forEach((player, index) => {
    const count = state.games.filter((game) => game.player === player).length;
    document.querySelector(index ? "#nik-total" : "#ars-total").textContent = `${count} ${pluralGames(count)}`;
  });
}
function pluralGames(number) {
  const n = Math.abs(number) % 100;
  const last = n % 10;
  if (n > 10 && n < 20) return "партий";
  if (last > 1 && last < 5) return "партии";
  if (last === 1) return "партия";
  return "партий";
}

render();