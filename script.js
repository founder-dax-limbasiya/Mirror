// ═══════════════════════════════════════════════════════════════════════════
// WEBCAM SETUP
// ═══════════════════════════════════════════════════════════════════════════
const video = document.getElementById('mirrorVideo');
const mirrorBtn = document.getElementById('mirrorBtn');

// Request camera with proper error handling and permissions
async function initCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: 'user',
        width: { ideal: 1280 },
        height: { ideal: 720 }
      },
      audio: false
    });
    video.srcObject = stream;
    video.onloadedmetadata = () => {
      video.play().catch(err => console.error('Play error:', err));
    };
  } catch (err) {
    console.error('Camera error:', err);
    alert('Camera access is required for this app to work. Please allow camera permissions.');
  }
}

// Initialize camera on page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initCamera);
} else {
  initCamera();
}

// ════════════════════════════════════════════════════════════��══════════════
// COMPLIMENTS & FACE DETECTION
// ═══════════════════════════════════════════════════════════════════════════
const compliments = [
  'you look stunning today 🌸',
  'that smile could light up a room ✨',
  'you\'re genuinely beautiful 💕',
  'the most gorgeous person I know 🌹',
  'your eyes are everything 💫',
  'you make the world prettier 🩷',
  'effortlessly radiant, as always 💖',
  'you are so so lovely 🌷',
  'perfection is looking right at you 💗',
  'you glow differently 🌟',
];

const complimentEl = document.getElementById('complimentText');
let complimentIndex = 0;
let complimentInterval = null;
let faceDetected = false;
let mirrorExpanded = false;

function showNextCompliment() {
  complimentEl.classList.remove('show');
  setTimeout(() => {
    complimentEl.textContent = compliments[complimentIndex];
    complimentIndex = (complimentIndex + 1) % compliments.length;
    complimentEl.classList.add('show');
  }, 300);
}

function onFaceDetected() {
  if (faceDetected || !mirrorExpanded) return;
  faceDetected = true;
  showNextCompliment();
  complimentInterval = setInterval(showNextCompliment, 3500);
}

function onFaceLost() {
  if (!faceDetected) return;
  faceDetected = false;
  clearInterval(complimentInterval);
  complimentEl.classList.remove('show');
}

// ─────────────────────────────────────────────────────────────────────────
// Face Detection: Native API or Canvas Fallback
// ─────────────────────────────────────────────────────────────────────────
video.addEventListener('play', () => {
  if ('FaceDetector' in window) {
    // Native FaceDetector API (Chrome, Android)
    const detector = new FaceDetector({ fastMode: true, maxDetectedFaces: 1 });

    async function detectLoop() {
      if (video.readyState < 2) {
        requestAnimationFrame(detectLoop);
        return;
      }
      try {
        const faces = await detector.detect(video);
        faces.length > 0 ? onFaceDetected() : onFaceLost();
      } catch (_) {}
      setTimeout(detectLoop, 400);
    }

    detectLoop();
  } else {
    // Fallback: Canvas-based skin tone detection
    const canvas = document.createElement('canvas');
    canvas.width = 80;
    canvas.height = 60;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    function skinToneRatio() {
      try {
        ctx.drawImage(video, 0, 0, 80, 60);
        const { data } = ctx.getImageData(0, 0, 80, 60);
        let skinPixels = 0;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2];
          // Broad skin tone detection
          if (r > 60 && g > 30 && b > 15 &&
              r > g && r > b &&
              Math.abs(r - g) > 10 &&
              r - b > 10 && r < 250) {
            skinPixels++;
          }
        }
        return skinPixels / (data.length / 4);
      } catch (e) {
        return 0;
      }
    }

    setInterval(() => {
      if (video.readyState < 2) return;
      skinToneRatio() > 0.06 ? onFaceDetected() : onFaceLost();
    }, 500);
  }
});

// ════════════════════════════════════════════════════════════════���══════════
// FLOATING HEARTS BACKGROUND
// ═══════════════════════════════════════════════════════════════════════════
const heartsBg = document.getElementById('heartsBg');
const heartEmojis = ['💕', '💗', '💖', '💓', '🌸', '✨', '💝', '🩷'];

function createFloatingHeart() {
  const heart = document.createElement('span');
  heart.classList.add('floating-heart');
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
  setTimeout(() => heart.remove(), (duration + delay) * 1000);
}

// Spawn hearts continuously
setInterval(createFloatingHeart, 600);
for (let i = 0; i < 10; i++) createFloatingHeart();

