const EDITOR_PASSWORD = "prime138";

let editorGames = [];
let editingIndex = null;
let deleteMode = false;
let editorAbortController = null;
const selectedForDelete = new Set();

function editorMessage(text){
  document.querySelectorAll("[data-editor-message]").forEach(el => {
    el.textContent = text;
  });
}

function unlockEditor(){
  const password = document.getElementById("editor-password")?.value || "";
  if(password !== EDITOR_PASSWORD){
    editorMessage("Wrong password.");
    return;
  }

  let storageWarning = "";
  try{
    sessionStorage.setItem("primeArchiveEditorUnlocked", "true");
  }catch(error){
    storageWarning = "Editor unlocked, but this browser blocked session storage.";
  }
  document.getElementById("editor-lock").style.display = "none";
  document.getElementById("editor-panel").style.display = "block";
  loadEditor();
  editorMessage(storageWarning);
}

function logoutEditor(){
  try{
    sessionStorage.removeItem("primeArchiveEditorUnlocked");
  }catch(error){}

  deleteMode = false;
  selectedForDelete.clear();
  editingIndex = null;
  editorGames = [];

  const lock = document.getElementById("editor-lock");
  const panel = document.getElementById("editor-panel");
  const password = document.getElementById("editor-password");

  if(panel) panel.style.display = "none";
  if(lock) lock.style.display = "block";
  if(password){
    password.value = "";
    password.focus({ preventScroll:true });
  }

  editorMessage("Editor locked.");
  window.scrollTo({ top:0, behavior:"smooth" });
}

function isUnlocked(){
  try{
    return sessionStorage.getItem("primeArchiveEditorUnlocked") === "true";
  }catch(error){
    return false;
  }
}

function loadEditor(){
  editorGames = getGames().slice();
  editingIndex = null;
  deleteMode = false;
  selectedForDelete.clear();
  clearForm();
  renderEditorList();
  updateDeleteButton();
}

function clearForm(){
  const title = document.getElementById("game-title");
  const platform = document.getElementById("game-platform");
  const year = document.getElementById("game-year");
  const cover = document.getElementById("game-cover");
  const colorOne = document.getElementById("game-color-one");
  const colorTwo = document.getElementById("game-color-two");

  if(title) title.value = "";
  if(platform) platform.value = "";
  if(year) year.value = "";
  if(cover) cover.value = "";
  if(colorOne) colorOne.value = "#5fc7ff";
  if(colorTwo) colorTwo.value = "#101922";

  setText("form-mode", "Add Game");
  editingIndex = null;
}

function readForm(){
  const title = document.getElementById("game-title").value.trim();
  const platform = document.getElementById("game-platform").value.trim();
  const yearValue = document.getElementById("game-year").value;
  const year = yearValue === "" ? null : Number(yearValue);
  const cover = document.getElementById("game-cover").value.trim();
  const colorOne = document.getElementById("game-color-one").value || "#5fc7ff";
  const colorTwo = document.getElementById("game-color-two").value || "#101922";

  if(!title || !platform || (year !== null && !Number.isInteger(year))){
    editorMessage("Title and platform are required. Year can be blank or a whole number.");
    return null;
  }

  const game = { title, platform, year, colors:[colorOne, colorTwo] };
  if(cover) game.cover = cover;
  return game;
}

function saveForm(event){
  event.preventDefault();
  const game = readForm();
  if(!game) return;

  if(editingIndex === null){
    editorGames.push(game);
    editorMessage("Game added.");
  }else{
    editorGames[editingIndex] = game;
    editorMessage("Game updated.");
  }

  if(saveStoredGames(editorGames)){
    clearForm();
    renderEditorList();
  }else{
    editorMessage("Could not save. Browser storage may be blocked or full.");
  }
}

function editGame(index){
  const game = editorGames[index];
  editingIndex = index;
  const titleInput = document.getElementById("game-title");
  titleInput.value = game.title || "";
  document.getElementById("game-platform").value = game.platform || "";
  document.getElementById("game-year").value = Number.isInteger(game.year) ? game.year : "";
  document.getElementById("game-cover").value = game.cover || "";
  document.getElementById("game-color-one").value = game.colors?.[0] || "#5fc7ff";
  document.getElementById("game-color-two").value = game.colors?.[1] || "#101922";
  setText("form-mode", "Edit Game");
  editorMessage(`Editing ${game.title}.`);
  window.scrollTo({ top:0, behavior:"smooth" });
  titleInput.focus({ preventScroll:true });
}

function updateDeleteButton(){
  const button = document.getElementById("bulk-delete");
  if(!button) return;

  if(deleteMode){
    const count = selectedForDelete.size;
    button.textContent = count ? `Delete Selected (${count})` : "Cancel Delete";
    button.classList.toggle("primary", count > 0);
  }else{
    button.textContent = "Delete Games";
    button.classList.remove("primary");
  }
}

