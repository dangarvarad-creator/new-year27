const app = document.getElementById("app");
let timer, slide = 0, party = false, popping = false;
const popped = new Set();
function show(html, fireworks = false) {
  clearInterval(timer);
  clearTimeout(timer);
  popping = false;
  party = fireworks;
  app.innerHTML = `<section>${html}</section>`;
  scrollTo(0, 0);
}
const btn = (label, fn) => `<button onclick="${fn}">${label}</button>`;

// SECTION 01: Invitation
function invite() {
  show(`<div class="card"><p>For ${CONFIG.name}</p><p>You are invited</p><h1>One minute to midnight</h1>
  <div class="clock"><b>XII</b><b>III</b><b>VI</b><b>IX</b></div><p>A little celebration for 2027, made especially for you.</p>${btn("Begin the experience", "countdown()")}</div>`);
}
// SECTION 02: Countdown
function countdown() {
  let n = 10;
  const draw = () => app.innerHTML = `<section><div class="count">${n}</div></section>`;
  show(""); draw();
  timer = setInterval(() => --n > 0 ? draw() : celebrate(), 1000);
}
// SECTION 03
function celebrate() {
  show(`<p>Cheers to a New Year</p><h1 class="big">HAPPY NEW YEAR 2027</h1><p>${CONFIG.newYear}</p>${btn("See our memories", "memories()")}<div class="city"></div>`, true);
}
// SECTION 04: 5 videos (naam js/config.js mein). Video na mile to filename dikhega
function memories() {
  const m = CONFIG.memories[slide];
  show(`<h2>Your 2026, in moments</h2><p>Some moments become memories that stay forever.</p>
  <figure><div class="photo"><span>Add ${m.src}</span><video src="${m.src}" controls playsinline preload="metadata" onerror="this.remove()"></video></div><figcaption>${m.caption}</figcaption></figure>
  <div>${btn("Previous", "move(-1)")} ${btn("Next", "move(1)")}</div>
  <div class="dots">${CONFIG.memories.map((_, i) => `<button aria-label="Video ${i + 1}" onclick="slide=${i};memories()" class="${i == slide ? "on" : ""}"></button>`).join("")}</div>${btn("To the next", "wishes()")}`);
}
function move(d) { slide = (slide + d + 5) % 5; memories(); }
// SECTION 05: 4 balloons, each pops with confetti and opens its own wish page
function wishes() {
  const allDone = popped.size === CONFIG.wishes.length;
  const subtitle = allDone
    ? "All 4 wishes opened! Tap any balloon to read again."
    : "Tap a balloon to pop it";
  show(`<h2>Four wishes for your 2027</h2><p>${subtitle}</p><div class="balloons">${CONFIG.wishes.map((w, i) =>
    `<button class="balloon${popped.has(i) ? " popped" : ""}" onclick="popBalloon(${i}, this)">${w[0]}</button>`).join("")}</div><button class="${allDone ? "btn-ready" : ""}" onclick="envelope()">One last thing...</button>`);
}
function popBalloon(i, el) {
  if (popping) return;
  popping = true;
  const rect = el.getBoundingClientRect();
  spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 85);
  popped.add(i);
  el.classList.remove("popped");
  el.classList.add("popping");
  timer = setTimeout(() => wishPage(i), 680);
}
function wishPage(i) {
  const w = CONFIG.wishes[i];
  const allDone = popped.size === CONFIG.wishes.length;
  const nextBtn = allDone ? btn("One last thing...", "envelope()") : "";
  show(`<article class="wish-card"><span class="wish-num">Wish 0${i + 1} / 04</span><h2>${w[0]}</h2><hr><p class="wish-text">${w[1]}</p></article><div class="wish-actions">${btn("← Back to balloons", "wishes()")} ${nextBtn}</div>`);
}
// SECTION 06: Clickable envelope (no button), phir 2 pages
function envelope() {
  show(`<h2>A little something for you, ${CONFIG.name}</h2><p>Before we step into another year, there are a few things I wanted to tell you.</p>
  <p class="env-hint" id="env-hint">Open your envelope</p>
  <div class="env" id="env" role="button" tabindex="0" aria-label="Open your envelope" onclick="openEnv()" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openEnv()}"><div class="note">For ${CONFIG.name}</div><div class="pocket"></div><div class="flap"></div><div class="seal">V</div></div>`);
}
function openEnv() {
  const e = document.getElementById("env");
  if (!e || e.classList.contains("open")) return;
  const hint = document.getElementById("env-hint");
  if (hint) hint.classList.add("hide");
  e.classList.add("open");
  timer = setTimeout(() => page(0), 1900);
}
function page(i) {
  const p = LETTER[i];
  const end = i == 0
    ? `<p>There's a little more I want to say...</p>${btn("Turn the page →", "turn(1)")}`
    : `<p>Two pages, countless feelings. One beautiful friendship.</p>${btn("← Back to page 01", "turn(0)")} ${btn("Finish reading", "finale()")}`;
  show(`<article class="paper"><h2>${p.title}</h2><hr>${p.text.split("\n\n").map(t => `<p>${t}</p>`).join("")}<small>0${i + 1} / 02</small></article>${end}`);
}
// Page palatne ka animation
function turn(i) {
  const paper = document.querySelector(".paper");
  if (paper.classList.contains("out")) return;
  paper.classList.add("out");
  timer = setTimeout(() => page(i), 600);
}
// SECTION 07
function finale() {
  show(`<h1 class="big">Welcome, 2027</h1><h2>A New Year. New Dreams. Beautiful Memories.</h2><p>${CONFIG.final[0]}</p><p>${CONFIG.final[1]}</p><p class="count small">Happy New Year 2027!</p>${btn("Replay the experience", "slide=0;popped.clear();invite()")}<div class="city"></div>`, true);
}

