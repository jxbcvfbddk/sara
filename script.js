const CONFIG = {
  recipientName: "Sara",
  senderName: "Yours always",
};

const params = new URLSearchParams(window.location.search);
const recipient = params.get("to") || CONFIG.recipientName;
const sender = params.get("from") || CONFIG.senderName;

document.title = `For ${recipient} ♡`;
document.getElementById("greetingText").innerHTML =
  `Happy new year <span class="name-highlight">my ${escapeHtml(recipient)}!!!</span>`;
document.getElementById("noteGreeting").textContent = `Dear ${recipient},`;
document.getElementById("noteSender").textContent = sender;

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => {
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return map[ch];
  });
}

const screens = {
  intro: document.getElementById("screen-intro"),
  hehe: document.getElementById("screen-hehe"),
  gift: document.getElementById("screen-gift"),
  camera: document.getElementById("screen-camera"),
  polaroid: document.getElementById("screen-polaroid"),
  envelope: document.getElementById("screen-envelope"),
  note: document.getElementById("screen-note"),
};

const dotOrder = ["intro", "gift", "camera", "polaroid", "envelope", "note"];
const dots = Array.from(document.querySelectorAll(".dot"));
const progressCount = document.getElementById("progressCount");
const flashOverlay = document.getElementById("flashOverlay");
const confettiLayer = document.getElementById("confettiLayer");
const envelopeBtn = document.getElementById("btnEnvelope");
const polaroidFrame = document.getElementById("polaroidFrame");
const polaroidCard = document.getElementById("polaroidCard");
const polaroidWrap = document.getElementById("polaroidWrap");
const noteCard = document.getElementById("noteCard");
const noteBodyEl = document.getElementById("noteBody");
const fullNoteText = noteBodyEl.textContent.replace(/\s+/g, " ").trim();

let typewriterTimer = null;

function updateProgress(key) {
  const mapped = key === "hehe" ? "intro" : key;
  const activeIdx = dotOrder.indexOf(mapped);
  dots.forEach((dot, idx) => {
    dot.classList.toggle("active", idx === activeIdx);
    dot.classList.toggle("done", idx < activeIdx);
  });
  progressCount.textContent = `0${activeIdx + 1} / 0${dotOrder.length}`;
}

function showScreen(key) {
  Object.values(screens).forEach((el) => el.classList.remove("active"));
  const target = screens[key];
  void target.offsetWidth;
  target.classList.add("active");
  updateProgress(key);

  if (key === "polaroid") {
    polaroidFrame.classList.remove("developing");
    void polaroidFrame.offsetWidth;
    polaroidFrame.classList.add("developing");
  }

  if (key === "note") {
    startTypewriter();
  } else {
    clearInterval(typewriterTimer);
  }
}

function startTypewriter() {
  clearInterval(typewriterTimer);
  noteBodyEl.textContent = "";
  let i = 0;
  typewriterTimer = setInterval(() => {
    i += 2;
    noteBodyEl.textContent = fullNoteText.slice(0, i);
    if (i >= fullNoteText.length) {
      noteBodyEl.textContent = fullNoteText;
      clearInterval(typewriterTimer);
    }
  }, 20);
}

// Tapping the note finishes the typewriter immediately
noteCard.addEventListener("click", () => {
  if (noteBodyEl.textContent.length < fullNoteText.length) {
    clearInterval(typewriterTimer);
    noteBodyEl.textContent = fullNoteText;
  }
});

function spawnConfetti(count = 34, originX = window.innerWidth / 2, originY = window.innerHeight * 0.5) {
  const shapes = ["♡", "✦", "✿", "♥", "✧"];
  const colors = ["#e3426e", "#ff7aa2", "#d99f59", "#f48fb1", "#f06292"];

  for (let i = 0; i < count; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.textContent = shapes[i % shapes.length];
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
    const dist = 65 + Math.random() * 145;
    piece.style.left = `${originX}px`;
    piece.style.top = `${originY}px`;
    piece.style.color = colors[i % colors.length];
    piece.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    piece.style.setProperty("--dy", `${Math.sin(angle) * dist - 28}px`);
    piece.style.setProperty("--rot", `${Math.round((Math.random() - 0.5) * 420)}deg`);
    confettiLayer.appendChild(piece);
    setTimeout(() => piece.remove(), 1400);
  }
}

function triggerFlashAndReveal() {
  flashOverlay.classList.remove("active");
  void flashOverlay.offsetWidth;
  flashOverlay.classList.add("active");
  setTimeout(() => showScreen("polaroid"), 180);
}

function replayAll() {
  envelopeBtn.classList.remove("opening");
  showScreen("intro");
}

