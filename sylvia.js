// The "learn more" windows for Sylvia's Onus
const cutscenes = [1, 2, 3, 4, 5, 6, 7].map((n) => `images/SO_${n}.png`);

(() => {
  function makeWindow(id, kind, title, html) {
    const win = document.createElement("section");
    win.id = id;
    win.className = `window ${kind}`;
    win.innerHTML = `
      <div class="title-bar">
        <div class="title-bar-text">${title}</div>
        <div class="title-bar-controls"><button aria-label="Close"></button></div>
      </div>
      <div class="window-body">${html}</div>`;
    document.getElementById("start-menu").before(win);
    return win;
  }

  const main = makeWindow("sylvia-main", "sylvia", "Sylvia's Onus", `
    <h1>Sylvia's Onus: Prologue</h1>
    <img src="images/sylvia.png" alt="Sylvia's Onus">
    <p>Every year on the 10th of March, Detective Sylvia is haunted by the ghost of a little girl she longs to forget. This year, however, is different. With a few added inches and brighter, pinker eyes, her sweetheart has returned to deliver the very punishment Sylvia deserves.</p>
    <p><a href="https://do11mak3r.itch.io/sylvias-onus-prologue">▶ play</a></p>`);

    const titles = ["num.1cindyfangirl", "calmbathvibes", "babyiscrying", "showerwithme;)", "lalaland", "ikilledurdad", "deadcindy"];
  const popups = cutscenes.map((src, n) =>
  makeWindow(`cutscene-${n}`, "popup", titles[n], `<img alt="cutscene ${n + 1}">`));

  let timers = [];
  function closePopups() {
    timers.forEach(clearTimeout);
    popups.forEach((win) => win.classList.remove("open"));
  }
  main.querySelector('[aria-label="Close"]').addEventListener("click", closePopups);

  function bombard() {
    closePopups();
    openWindow("sylvia-main");
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

    timers = popups.map((win, n) => setTimeout(() => {
      win.querySelector("img").src = cutscenes[n];
      win.style.left = `${Math.random() * Math.max(innerWidth - 300, 0)}px`;
      win.style.top = `${Math.random() * Math.max(innerHeight - 320, 0)}px`;
      openWindow(win.id);
    }, calm ? 0 : 300 + n * 220));
  }

  window.addEventListener("message", (event) => {
    if (!event.data.sylvia) return;
    const fromFrame = [...document.querySelectorAll("iframe")].some((f) => f.contentWindow === event.source);
    if (!fromFrame) return;

    if (document.documentElement.classList.contains("evil-mode")) return bombard();

    askAge(() => {
      save("adult", "yes");
      setMode(true);
      bombard();
    }, "⚠️ viewing more of Sylvia's Onus will switch you to evil mode (18+). are you 18 or older and want to proceed?");
  });
})();
