const DATA_VERSION = "covers-240-current-default-v3";
const DATA_VERSION_KEY = "primeArchiveDataVersion";
const GAMES_STORAGE_KEY = "primeArchiveGames";
const DEFAULT_GAMES_HASH_KEY = "primeArchiveDefaultGamesHash";
const SCAN_SWEEP_DURATION = 9000;

function hashString(value){
  let hash = 0;
  for(let index = 0; index < value.length; index++){
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return String(hash);
}

function getDefaultGamesHash(){
  try{
    return hashString(JSON.stringify(typeof games === "undefined" ? [] : games));
  }catch(error){
    return "";
  }
}

function closeMobileMenu(){
  const toggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("primary-navigation") || document.querySelector(".nav");
  if(!toggle || !nav) return;

  nav.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Open navigation");
}

function initMobileMenu(){
  const toggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("primary-navigation") || document.querySelector(".nav");
  if(!toggle || !nav || toggle.dataset.bound === "true") return;

  toggle.dataset.bound = "true";
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Open navigation");

  toggle.addEventListener("click", event => {
    event.stopPropagation();
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });

  nav.addEventListener("click", event => {
    if(event.target.closest("a")) closeMobileMenu();
  });

  document.addEventListener("click", event => {
    if(!nav.classList.contains("open")) return;
    if(!nav.contains(event.target) && !toggle.contains(event.target)) closeMobileMenu();
  });

  document.addEventListener("keydown", event => {
    if(event.key === "Escape") closeMobileMenu();
  });
}

function syncScanSweep(){
  const delay = -(Date.now() % SCAN_SWEEP_DURATION);
  document.documentElement.style.setProperty("--scan-delay", `${delay}ms`);
}

function getBasePath(){
  return document.body.dataset.base || ".";
}

function storageGet(key){
  try{
    return localStorage.getItem(key);
  }catch(error){
    return null;
  }
}

function storageSet(key, value){
  try{
    localStorage.setItem(key, value);
    return true;
  }catch(error){
    return false;
  }
}

function storageRemove(key){
  try{
    localStorage.removeItem(key);
    return true;
  }catch(error){
    return false;
  }
}

function escapeHtml(value){
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function normalizeCoverPath(path){
  const cleanPath = String(path || "")
    .trim()
    .replaceAll("\\", "/")
    .replace(/^\.?\//, "")
    .replace(/^\.\.\//, "");

  if(!cleanPath || /^(https?:|data:)/i.test(cleanPath)) return cleanPath;
  return cleanPath.startsWith("covers/") ? cleanPath : `covers/${cleanPath}`;
}

function normalizePlatform(platform){
  const value = String(platform || "").trim().toLowerCase();
  if(value === "pc" || value === "windows" || value === "window") return "Windows";
  if(value === "android") return "Android";
  if(value === "emulator" || value === "emu") return "Emulator";
  if(value === "console" || value === "playstation" || value === "xbox" || value === "nintendo") return "Console";
  return null;
}

function encodeAssetPath(path){
  return path
    .split("/")
    .map(part => encodeURIComponent(part).replaceAll("'", "%27"))
    .join("/");
}

function coverPlaceholderMarkup(game){
  const [c1,c2] = game.colors || ["#5fc7ff","#101922"];
  const initials = game.title
    .split(" ")
    .filter(word => /^[A-Za-z0-9]/.test(word))
    .slice(0,2)
    .map(word => word[0])
    .join("")
    .toUpperCase();

  return `
    <div class="glow" style="background:
      radial-gradient(circle at 30% 20%, ${escapeHtml(c1)}44, transparent 55%),
      linear-gradient(160deg, ${escapeHtml(c1)}2a, ${escapeHtml(c2)} 85%);"></div>
    <div class="grain"></div>
    <div class="glyph display">${escapeHtml(initials)}</div>
  `;
}

function normalizeGame(game){
  const title = String(game?.title || "").trim();
  const platform = normalizePlatform(game?.platform);
  const rawYear = game?.year;
  const year = rawYear === null || rawYear === undefined || rawYear === "" ? null : Number(rawYear);

  if(!title || !platform || (year !== null && !Number.isInteger(year))) return null;

  const nextGame = { title, platform, year };
  if(Array.isArray(game.colors) && game.colors.length >= 2){
    nextGame.colors = game.colors.slice(0, 2);
  }
  if(String(game.cover || "").trim()){
    nextGame.cover = normalizeCoverPath(game.cover);
  }
  return nextGame;
}

function normalizeGames(list){
  return Array.isArray(list) ? list.map(normalizeGame).filter(Boolean) : games;
}

function loadStoredGames(){
  try{
    const defaultHash = getDefaultGamesHash();
    const savedHash = storageGet(DEFAULT_GAMES_HASH_KEY);

    if(storageGet(DATA_VERSION_KEY) !== DATA_VERSION || savedHash !== defaultHash){
      storageRemove(GAMES_STORAGE_KEY);
      storageSet(DATA_VERSION_KEY, DATA_VERSION);
      storageSet(DEFAULT_GAMES_HASH_KEY, defaultHash);
    }

    const stored = storageGet(GAMES_STORAGE_KEY);
    if(!stored) return games;
    const parsed = JSON.parse(stored);
    return normalizeGames(parsed);
  }catch(error){
    return games;
  }
}

function notifyDataChanged(){
  document.dispatchEvent(new CustomEvent("primeArchive:datachange"));
}

function saveStoredGames(nextGames){
  const normalized = normalizeGames(nextGames);
  const saved = storageSet(GAMES_STORAGE_KEY, JSON.stringify(normalized));
  if(saved){
    storageSet(DATA_VERSION_KEY, DATA_VERSION);
    storageSet(DEFAULT_GAMES_HASH_KEY, getDefaultGamesHash());
    notifyDataChanged();
  }
  return saved;
}

function resetStoredGames(){
  const removed = storageRemove(GAMES_STORAGE_KEY);
  if(removed){
    storageSet(DATA_VERSION_KEY, DATA_VERSION);
    storageSet(DEFAULT_GAMES_HASH_KEY, getDefaultGamesHash());
    notifyDataChanged();
  }
  return removed;
}

function getGames(){
  return loadStoredGames();
}

function uniquePlatforms(){
  return [...new Set(getGames().map(game => game.platform))].sort((a,b) => a.localeCompare(b));
}

function newestYear(){
  const years = getGames().map(game => game.year).filter(year => Number.isInteger(year));
  return years.length ? Math.max(...years) : "N/A";
}

function displayYear(year){
  return Number.isInteger(year) ? year : "N/A";
}

function setText(id, value){
  const el = document.getElementById(id);
  if(el) el.textContent = value;
}

function updateArchiveUi(){
  const activeGames = getGames();
  const total = activeGames.length;
  const platforms = uniquePlatforms().length;
  const newest = newestYear();

  setText("hud-total", total);
  setText("hud-covers", total);
  setText("hud-platforms", platforms);
  setText("foot-count", `${total} games played`);

  const counter = document.getElementById("hero-counter");
  if(counter){
    counter.textContent = total;
    counter.dataset.val = total;
  }

  setText("home-covers", total);
  setText("home-platforms", platforms);
  setText("home-newest", newest);

  setText("stats-total", total);
  setText("stats-covers", total);
  setText("stats-platforms", platforms);
  setText("stats-newest", newest);
}

function initSharedUi(){
  updateArchiveUi();
  document.addEventListener("primeArchive:datachange", updateArchiveUi);
}


function coverMarkup(game){
  if(game.cover){
    const src = /^(https?:|data:)/i.test(game.cover)
      ? game.cover
      : `${getBasePath()}/${encodeAssetPath(normalizeCoverPath(game.cover))}`;

    return `
      ${coverPlaceholderMarkup(game)}
      <img src="${escapeHtml(src)}" alt="${escapeHtml(game.title)} cover art" loading="lazy" onerror="this.style.display='none'" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:2;">
    `;
  }

  return coverPlaceholderMarkup(game);
}

function gameCard(game){
  return `
    <article class="case">
      <div class="case-inner">
        <span class="bracket tl"></span><span class="bracket tr"></span>
        <span class="bracket bl"></span><span class="bracket br"></span>
        <div class="cover">
          ${coverMarkup(game)}
        </div>
        <div class="meta">
          <p class="title">${escapeHtml(game.title)}</p>
          <div class="sub">
            <span class="yr">${escapeHtml(displayYear(game.year))}</span>
            <span class="platform-tag">${escapeHtml(game.platform)}</span>
            <!-- <span class="check">OK SECURED</span> -->
          </div>
        </div>
      </div>
    </article>
  `;
}

syncScanSweep();
window.addEventListener("storage", event => {
  if(event.key === GAMES_STORAGE_KEY || event.key === DATA_VERSION_KEY || event.key === DEFAULT_GAMES_HASH_KEY){
    document.dispatchEvent(new CustomEvent("primeArchive:datachange"));
  }
});

document.addEventListener("DOMContentLoaded", () => {
  initSharedUi();
  initMobileMenu();
});
