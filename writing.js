// YOUR WRITING GOES HERE. One folder per game.
// Keep the backticks ` ` around the text. Line breaks show as you type them.
const folders = [
  { name: "Sylvia's Onus", text: `` },
  { name: "Puppies & Kittens", text: `` },
  { name: "Goodbye.", text: `` },
  { name: "fine print", text: `` },
];

(() => {
  const win = document.createElement("section");
  win.id = "writing";
  win.className = "window";
  win.innerHTML = `
    <div class="title-bar">
      <div class="title-bar-text">writing</div>
      <div class="title-bar-controls"><button aria-label="Close"></button></div>
    </div>
    <div class="window-body">
      <div class="toolbar">
        <button type="button" class="back">⬅ back</button>
        <span class="path"></span>
      </div>
      <div class="files sunken-panel"></div>
      <div class="page sunken-panel"></div>
    </div>`;
  document.getElementById("start-menu").before(win);

  const back = win.querySelector(".back");
  const path = win.querySelector(".path");
  const list = win.querySelector(".files");
  const page = win.querySelector(".page");

  // show one folder's writing, or the folder list if there is none
  function show(folder) {
    list.hidden = Boolean(folder);
    page.hidden = !folder;
    back.disabled = !folder;
    path.textContent = folder ? `writing > ${folder.name}` : "writing";
    page.textContent = folder ? folder.text : "";
    page.scrollTop = 0;
  }

  folders.forEach((folder) => {
    const button = document.createElement("button");
    button.type = "button";
    const icon = document.createElement("span");
    icon.textContent = "📁";
    button.append(icon, folder.name);
    button.addEventListener("click", () => show(folder));
    list.append(button);
  });

  back.addEventListener("click", () => show(null));
  show(null);
})();