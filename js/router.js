// PRIME ARCHIVE - Single Page Application Router
// Handles navigation without a full page reload while keeping each page's
// own JavaScript initialized exactly once.

const PAGES = {
  "index.html": { script: "home.js", title: "Home" },
  "collection.html": { script: "collection.js", title: "Collection" },
  "stats.html": { script: "stats.js", title: "Stats" },
  "about.html": { script: null, title: "About" },
  "contact.html": { script: "contact.js", title: "Contact" },
  "editor.html": { script: "editor.js", title: "Editor" }
};

const INIT_FUNCTIONS = {
  "home.js": "initHome",
  "collection.js": "initCollection",
  "stats.js": "initStats",
  "editor.js": "initEditor",
  "contact.js": "initContact"
};

let currentPage = null;
const loadedPageScripts = new Set();

function getCurrentPageName() {
  const pathname = window.location.pathname.replace(/\\/g, "/");
  const fileName = pathname.split("/").pop();
  return PAGES[fileName] ? fileName : "index.html";
}

function pageUrl(pageName) {
  return new URL(pageName, document.baseURI);
}

function scriptUrl(scriptName) {
  return new URL(`../js/${scriptName}`, document.baseURI);
}

function initRouter() {
  const initialPage = getCurrentPageName();
  currentPage = initialPage;
  window.history.replaceState({ page: initialPage }, "", pageUrl(initialPage).href);

  setupNavigation();
  updateActiveNav(initialPage);
  syncScanSweep();

  loadPageContent(initialPage, { initial: true, scroll: false }).catch(console.error);
}

function setupNavigation() {
  document.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link) return;

    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      link.target === "_blank" ||
      link.hasAttribute("download")
    ) {
      return;
    }

    const href = link.getAttribute("href");
    if (!href || !Object.prototype.hasOwnProperty.call(PAGES, href)) return;

    event.preventDefault();
    navigateToPage(href);
  });

  window.addEventListener("popstate", event => {
    const pageName = event.state?.page || getCurrentPageName();
    loadPageContent(pageName, { initial: false, scroll: true }).catch(console.error);
  });
}

async function navigateToPage(pageName) {
  if (!PAGES[pageName]) return;
  if (pageName === currentPage) return;

  const loaded = await loadPageContent(pageName, { initial: false, scroll: true });
  if (!loaded) return;

  const title = `PRIME ARCHIVE // ${PAGES[pageName].title}`;
  window.history.pushState({ page: pageName }, title, pageUrl(pageName).href);
}

async function loadPageContent(pageName, options = {}) {
  const { scroll = true } = options;

  if (!PAGES[pageName]) return false;

  try {
    const response = await fetch(pageUrl(pageName), { cache: "no-cache" });
    if (!response.ok) throw new Error(`Failed to load ${pageName}: ${response.status}`);

    const html = await response.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    const newMainContent = doc.querySelector("main");
    const currentMain = document.querySelector("main");

    if (!newMainContent || !currentMain) {
      throw new Error(`Could not find <main> in ${pageName}`);
    }

    currentMain.replaceChildren(...Array.from(newMainContent.childNodes).map(node => node.cloneNode(true)));

    const titleText = doc.querySelector("title");
    if (titleText) document.title = titleText.textContent;

    currentPage = pageName;
    updateActiveNav(pageName);
    if (typeof window.closeMobileMenu === 'function') {
      window.closeMobileMenu();
    }

    const pageInfo = PAGES[pageName];
    if (pageInfo.script) {
      await loadPageScript(pageInfo.script);
      runPageInit(pageInfo.script);
    }

    updateArchiveUi();
    syncScanSweep();
    initButtonSounds();

    if (scroll) window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    return true;
  } catch (error) {
    console.error("Error loading page:", error);
    return false;
  }
}

function updateActiveNav(pageName) {
  document.querySelectorAll(".nav a").forEach(link => {
    link.classList.toggle("active", link.getAttribute("href") === pageName);
  });
}

function loadPageScript(scriptName) {
  if (loadedPageScripts.has(scriptName)) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = scriptUrl(scriptName).href;
    script.async = false;
    script.dataset.pageScript = scriptName;

    script.onload = () => {
      loadedPageScripts.add(scriptName);
      resolve();
    };

    script.onerror = () => {
      console.error(`Failed to load page script: ${scriptName}`);
      reject(new Error(`Failed to load page script: ${scriptName}`));
    };

    document.head.appendChild(script);
  });
}

function runPageInit(scriptName) {
  const initFunctionName = INIT_FUNCTIONS[scriptName];
  if (!initFunctionName) return;

  const initFunction = window[initFunctionName];
  if (typeof initFunction === "function") {
    initFunction();
  }
}


document.addEventListener("DOMContentLoaded", initRouter);