// Interactive whisper click pops tiny hearts
document.querySelectorAll(".whisper").forEach((el) => {
  el.addEventListener("click", (e) => {
    e.stopPropagation();
    const rect = el.getBoundingClientRect();
    spawnConfetti(10, rect.left + rect.width / 2, rect.top + rect.height / 2);
  });
});

// Clicking empty background gives a tiny heart pop
document.body.addEventListener("click", (e) => {
  if (e.target === document.body || e.target.classList.contains("love-whispers")) {
    spawnConfetti(7, e.clientX, e.clientY);
  }
});

// Interactive 3D tilt on Polaroid
polaroidWrap.addEventListener("pointermove", (e) => {
  const rect = polaroidWrap.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width - 0.5;
  const y = (e.clientY - rect.top) / rect.height - 0.5;
  polaroidCard.style.transform = `rotateX(${-y * 12}deg) rotateY(${x * 12}deg) rotate(-1deg)`;
});

polaroidWrap.addEventListener("pointerleave", () => {
  polaroidCard.style.transform = "rotate(-1.5deg)";
});

// Button wiring
document.getElementById("btnYes").addEventListener("click", () => showScreen("gift"));
document.getElementById("btnNo").addEventListener("click", () => showScreen("hehe"));
document.getElementById("btnNext").addEventListener("click", () => showScreen("gift"));

document.getElementById("btnGift").addEventListener("click", (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  spawnConfetti(36, rect.left + rect.width / 2, rect.top + rect.height / 2);
  setTimeout(() => showScreen("camera"), 420);
});

document.getElementById("btnCamera").addEventListener("click", triggerFlashAndReveal);
document.getElementById("btnSecretNote").addEventListener("click", () => showScreen("envelope"));

envelopeBtn.addEventListener("click", () => {
  envelopeBtn.classList.add("opening");
  const rect = envelopeBtn.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;
  setTimeout(() => launchFlowerCanopy(originX, originY), 260);
});

document.getElementById("btnSendLove").addEventListener("click", (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  spawnConfetti(42, rect.left + rect.width / 2, rect.top + rect.height / 2);
});

document.getElementById("btnReplayEnvelope").addEventListener("click", replayAll);
document.getElementById("btnReplayNote").addEventListener("click", replayAll);

// Full-screen Blooming Flower Canopy (triggered when opening the pink envelope)
const flowerOverlay = document.getElementById("flowerOverlay");
const flowerCanvas = document.getElementById("flowerCanvas");
const btnFlowerReveal = document.getElementById("btnFlowerReveal");
let flowerAnimId = null;

