let collectionAbortController = null;
let activePlatform = "all";

function buildChips(){
  const chipbar = document.getElementById("chipbar");
  if(!chipbar) return;

  chipbar.innerHTML = "";
  ["all", ...uniquePlatforms()].forEach(platform => {
    const btn = document.createElement("button");
    btn.className = `chip${platform === activePlatform ? " active" : ""}`;
    btn.type = "button";
    btn.textContent = platform === "all" ? "All" : platform;
    btn.setAttribute("aria-pressed", platform === activePlatform);
    btn.addEventListener("click", () => {
      activePlatform = platform;
      buildChips();
      renderCollection();
    });
    chipbar.appendChild(btn);
  });
}

function sortedGames(list){
  const sortEl = document.getElementById("sort");
  const [key, dir] = (sortEl?.value || "title-asc").split("-");

  return list.slice().sort((a,b) => {
    let value = 0;
    if(key === "title") value = a.title.localeCompare(b.title);
    if(key === "year"){
      const aYear = Number.isInteger(a.year) ? a.year : (dir === "desc" ? -Infinity : Infinity);
      const bYear = Number.isInteger(b.year) ? b.year : (dir === "desc" ? -Infinity : Infinity);
      value = aYear - bYear || a.title.localeCompare(b.title);
    }
    if(key === "platform") value = a.platform.localeCompare(b.platform) || a.title.localeCompare(b.title);
    return dir === "desc" ? -value : value;
  });
}

function renderCollection(){
  const grid = document.getElementById("grid");
  const empty = document.getElementById("empty");
  const search = document.getElementById("search");
  const resultCount = document.getElementById("result-count");
  if(!grid) return;

  const query = (search?.value || "").trim().toLowerCase();
  const activeGames = getGames();
  const filtered = activeGames.filter(game => {
    const platformMatch = activePlatform === "all" || game.platform === activePlatform;
    const queryMatch = game.title.toLowerCase().includes(query);
    return platformMatch && queryMatch;
  });

  const list = sortedGames(filtered);
  grid.innerHTML = list.map(gameCard).join("");

  if(empty) empty.style.display = list.length ? "none" : "block";
  if(resultCount) resultCount.textContent = `${list.length} / ${activeGames.length} covers shown`;
}

function initCollection(){
  collectionAbortController?.abort();
  collectionAbortController = new AbortController();
  const { signal } = collectionAbortController;

  activePlatform = "all";
  buildChips();
  renderCollection();
  document.getElementById("search")?.addEventListener("input", renderCollection, { signal });
  document.getElementById("sort")?.addEventListener("change", renderCollection, { signal });
  document.addEventListener("primeArchive:datachange", renderCollection, { signal });
}

