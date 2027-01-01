const root = document.documentElement;
const framed = window.self !== window.top; 

function load(key) {
  try { return localStorage.getItem(key); } catch (error) { return null; }
}

function save(key, value) {
  try { localStorage.setItem(key, value); } catch (error) {}
}

if (load("evil") === "yes" && load("adult") === "yes") {
  root.classList.add("evil-mode");
}

if (framed) {
  root.classList.add("framed");
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = "framed.css";
  
  document.addEventListener("DOMContentLoaded", () => document.head.append(link));

  
  window.addEventListener("message", (event) => {
    if (event.source === window.parent && typeof event.data.evil === "boolean") {
      root.classList.toggle("evil-mode", event.data.evil);
    }
  });
}

function tell(frame) {
  frame.contentWindow.postMessage({ evil: root.classList.contains("evil-mode") }, "*");
}

document.addEventListener("DOMContentLoaded", () => {
  
  document.querySelectorAll('a[href^="http"]').forEach((a) => (a.target = "_blank"));

  if (framed) return;

  const frames = document.querySelectorAll("iframe");
  frames.forEach((frame) => frame.addEventListener("load", () => tell(frame)));

  window.setMode = setMode;

  function setMode(evil) {
    root.classList.toggle("evil-mode", evil);
    save("evil", evil ? "yes" : "no");
    frames.forEach(tell);
  }

  document.getElementById("evil-button")?.addEventListener("click", () => {
    const turningOn = !root.classList.contains("evil-mode");

    if (turningOn && load("adult") !== "yes") {
      askAge(() => {
        save("adult", "yes");
        setMode(true);
      });
    } else {
      setMode(turningOn);
    }
  });
});


function askAge(onYes, question = "⚠️ are you 18 or older?") {
  if (document.getElementById("age-gate")) return;

  const gate = document.createElement("div");
  gate.id = "age-gate";
  gate.innerHTML = `
    <div class="window" role="dialog" aria-modal="true" aria-labelledby="age-title">
      <div class="title-bar">
        <div class="title-bar-text" id="age-title">evil_mode.exe</div>
        <div class="title-bar-controls"><button type="button" aria-label="Close" data-no></button></div>
      </div>
      <div class="window-body">
        <p>${question}</p>
        <div class="choices">
          <button type="button" data-yes>yes</button>
          <button type="button" data-no>no</button>
        </div>
      </div>
    </div>`;
  document.body.append(gate);

  gate.querySelector("[data-yes]").addEventListener("click", () => {
    gate.remove();
    onYes();
  });
  gate.querySelectorAll("[data-no]").forEach((button) => {
    button.addEventListener("click", () => gate.remove());
  });
  gate.querySelector(".choices [data-no]").focus();
}

/* ---------- evil cursor: shake on hover ---------- */
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let over = false;

  document.addEventListener("pointerover", (event) => {
    over = !!event.target.closest("a, button, label, input, summary, .piece");
  });
  document.documentElement.addEventListener("pointerleave", () => (over = false));

  setInterval(() => {
    const shake = over && !calm.matches && root.classList.contains("evil-mode");
    root.classList.toggle("jitter", shake && !root.classList.contains("jitter"));
  }, 60);
})();

/* ---------- good cursor: wand sparkles on hover ---------- */
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let over = false;
  let frame = 0;

  document.addEventListener("pointerover", (event) => {
    over = !!event.target.closest("a, button, label, input, summary, .piece");
  });
  document.documentElement.addEventListener("pointerleave", () => (over = false));

  setInterval(() => {
    const play = over && !calm.matches && !root.classList.contains("evil-mode");
    frame = play ? (frame + 1) % 4 : 0;
    if (root.dataset.wand !== String(frame)) root.dataset.wand = frame;
  }, 167);
})();

/* ---------- evil cursor: blood smear when moving ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.createElement("canvas");
  canvas.className = "blood-trail";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  const pen = canvas.getContext("2d");

  function resize() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
  }
  resize();
  addEventListener("resize", resize);

  let last = null;
  let marks = [];
  let drawing = false;

  const evil = () => root.classList.contains("evil-mode");
  const stop = () => (last = null);

  // start a fresh streak after the mouse leaves or a finger lifts
  document.documentElement.addEventListener("pointerleave", stop);
  addEventListener("pointercancel", stop, true);
  addEventListener("pointerup", (e) => e.pointerType !== "mouse" && stop(), true);
  addEventListener("dragstart", (e) => evil() && e.preventDefault());

  addEventListener("pointermove", (e) => {
    if (!evil()) return stop();
    if (!last) {
      last = { x: e.clientX, y: e.clientY };
      return;
    }
    const now = { x: e.clientX, y: e.clientY };
    const step = Math.hypot(now.x - last.x, now.y - last.y);
    if (step > 0) {
      marks.push({
        a: last, b: now, born: performance.now(),
        width: Math.max(2, 7 - step / 8) + Math.random() * 2,
        drip: Math.random() < 0.12 ? 10 + Math.random() * 35 : 0,
      });
      if (!drawing) {
        drawing = true;
        requestAnimationFrame(draw);
      }
    }
    last = now;
  }, true);

  function line(a, b, width, color) {
    pen.strokeStyle = color;
    pen.lineWidth = width;
    pen.beginPath();
    pen.moveTo(a.x, a.y);
    pen.lineTo(b.x, b.y);
    pen.stroke();
  }

  function draw(time) {
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.lineCap = "round";
    marks = marks.filter((m) => time - m.born < 1800);
    for (const m of marks) {
      const age = Math.max(time - m.born, 0);
      pen.globalAlpha = Math.min(1, (1800 - age) / 800);
      line(m.a, m.b, m.width, "rgba(140, 0, 14, 0.75)");
      line(m.a, m.b, m.width / 3, "#5c0008");
      if (m.drip) {
        const end = { x: m.b.x, y: m.b.y + m.drip * Math.min(age / 900, 1) };
        line(m.b, end, 1.5, "#8c000e");
        line(end, end, 3, "#8c000e");
      }
    }
    pen.globalAlpha = 1;
    drawing = marks.length > 0;
    if (drawing) requestAnimationFrame(draw);
  }
});