const windows = document.querySelectorAll(".window");
const startMenu = document.getElementById("start-menu");
let topLayer = 10;

function bringForward(win) {
  topLayer += 1;
  win.style.zIndex = topLayer;
}

function openWindow(id) {
  const win = document.getElementById(id);
  const frame = win.querySelector("iframe");
  // Pages only load the first time you open them
  if (frame && !frame.getAttribute("src")) frame.src = frame.dataset.src;
  win.classList.add("open");
  bringForward(win);
  startMenu.hidden = true;
}

document.querySelectorAll("[data-open]").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    openWindow(button.dataset.open);
  });
});

document.getElementById("start").addEventListener("click", () => {
  startMenu.hidden = !startMenu.hidden;
});

windows.forEach((win, i) => {
  const bar = win.querySelector(".title-bar");
  const close = win.querySelector('[aria-label="Close"]');
  let start = null;

 
  win.style.left = `${180 + (i % 8) * 30}px`;
  win.style.top = `${20 + (i % 8) * 22}px`;

  close.addEventListener("click", () => win.classList.remove("open"));
  win.addEventListener("pointerdown", () => bringForward(win));

  // Dragging by the title bar
  bar.addEventListener("pointerdown", (event) => {
    if (event.target === close) return;
    bar.setPointerCapture(event.pointerId);
    start = { x: event.clientX - win.offsetLeft, y: event.clientY - win.offsetTop };
  });
  bar.addEventListener("pointermove", (event) => {
    if (!start) return;
    const x = Math.min(Math.max(event.clientX - start.x, 0), innerWidth - 80);
    const y = Math.min(Math.max(event.clientY - start.y, 0), innerHeight - 80);
    win.style.left = `${x}px`;
    win.style.top = `${y}px`;
  });
  bar.addEventListener("pointerup", () => (start = null));
  bar.addEventListener("pointercancel", () => (start = null));
});


window.addEventListener("blur", () => {
  setTimeout(() => {
    if (document.activeElement.tagName === "IFRAME") {
      bringForward(document.activeElement.closest(".window"));
    }
  });
});


window.addEventListener("message", (event) => {
  const eyes = event.data.flare;
  if (!eyes) return;
  const frame = [...document.querySelectorAll("iframe")].find((f) => f.contentWindow === event.source);
  if (!frame) return;
  const box = frame.getBoundingClientRect();
  const flare = document.createElement("div");
  flare.className = "flare";
  flare.style.setProperty("--left-eye", `${box.left + eyes.left}px`);
  flare.style.setProperty("--right-eye", `${box.left + eyes.right}px`);
  flare.style.setProperty("--eyes", `${box.top + eyes.y}px`);
  document.body.append(flare);
  setTimeout(() => flare.remove(), 3000);
});

function tick() {
  document.getElementById("clock").textContent =
    new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}
tick();
setInterval(tick, 10000);


window.addEventListener("message", (event) => {
  if (!event.data.drop) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const frame = [...document.querySelectorAll("iframe")].find((f) => f.contentWindow === event.source);
  if (!frame) return;

  const win = frame.closest(".window");
  const taskbar = document.querySelector(".taskbar").getBoundingClientRect();
  const floor = Math.max(taskbar.top - win.getBoundingClientRect().bottom, 0);
  const up = "cubic-bezier(0.2, 0.7, 0.4, 1)";   // slows as it rises
  const down = "cubic-bezier(0.6, 0, 0.8, 0.4)"; // speeds up as it falls
  const at = (y, squash = 1) => `translateY(${y}px) scale(${2 - squash}, ${squash})`;

  win.style.transformOrigin = "bottom center";
  const fallAnimation = win.animate([
    { offset: 0,    transform: at(0),                easing: up },
    { offset: 0.18, transform: at(-180),             easing: down },
    { offset: 0.36, transform: at(floor, 0.92),      easing: up },
    { offset: 0.52, transform: at(floor - 140),      easing: down },
    { offset: 0.67, transform: at(floor, 0.95),      easing: up },
    { offset: 0.78, transform: at(floor - 55),       easing: down },
    { offset: 0.87, transform: at(floor, 0.98),      easing: up },
    { offset: 0.94, transform: at(floor - 16),       easing: down },
    { offset: 1,    transform: at(floor) },
  ], { duration: 1800, fill: "forwards" });

  fallAnimation.onfinish = () => {
    win.style.top = `${win.offsetTop + floor}px`;
    fallAnimation.cancel();
  };
});

/* ---------- draggable desktop icons ---------- */
document.querySelectorAll(".icons button").forEach((icon) => {
  let start = null;
  let dragged = false;
  let x = 0;
  let y = 0;
  icon.style.touchAction = "none"; // lets fingers drag it on phones

  icon.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    icon.setPointerCapture(event.pointerId);
    const box = icon.getBoundingClientRect();
    const floor = document.querySelector(".taskbar").getBoundingClientRect().top;
    dragged = false;
    start = {
      mouseX: event.clientX, mouseY: event.clientY, x, y,
      // how far it can move before leaving the screen
      minX: x + 12 - box.left, maxX: x + innerWidth - 12 - box.right,
      minY: y + 28 - box.top, maxY: y + floor - box.bottom,
    };
  });

  icon.addEventListener("pointermove", (event) => {
    if (!start) return;
    const movedX = event.clientX - start.mouseX;
    const movedY = event.clientY - start.mouseY;
    if (Math.hypot(movedX, movedY) > 5) dragged = true; // tiny wobbles still count as a click
    if (!dragged) return;
    x = Math.min(Math.max(start.x + movedX, start.minX), start.maxX);
    y = Math.min(Math.max(start.y + movedY, start.minY), start.maxY);
    icon.style.translate = `${x}px ${y}px`;
  });

  icon.addEventListener("pointerup", () => (start = null));
  icon.addEventListener("pointercancel", () => (start = null));

  // don't open the window if you were only dragging
  icon.addEventListener("click", (event) => {
    if (dragged && event.detail > 0) event.stopImmediatePropagation();
    dragged = false;
  }, true);
});