function toggleDeleteMode(){
  if(!deleteMode){
    deleteMode = true;
    selectedForDelete.clear();
    renderEditorList();
    updateDeleteButton();
    editorMessage("Select games to delete, then press Delete Selected.");
    return;
  }

  if(!selectedForDelete.size){
    deleteMode = false;
    renderEditorList();
    updateDeleteButton();
    editorMessage("Delete cancelled.");
    return;
  }

  const count = selectedForDelete.size;
  if(!confirm(`Delete ${count} selected game${count === 1 ? "" : "s"} from this browser's archive data?`)) return;

  editorGames = editorGames.filter((game, index) => !selectedForDelete.has(index));
  selectedForDelete.clear();
  deleteMode = false;

  if(!saveStoredGames(editorGames)){
    editorMessage("Could not save the deletion. Browser storage may be blocked or full.");
    deleteMode = true;
    renderEditorList();
    updateDeleteButton();
    return;
  }

  clearForm();
  renderEditorList();
  updateDeleteButton();
  editorMessage(`${count} game${count === 1 ? "" : "s"} deleted.`);
}

function renderEditorList(){
  const list = document.getElementById("editor-list");
  if(!list) return;

  setText("editor-count", editorGames.length);
  list.innerHTML = editorGames
    .slice()
    .map((game, index) => ({ game, index }))
    .sort((a,b) => a.game.title.localeCompare(b.game.title))
    .map(({game,index}) => `
      <div class="editor-row${deleteMode ? " deleting" : ""}">
        <div>
          ${deleteMode ? `<label class="delete-check"><input type="checkbox" data-select-delete="${index}" ${selectedForDelete.has(index) ? "checked" : ""}> <span>Select</span></label>` : ""}
          <b>${escapeHtml(game.title)}</b>
          <span>${escapeHtml(game.platform)} / ${escapeHtml(displayYear(game.year))}</span>
        </div>
        <div class="editor-actions">
          ${deleteMode ? "" : `<button class="button" type="button" data-edit="${index}">Edit</button>`}
        </div>
      </div>
    `)
    .join("");

  list.querySelectorAll("[data-edit]").forEach(button => {
    button.addEventListener("click", () => editGame(Number(button.dataset.edit)));
  });
  list.querySelectorAll("[data-select-delete]").forEach(input => {
    input.addEventListener("change", () => {
      const index = Number(input.dataset.selectDelete);
      if(input.checked) selectedForDelete.add(index);
      else selectedForDelete.delete(index);
      updateDeleteButton();
    });
  });
}

function exportData(){
  editorGames = getGames().slice();
  renderEditorList();
  const blob = new Blob([JSON.stringify(editorGames, null, 2)], { type:"application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "prime-archive-games.json";
  link.click();
  URL.revokeObjectURL(url);
}

function importData(event){
  const file = event.target.files?.[0];
  if(!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try{
      const parsed = JSON.parse(reader.result);
      if(!Array.isArray(parsed)) throw new Error("Expected an array.");
      editorGames = normalizeGames(parsed);
      if(!editorGames.length && parsed.length){
        throw new Error("No valid game entries.");
      }
      deleteMode = false;
      selectedForDelete.clear();
      if(saveStoredGames(editorGames)){
        clearForm();
        renderEditorList();
        updateDeleteButton();
        event.target.value = "";
        editorMessage(`Imported ${editorGames.length} valid game${editorGames.length === 1 ? "" : "s"}.`);
      }else{
        editorMessage("Could not save imported data. Browser storage may be blocked or full.");
      }
    }catch(error){
      editorMessage("Could not import that JSON file.");
    }
  };
  reader.readAsText(file);
}

function resetData(){
  if(!confirm("Reset browser edits and return to js/data.js defaults?")) return;
  if(!resetStoredGames()){
    editorMessage("Could not reset. Browser storage may be blocked.");
    return;
  }
  loadEditor();
  editorMessage("Reset to default data.");
}

let editorDataListenerBound = false;

function initEditorDataListener(){
  if(editorDataListenerBound) return;
  editorDataListenerBound = true;

  document.addEventListener("primeArchive:datachange", () => {
    if(!document.getElementById("editor-panel") || !isUnlocked()) return;
    if(editingIndex !== null) return;
    editorGames = getGames().slice();
    renderEditorList();
    updateDeleteButton();
  });
}

function initEditor(){
  initEditorDataListener();
  editorAbortController?.abort();
  editorAbortController = new AbortController();
  const { signal } = editorAbortController;

  document.getElementById("unlock-editor")?.addEventListener("click", unlockEditor, { signal });
  document.getElementById("editor-password")?.addEventListener("keydown", event => {
    if(event.key === "Enter") unlockEditor();
  }, { signal });
  document.getElementById("game-form")?.addEventListener("submit", saveForm, { signal });
  document.getElementById("clear-form")?.addEventListener("click", clearForm, { signal });
  document.getElementById("export-data")?.addEventListener("click", exportData, { signal });
  document.getElementById("import-data")?.addEventListener("change", importData, { signal });
  document.getElementById("reset-data")?.addEventListener("click", resetData, { signal });
  document.getElementById("bulk-delete")?.addEventListener("click", toggleDeleteMode, { signal });
  document.getElementById("logout-editor")?.addEventListener("click", logoutEditor, { signal });

  if(isUnlocked()){
    document.getElementById("editor-lock").style.display = "none";
    document.getElementById("editor-panel").style.display = "block";
    loadEditor();
  }
}
