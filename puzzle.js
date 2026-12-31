const puzzle = document.getElementById("puzzle");
const message = document.getElementById("puzzle-message");

// Measurements of your images, in pixels.
// x and y are where the square part of each piece begins.
// Order: top left, top right, bottom left, bottom right
const sizes = {
  good: [ // face1.png to face4.png
    { w: 840,  h: 1056, x: 8,   y: 8 },
    { w: 1038, h: 1046, x: 240, y: 8 },
    { w: 826,  h: 826,  x: 8,   y: 29 },
    { w: 1048, h: 836,  x: 251, y: 39 },
  ],
  evil: [ // evil1.png to evil4.png
    { w: 824,  h: 1062, x: 8,   y: 8 },
    { w: 1064, h: 1064, x: 267, y: 8 },
    { w: 836,  h: 821,  x: 8,   y: 24 },
    { w: 1036, h: 827,  x: 239, y: 30 },
  ],
};

// Where each corner of the finished puzzle is, in percent
const corners = [[0.75, 0.75], [50, 0.75], [0.75, 50], [50, 50]];

// Start every piece in the wrong corner
const shift = 1 + Math.floor(Math.random() * 3);
let placed = 0;

[0, 1, 2, 3].forEach((i) => {
  const piece = document.createElement("div");
  piece.className = "piece";

  ["good", "evil"].forEach((mode) => {
    const size = sizes[mode][i];
    const img = document.createElement("img");
    img.className = mode;
    img.src = `images/${mode === "good" ? "face" : "evil"}${i + 1}.png`;
    img.alt = "";
    img.style.width = `${(size.w / 788) * 100}%`;
    img.style.left = `${(-size.x / 788) * 100}%`;
    img.style.top = `${(-size.y / 788) * 100}%`;
    piece.append(img);
  });

  let [left, top] = corners[(i + shift) % 4];
  let start = null;

  function move() {
    piece.style.left = `${left}%`;
    piece.style.top = `${top}%`;
  }
  move();

  piece.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    piece.setPointerCapture(event.pointerId);
    start = { x: event.clientX, y: event.clientY, left, top };
    piece.classList.add("picked");
  });

  piece.addEventListener("pointermove", (event) => {
    if (!start) return;
    const width = puzzle.clientWidth;
    left = start.left + ((event.clientX - start.x) / width) * 100;
    top = start.top + ((event.clientY - start.y) / width) * 100;
    move();
  });

  function drop() {
    if (!start) return;
    start = null;
    piece.classList.remove("picked");

    // Snap into place if it is close enough
    // Snap into place if it is close enough
    const [homeLeft, homeTop] = corners[i];
    if (Math.hypot(left - homeLeft, top - homeTop) < 22) {
      left = homeLeft;
      top = homeTop;
      move();
      piece.classList.add("locked");
      placed += 1;
      if (placed === 4) celebrate();
    }
  }
  piece.addEventListener("pointerup", drop);
  piece.addEventListener("pointercancel", drop);

  puzzle.append(piece);
});

function celebrate() {
  message.textContent = "you found me >:)";
  puzzle.classList.add("solved");

  if (document.documentElement.classList.contains("evil-mode")) {
    glare();
  } else {
    confetti();
  }
}

function glare() {
  // Ask the desktop to drop this window
  window.parent.postMessage({ drop: true }, "*");
}

function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = puzzle.getBoundingClientRect();
  const colors = ["#ffb3c7", "#a8e6cf", "#ffe28a", "#b5d8ff", "#d9b8ff"];

  for (let n = 0; n < 80; n++) {
    const bit = document.createElement("div");
    bit.className = "confetti";
    bit.style.left = `${box.left + box.width / 2}px`;
    bit.style.top = `${box.top + box.height / 2}px`;
    bit.style.background = colors[n % colors.length];
    document.body.append(bit);

    // Burst outwards, then drift down
    const angle = Math.random() * Math.PI * 2;
    const distance = 100 + Math.random() * 180;
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;
    const spin = Math.random() * 720 - 360;

    bit.animate([
      { transform: "translate(0, 0) rotate(0deg)", opacity: 1 },
      { transform: `translate(${x}px, ${y}px) rotate(${spin}deg)`, opacity: 1, offset: 0.4 },
      { transform: `translate(${x}px, ${y + 150}px) rotate(${spin * 2}deg)`, opacity: 0 },
    ], { duration: 1500 + Math.random() * 700, easing: "ease-out", fill: "forwards" })
      .onfinish = () => bit.remove();
  }
}

  // Start the puzzle over when the mode changes
let wasEvil = document.documentElement.classList.contains("evil-mode");

new MutationObserver(() => {
  const isEvil = document.documentElement.classList.contains("evil-mode");
  if (isEvil !== wasEvil && placed > 0) location.reload();
  wasEvil = isEvil;
}).observe(document.documentElement, { attributeFilter: ["class"] });



