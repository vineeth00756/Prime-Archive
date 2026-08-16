let homeDataListenerBound = false;

function initHome() {
  const activeGames = getGames();

  updateArchiveUi();

  const featured = document.getElementById("featured-grid");
  if(featured){
    featured.innerHTML = activeGames
      .slice()
      .sort((a,b) => {
        const aYear = Number.isInteger(a.year) ? a.year : -Infinity;
        const bYear = Number.isInteger(b.year) ? b.year : -Infinity;
        return bYear - aYear || a.title.localeCompare(b.title);
      })
      .slice(0,8)
      .map(gameCard)
      .join("");
  }

  if(!homeDataListenerBound){
    homeDataListenerBound = true;
    document.addEventListener("primeArchive:datachange", () => {
      if(document.getElementById("featured-grid")) initHome();
    });
  }
}
