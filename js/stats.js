function countBy(key){
  return getGames().reduce((counts, game) => {
    const value = key === "year" ? displayYear(game.year) : game[key];
    counts[value] = (counts[value] || 0) + 1;
    return counts;
  }, {});
}

function renderBars(targetId, counts){
  const target = document.getElementById(targetId);
  if(!target) return;

  const entries = Object.entries(counts).sort((a,b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));
  if(!entries.length){
    target.innerHTML = `<div class="empty">no archive data available</div>`;
    return;
  }

  const max = Math.max(...entries.map(([,count]) => count));

  target.innerHTML = entries.map(([label,count]) => `
    <div class="bar-row">
      <span>${escapeHtml(label)}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${(count / max) * 100}%"></div></div>
      <b>${escapeHtml(count)}</b>
    </div>
  `).join("");
}

function renderTimeline(){
  const target = document.getElementById("timeline");
  if(!target) return;

  target.innerHTML = getGames()
    .slice()
    .sort((a,b) => {
      const aYear = Number.isInteger(a.year) ? a.year : Infinity;
      const bYear = Number.isInteger(b.year) ? b.year : Infinity;
      return aYear - bYear || a.title.localeCompare(b.title);
    })
    .map(game => `
      <div class="timeline-item">
        <div class="timeline-year">${escapeHtml(displayYear(game.year))}</div>
        <div class="timeline-title">${escapeHtml(game.title)}</div>
        <div class="timeline-platform">${escapeHtml(game.platform)}</div>
      </div>
    `)
    .join("");
}

function initStats() {
  updateArchiveUi();
  renderBars("platform-bars", countBy("platform"));
  renderBars("year-bars", countBy("year"));
  renderTimeline();
}


document.addEventListener("primeArchive:datachange", () => {
  if(document.getElementById("timeline")) initStats();
});
