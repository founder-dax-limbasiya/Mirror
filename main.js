// ── Webcam Setup ─────────────────────────────────────────────
const cam = document.querySelector(".cam");

navigator.mediaDevices
  .getUserMedia({ video: { facingMode: "user" } })
  .then((stream) => {
    cam.srcObject = stream;
    cam.play();
  })
  .catch((err) => console.log("Camera error:", err));

// ── Compliments (auto-show when face detected) ────────────────
const compliments = [
  "you look stunning today 🌸",
  "that smile could light up a room ✨",
  "you're genuinely beautiful 💕",
  "the most gorgeous person I know 🌹",
  "your eyes are everything 💫",
  "you make the world prettier 🩷",
  "effortlessly radiant, as always 💖",
  "you are so so lovely 🌷",
  "perfection is looking right at you 💗",
  "you glow differently 🌟",
];

const complimentEl = document.getElementById("complimentText");
let complimentIndex = 0;
let complimentInterval = null;
let faceVisible = false;

function showNextCompliment() {
  complimentEl.classList.remove("show-compliment");
  setTimeout(() => {
    complimentEl.textContent = compliments[complimentIndex];
    complimentIndex = (complimentIndex + 1) % compliments.length;
    complimentEl.classList.add("show-compliment");
  }, 300);
}

function onFaceFound() {
  if (faceVisible) return;
  faceVisible = true;
  showNextCompliment();
  complimentInterval = setInterval(showNextCompliment, 3500);
}

function onFaceLost() {
  if (!faceVisible) return;
  faceVisible = false;
  clearInterval(complimentInterval);
  complimentEl.classList.remove("show-compliment");
}

// ── Face Detection ────────────────────────────────────────────
// Try native FaceDetector API first; fall back to canvas heuristic
cam.addEventListener("play", () => {
  if ("FaceDetector" in window) {
    // ── Native FaceDetector (Chrome with flag / Android) ──────
    const detector = new FaceDetector({ fastMode: true, maxDetectedFaces: 1 });

    async function detectLoop() {
      if (cam.readyState < 2) { requestAnimationFrame(detectLoop); return; }
      try {
        const faces = await detector.detect(cam);
        faces.length > 0 ? onFaceFound() : onFaceLost();
      } catch (_) { }
      setTimeout(detectLoop, 400);
    }
    detectLoop();

  } else {
    // ── Canvas skin-tone heuristic fallback ───────────────────
    const offscreen = document.createElement("canvas");
    offscreen.width = 80;
    offscreen.height = 60;
    const octx = offscreen.getContext("2d", { willReadFrequently: true });

    function skinPixelRatio() {
      octx.drawImage(cam, 0, 0, 80, 60);
      const { data } = octx.getImageData(0, 0, 80, 60);
      let skin = 0, total = data.length / 4;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        // Broad skin-tone range (works across many skin tones)
        if (r > 60 && g > 30 && b > 15 &&
          r > g && r > b &&
          Math.abs(r - g) > 10 &&
          r - b > 10 && r < 250) skin++;
      }
      return skin / total;
    }

    setInterval(() => {
      if (cam.readyState < 2) return;
      skinPixelRatio() > 0.06 ? onFaceFound() : onFaceLost();
    }, 500);
  }
});


// ── Floating Hearts Background ────────────────────────────────
const heartsBg = document.getElementById("heartsBg");
const heartEmojis = ["💕", "💗", "💖", "💓", "🌸", "✨", "💝", "🩷"];

function createFloatingHeart() {
  const heart = document.createElement("span");
  heart.classList.add("floating-heart");
  heart.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];

  const size = 0.9 + Math.random() * 1.2;
  const left = Math.random() * 100;
  const duration = 7 + Math.random() * 9;
  const delay = Math.random() * 5;

  heart.style.cssText = `
    left: ${left}%;
    font-size: ${size}rem;
    animation-duration: ${duration}s;
    animation-delay: ${delay}s;
  `;

  heartsBg.appendChild(heart);

  // Remove after animation completes
  setTimeout(() => heart.remove(), (duration + delay) * 1000);
}

// Spawn hearts continuously
setInterval(createFloatingHeart, 600);
// Initial burst
for (let i = 0; i < 10; i++) createFloatingHeart();

