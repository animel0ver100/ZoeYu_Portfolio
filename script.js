const root = document.documentElement;
const framed = window.self !== window.top; // true inside a desktop window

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
  // Added last so it wins over style.css
  document.addEventListener("DOMContentLoaded", () => document.head.append(link));

  // The desktop tells each window when the mode changes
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
  // Outside links open in a new tab
  document.querySelectorAll('a[href^="http"]').forEach((a) => (a.target = "_blank"));

  if (framed) return;

  const frames = document.querySelectorAll("iframe");
  frames.forEach((frame) => frame.addEventListener("load", () => tell(frame)));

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

// The 18+ pop up, styled like the rest of the desktop
function askAge(onYes) {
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
        <p>⚠️ are you 18 or older?</p>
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