// ═══════════════════════════════════════════════════════════════════════════
// SPARKLE CANVAS ANIMATION
// ═══════════════════════════════════════════════════════════════════════════
const sparkleCanvas = document.getElementById('sparkleCanvas');
const ctx = sparkleCanvas.getContext('2d');

sparkleCanvas.width = window.innerWidth;
sparkleCanvas.height = window.innerHeight;

window.addEventListener('resize', () => {
  sparkleCanvas.width = window.innerWidth;
  sparkleCanvas.height = window.innerHeight;
});

const sparkles = [];

class Sparkle {
  constructor(x, y, burst = false) {
    this.x = x ?? Math.random() * sparkleCanvas.width;
    this.y = y ?? Math.random() * sparkleCanvas.height;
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

function spawnAmbientSparkle() {
  if (sparkles.length < 80) {
    sparkles.push(new Sparkle());
  }
}

setInterval(spawnAmbientSparkle, 120);

function animateSparkles() {
  ctx.clearRect(0, 0, sparkleCanvas.width, sparkleCanvas.height);
  for (let i = sparkles.length - 1; i >= 0; i--) {
    sparkles[i].update();
    sparkles[i].draw();
    if (sparkles[i].alpha <= 0) sparkles.splice(i, 1);
  }
  requestAnimationFrame(animateSparkles);
}

animateSparkles();

// ═══════════════════════════════════════════════════════════════════════════
// HEART BURST EFFECT
// ═══════════════════════════════════════════════════════════════════════════
const burstEmojis = ['💕', '💗', '💖', '💓', '🌸', '💝', '✨', '🩷'];

function triggerHeartBurst() {
  const count = 12;
  const heartBurst = document.getElementById('heartBurst');

  for (let i = 0; i < count; i++) {
    const heart = document.createElement('span');
    heart.classList.add('burst-heart');
    heart.textContent = burstEmojis[Math.floor(Math.random() * burstEmojis.length)];

    const angle = (i / count) * 360;
    const dist = 80 + Math.random() * 60;
    const rad = (angle * Math.PI) / 180;
    const tx = Math.cos(rad) * dist;
    const ty = Math.sin(rad) * dist;
    const rot = (Math.random() - 0.5) * 60 + 'deg';

    heart.style.setProperty('--tx', tx + 'px');
    heart.style.setProperty('--ty', ty + 'px');
    heart.style.setProperty('--rot', rot);
    heart.style.animationDelay = Math.random() * 0.15 + 's';

    heartBurst.appendChild(heart);
    setTimeout(() => heart.remove(), 1000);
  }

  // Sparkle burst at button center
  const rect = mirrorBtn.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  for (let i = 0; i < 40; i++) {
    sparkles.push(new Sparkle(cx, cy, true));
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// MIRROR BUTTON & INTERACTION
// ═══════════════════════════════════════════════════════════════════════════
const mirrorWrap = document.getElementById('mirrorWrap');
const hintText = document.getElementById('hintText');
const messageModal = document.getElementById('messageModal');
const modalClose = document.getElementById('modalClose');

let postExpandClicks = 0;

mirrorBtn.addEventListener('click', (e) => {
  e.stopPropagation();

  if (!mirrorExpanded) {
    // First click: expand mirror
    mirrorExpanded = true;
    mirrorBtn.classList.add('expanded');
    mirrorWrap.classList.add('expanded-wrap');
    hintText.textContent = 'look into the mirror 💕';
    return;
  }

  // Mirror expanded: heart burst on tap
  postExpandClicks++;
  triggerHeartBurst();

  // Show message after 3 taps
  if (postExpandClicks >= 3) {
    setTimeout(() => {
      messageModal.classList.add('visible');
    }, 600);
  }
});

modalClose.addEventListener('click', () => {
  messageModal.classList.remove('visible');
  hintText.textContent = 'tap again for another surprise 💕';
  postExpandClicks = 0;
});

// ═══════════════════════════════════════════════════════════════════════════
// RING LIGHT TOGGLE
// ═══════════════════════════════════════════════════════════════════════════
const ringToggle = document.getElementById('ringToggle');
let ringOn = false;

ringToggle.addEventListener('click', (e) => {
  e.stopPropagation();
  ringOn = !ringOn;
  mirrorWrap.classList.toggle('ring-on', ringOn);
  ringToggle.classList.toggle('active', ringOn);
  ringToggle.querySelector('.ring-label').textContent = ringOn ? 'Ring Light ON' : 'Ring Light';
});