// ── Sparkle Canvas ────────────────────────────────────────────
const canvas = document.getElementById("sparkleCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener("resize", () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});

const sparkles = [];

class Sparkle {
  constructor(x, y, burst = false) {
    this.x = x ?? Math.random() * canvas.width;
    this.y = y ?? Math.random() * canvas.height;
    this.size = burst ? 2 + Math.random() * 4 : 0.5 + Math.random() * 2;
    this.alpha = burst ? 1 : Math.random() * 0.6 + 0.2;
    this.decay = burst ? 0.025 : 0.005 + Math.random() * 0.008;
    this.vx = burst ? (Math.random() - 0.5) * 5 : (Math.random() - 0.5) * 0.3;
    this.vy = burst ? (Math.random() - 0.5) * 5 - 1 : (Math.random() - 0.5) * 0.3;
    this.color = burst
      ? `hsl(${330 + Math.random() * 40}, 100%, ${70 + Math.random() * 20}%)`
      : `hsl(${300 + Math.random() * 60}, 80%, 80%)`;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.alpha -= this.decay;
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.alpha);
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 8;
    ctx.shadowColor = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Ambient sparkles
function spawnAmbientSparkle() {
  if (sparkles.length < 80) {
    sparkles.push(new Sparkle());
  }
}
setInterval(spawnAmbientSparkle, 120);

function animateSparkles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = sparkles.length - 1; i >= 0; i--) {
    sparkles[i].update();
    sparkles[i].draw();
    if (sparkles[i].alpha <= 0) sparkles.splice(i, 1);
  }
  requestAnimationFrame(animateSparkles);
}
animateSparkles();

// ── Heart Burst on Click ──────────────────────────────────────
const btn = document.getElementById("mirrorBtn");
const heartBurst = document.getElementById("heartBurst");
const hintText = document.getElementById("hintText");
const messageModal = document.getElementById("messageModal");
const modalClose = document.getElementById("modalClose");

const burstEmojis = ["💕", "💗", "💖", "💓", "🌸", "💝", "✨", "🩷"];
let expanded = false;
let postExpandClicks = 0;

function triggerHeartBurst() {
  const count = 12;
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.classList.add("burst-heart");
    el.textContent = burstEmojis[Math.floor(Math.random() * burstEmojis.length)];

    const angle = (i / count) * 360;
    const dist = 80 + Math.random() * 60;
    const rad = (angle * Math.PI) / 180;
    const tx = Math.cos(rad) * dist;
    const ty = Math.sin(rad) * dist;
    const rot = (Math.random() - 0.5) * 60 + "deg";

    el.style.setProperty("--tx", tx + "px");
    el.style.setProperty("--ty", ty + "px");
    el.style.setProperty("--rot", rot);
    el.style.animationDelay = Math.random() * 0.15 + "s";

    heartBurst.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  // Sparkle burst at button center
  const rect = btn.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  for (let i = 0; i < 40; i++) {
    sparkles.push(new Sparkle(cx, cy, true));
  }
}

btn.addEventListener("click", () => {
  if (!expanded) {
    // First click — expand into mirror
    expanded = true;
    btn.classList.add("expanded");
    hintText.textContent = "look into the mirror 💕";
    return;
  }

  // Mirror is expanded — heart burst on tap
  postExpandClicks++;
  triggerHeartBurst();

  // Show the sweet message after a few taps
  if (postExpandClicks >= 3) {
    setTimeout(() => {
      messageModal.classList.add("visible");
    }, 600);
  }
});



modalClose.addEventListener("click", () => {
  messageModal.classList.remove("visible");
  hintText.textContent = "tap again for another surprise 💕";
  postExpandClicks = 0;
});

// ── Ring Light Toggle ─────────────────────────────────────────
const mirrorWrap = document.getElementById("mirrorWrap");
const ringToggle = document.getElementById("ringToggle");
let ringOn = false;

ringToggle.addEventListener("click", () => {
  ringOn = !ringOn;
  mirrorWrap.classList.toggle("ring-on", ringOn);
  ringToggle.classList.toggle("active", ringOn);
  ringToggle.querySelector(".ring-label").textContent = ringOn ? "Ring Light ON" : "Ring Light";
});

// Also mark wrap as expanded when mirror expands (for correct border-radius)
const origBtnClick = btn.onclick;
btn.addEventListener("click", () => {
  if (!mirrorWrap.classList.contains("expanded-wrap") && btn.classList.contains("expanded")) {
    mirrorWrap.classList.add("expanded-wrap");
  }
});
