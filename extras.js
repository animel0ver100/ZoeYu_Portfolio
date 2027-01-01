const playlist = [
  { title: "Lulu's Theme by Claire Mayfield",   file: "music/lulu_theme.wav" },
  { title: "Indra's Theme by Claire Mayfield",   file: "music/indra_theme.wav", volume: 0.7 },
  { title: "Baddy Baddy by Ave Mujica", file: "music/baddybaddy_theme.mp3", volume: 0.4 },
];

(() => {


const vinyl = `<svg class="vinyl" viewBox="0 0 40 40" aria-hidden="true">
  <circle cx="20" cy="20" r="19" fill="#17131a"/>
  <circle cx="20" cy="20" r="15" fill="none" stroke="#4a4450"/>
  <circle cx="20" cy="20" r="11.5" fill="none" stroke="#4a4450"/>
  <circle cx="20" cy="20" r="7.5" fill="#ff6fa5"/>
  <path d="M20 14a6 6 0 0 1 6 6" fill="none" stroke="#fff" stroke-width="1.5"/>
  <circle cx="20" cy="20" r="1.8" fill="#fff"/>
</svg>`;


document.querySelector(".icons").insertAdjacentHTML("beforeend",
  `<button data-open="music"><span><img src="images/keyboard_musical_midi.png" alt=""></span>playlist.exe</button>`);

document.getElementById("start-menu").insertAdjacentHTML("beforeend",
  `<button data-open="music">playlist</button>`);

document.getElementById("clock").insertAdjacentHTML("beforebegin",
  `<button type="button" id="now-playing" data-open="music" hidden>${vinyl}<span>♪ playing</span></button>`);

document.getElementById("start-menu").insertAdjacentHTML("beforebegin", `
  <section class="window" id="music">
    <div class="title-bar">
      <div class="title-bar-text">playlist.exe</div>
      <div class="title-bar-controls"><button aria-label="Close"></button></div>
    </div>
    <div class="window-body">
      <div class="deck">${vinyl}<p id="track-name" aria-live="polite">pick a song</p></div>
      <input type="range" id="seek" min="0" max="100" value="0" aria-label="song position">
      <div class="controls">
        <button type="button" id="prev">⏮ prev</button>
        <button type="button" id="play">▶ play</button>
        <button type="button" id="next">next ⏭</button>
      </div>
      <label class="volume">volume <input type="range" id="volume" min="0" max="1" step="0.05" value="0.6"></label>
      <ol id="tracks"></ol>
    </div>
  </section>`);

const audio = new Audio();
audio.volume = 0.6;
let current = 0;

const find = (id) => document.getElementById(id);

playlist.forEach((track, i) => {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = track.title;
  button.addEventListener("click", () => playTrack(i));
  item.append(button);
  find("tracks").append(item);
});

function setVolume() {
  // the slider, turned down for songs that have their own volume
  audio.volume = find("volume").value * (playlist[current].volume ?? 1);
}

function load(i) {
  current = (i + playlist.length) % playlist.length; // wraps around the list
  audio.src = playlist[current].file;
  setVolume();
  find("track-name").textContent = playlist[current].title;
  [...find("tracks").children].forEach((item, n) => item.classList.toggle("current", n === current));
}

function start() {
  audio.play().catch(() => {
    find("track-name").textContent = `can't play ${playlist[current].file}`;
  });
}

function playTrack(i) {
  load(i);
  start();
}

find("play").addEventListener("click", () => {
  if (!audio.paused) return audio.pause();
  if (!audio.src) load(current);
  start();
});
find("prev").addEventListener("click", () => playTrack(current - 1));
find("next").addEventListener("click", () => playTrack(current + 1));
find("volume").addEventListener("input", (e) => (audio.volume = e.target.value));
find("seek").addEventListener("input", (e) => {
  if (audio.duration) audio.currentTime = (e.target.value / 100) * audio.duration;
});

function showPlaying(isPlaying) {
  document.body.classList.toggle("playing", isPlaying);
  find("play").textContent = isPlaying ? "⏸ pause" : "▶ play";
  find("now-playing").hidden = !isPlaying;
}

audio.addEventListener("playing", () => showPlaying(true));
audio.addEventListener("pause", () => showPlaying(false));
audio.addEventListener("ended", () => playTrack(current + 1)); // next song
audio.addEventListener("timeupdate", () => {
  find("seek").value = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
});


const noise = document.createElement("canvas");
noise.id = "noise";
noise.width = 240;
noise.height = 160;
noise.setAttribute("aria-hidden", "true");
document.body.prepend(noise);

const pen = noise.getContext("2d");
const frame = pen.createImageData(noise.width, noise.height);

function drawStatic() {
  for (let i = 0; i < frame.data.length; i += 4) {
    const shade = Math.random() * 255;
    frame.data[i] = frame.data[i + 1] = frame.data[i + 2] = shade;
    frame.data[i + 3] = 255;
  }
  pen.putImageData(frame, 0, 0);
}
drawStatic();

const calm = matchMedia("(prefers-reduced-motion: reduce)");
setInterval(() => {
  if (!calm.matches && document.documentElement.classList.contains("evil-mode")) drawStatic();
}, 80);

})();