function drawPainterlyFlower(ctx, f) {
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(f.rot);
  ctx.scale(f.scale, f.scale);

  const layers = f.kind === "rose" ? 3 : 2;
  for (let l = 0; l < layers; l++) {
    const count = f.petals - l * 2;
    const radius = f.size * (1 - l * 0.28);
    const petalW = radius * (f.kind === "dahlia" ? 0.44 : 0.7);
    const shade = l === 0 ? f.outerColor : f.innerColor;

    for (let p = 0; p < count; p++) {
      const a = (Math.PI * 2 * p) / count + l * 0.36;
      ctx.save();
      ctx.rotate(a);
      const grad = ctx.createRadialGradient(0, -radius * 0.35, radius * 0.1, 0, -radius * 0.5, radius);
      grad.addColorStop(0, f.coreShade);
      grad.addColorStop(0.55, shade);
      grad.addColorStop(1, f.edgeColor);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-petalW, -radius * 0.35, -petalW * 0.85, -radius * 1.05, 0, -radius);
      ctx.bezierCurveTo(petalW * 0.85, -radius * 1.05, petalW, -radius * 0.35, 0, 0);
      ctx.fill();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.restore();
    }
  }

  if (f.kind !== "rose") {
    ctx.fillStyle = f.centerColor;
    ctx.beginPath();
    ctx.arc(0, 0, f.size * 0.17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffe680";
    for (let s = 0; s < 8; s++) {
      const sa = (Math.PI * 2 * s) / 8;
      ctx.beginPath();
      ctx.arc(Math.cos(sa) * f.size * 0.21, Math.sin(sa) * f.size * 0.21, f.size * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function launchFlowerCanopy(originX, originY) {
  cancelAnimationFrame(flowerAnimId);
  btnFlowerReveal.classList.remove("visible");
  flowerOverlay.classList.remove("fading");
  flowerOverlay.classList.add("active");

  const w = (flowerCanvas.width = window.innerWidth);
  const h = (flowerCanvas.height = window.innerHeight);
  const ctx = flowerCanvas.getContext("2d");
  const maxDist = Math.hypot(Math.max(originX, w - originX), Math.max(originY, h - originY)) + 120;

  const palettes = [
    { outerColor: "#c8233a", innerColor: "#e1354f", edgeColor: "#941024", coreShade: "#f46c80", centerColor: "#f3b73f" },
    { outerColor: "#e64a6c", innerColor: "#f36c8a", edgeColor: "#bf2648", coreShade: "#ffa0b6", centerColor: "#f7c752" },
    { outerColor: "#f6a5bc", innerColor: "#fcc2d2", edgeColor: "#df7696", coreShade: "#ffe5ed", centerColor: "#f5c249" },
    { outerColor: "#fff8f0", innerColor: "#fffdfb", edgeColor: "#f0d7ce", coreShade: "#ffe7da", centerColor: "#e6b44c" },
    { outerColor: "#d62d48", innerColor: "#eb4e68", edgeColor: "#780e20", coreShade: "#411722", centerColor: "#2a1017" },
  ];
  const kinds = ["camellia", "rose", "dahlia"];

  const flowers = [];
  const total = 165;
  for (let i = 0; i < total; i++) {
    const progress = i / total;
    const dist = progress < 0.14 ? Math.random() * 58 : Math.pow(progress, 0.8) * maxDist;
    const angle = i * 2.39996 + (Math.random() - 0.5) * 0.45;
    const pal = palettes[i % palettes.length];
    flowers.push({
      sx: originX,
      sy: originY,
      tx: originX + Math.cos(angle) * dist,
      ty: originY + Math.sin(angle) * dist,
      x: originX,
      y: originY,
      size: 50 + Math.random() * 62,
      petals: 7 + (i % 4),
      kind: kinds[i % kinds.length],
      rot: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.32,
      scale: 0.01,
      delay: progress * 560,
      duration: 640 + Math.random() * 300,
      ...pal,
    });
  }

  const start = performance.now();
  let revealShown = false;

  function frame(now) {
    const elapsed = now - start;
    ctx.clearRect(0, 0, w, h);

    if (elapsed > 480) {
      const mistAlpha = Math.min(0.48, ((elapsed - 480) / 760) * 0.48);
      ctx.fillStyle = `rgba(255, 224, 232, ${mistAlpha})`;
      ctx.fillRect(0, 0, w, h);
    }

    for (let i = 0; i < flowers.length; i++) {
      const f = flowers[i];
      const tRaw = (elapsed - f.delay) / f.duration;
      if (tRaw <= 0) continue;
      const t = Math.min(1, tRaw);
      const ease = 1 - Math.pow(1 - t, 3);
      f.x = f.sx + (f.tx - f.sx) * ease;
      f.y = f.sy + (f.ty - f.sy) * ease;
      f.scale = 0.05 + 0.95 * ease;
      f.rot += f.spin * 0.016;
      drawPainterlyFlower(ctx, f);
    }

    if (elapsed > 1120 && !revealShown) {
      revealShown = true;
      btnFlowerReveal.classList.add("visible");
    }

    if (elapsed < 1750) {
      flowerAnimId = requestAnimationFrame(frame);
    }
  }

  flowerAnimId = requestAnimationFrame(frame);
}

btnFlowerReveal.addEventListener("click", () => {
  btnFlowerReveal.classList.remove("visible");
  showScreen("note");
  flowerOverlay.classList.add("fading");
  setTimeout(() => {
    flowerOverlay.classList.remove("active", "fading");
  }, 880);
});

// Ambient floating hearts, petals & sparkles canvas
(function initAmbientCanvas() {
  const canvas = document.getElementById("ambientCanvas");
  const ctx = canvas.getContext("2d");
  let particles = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticle(randomY = true) {
    const glyphs = ["♡", "✦", "✿", "·"];
    return {
      x: Math.random() * canvas.width,
      y: randomY ? Math.random() * canvas.height : canvas.height + 24,
      size: 8 + Math.random() * 11,
      speedY: 0.25 + Math.random() * 0.45,
      drift: (Math.random() - 0.5) * 0.35,
      alpha: 0.16 + Math.random() * 0.28,
      char: glyphs[Math.floor(Math.random() * glyphs.length)],
      color: Math.random() > 0.35 ? "#e3426e" : "#d99f59",
    };
  }

  function setup() {
    resize();
    particles = Array.from({ length: 28 }, () => createParticle(true));
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.y -= p.speedY;
      p.x += p.drift;
      if (p.y < -28) particles[i] = createParticle(false);
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.font = `${p.size}px sans-serif`;
      ctx.fillText(p.char, p.x, p.y);
      ctx.restore();
    }
    requestAnimationFrame(tick);
  }

  window.addEventListener("resize", resize);
  setup();
  tick();
})();