// Stars, fireworks aur colorful confetti
const c = document.getElementById("sky"), x = c.getContext("2d");
let stars = [], sparks = [], confetti = [];
const CONFETTI_COLORS = ["#ff5e7e", "#ffd166", "#06d6a0", "#4cc9f0", "#f77f00", "#c77dff", "#ffe66d", "#ff85a1", "#72efdd", "#fff6e3"];
function spawnConfetti(px, py, count = 80) {
  for (let k = 0; k < count; k++) {
    const a = Math.random() * Math.PI * 2;
    const speed = 2.5 + Math.random() * 7.5;
    confetti.push({
      x: px,
      y: py,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - (2.2 + Math.random() * 3),
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - .5) * .28,
      wobble: Math.random() * Math.PI * 2,
      shape: Math.random() < .25 ? "circle" : "rect",
      life: 130 + (Math.random() * 55 | 0),
      maxLife: 185,
      col: CONFETTI_COLORS[Math.random() * CONFETTI_COLORS.length | 0]
    });
  }
}
const dust = Array.from({ length: 35 }, () => [Math.random(), Math.random(), 1 + Math.random() * 2]);
function size() {
  c.width = innerWidth; c.height = innerHeight;
  stars = Array.from({ length: 110 }, () => [Math.random() * c.width, Math.random() * c.height, Math.random() * 6]);
}
addEventListener("resize", size); size();
(function loop(t = 0) {
  x.clearRect(0, 0, c.width, c.height);
  for (const s of stars) { x.fillStyle = `rgba(255,240,200,${.4 + .4 * Math.sin(t / 700 + s[2])})`; x.fillRect(s[0], s[1], 2, 2); }
  for (const d of dust) {
    d[1] = (d[1] - d[2] * .0004 + 1) % 1;
    x.fillStyle = "rgba(246,205,111,.45)"; x.beginPath(); x.arc(d[0] * c.width, d[1] * c.height, d[2], 0, 7); x.fill();
  }
  if (party && Math.random() < .05) {
    const px = Math.random() * c.width, py = Math.random() * c.height * .5, col = ["#ffd36b", "#c9a7ff", "#fff3d6"][Math.random() * 3 | 0];
    for (let k = 0; k < 40; k++) { const a = k / 40 * 6.283, v = 1 + Math.random() * 2; sparks.push({ x: px, y: py, dx: Math.cos(a) * v, dy: Math.sin(a) * v, l: 70, col }); }
  }
  sparks = sparks.filter(p => p.l-- > 0);
  for (const p of sparks) { p.x += p.dx; p.y += p.dy; p.dy += .025; x.globalAlpha = p.l / 70; x.fillStyle = p.col; x.fillRect(p.x, p.y, 3, 3); }
  confetti = confetti.filter(p => p.life-- > 0 && p.y < c.height + 40);
  for (const p of confetti) {
    p.vx *= .985;
    p.vy = p.vy * .99 + .14;
    p.x += p.vx + Math.sin(t / 180 + p.wobble) * .7;
    p.y += p.vy;
    p.rot += p.vrot;
    x.save();
    x.globalAlpha = Math.min(1, p.life / 45);
    x.translate(p.x, p.y);
    x.rotate(p.rot);
    x.fillStyle = p.col;
    if (p.shape === "circle") { x.beginPath(); x.arc(0, 0, p.h * .65, 0, Math.PI * 2); x.fill(); }
    else { x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
    x.restore();
  }
  x.globalAlpha = 1;
  requestAnimationFrame(loop);
})();
invite();
