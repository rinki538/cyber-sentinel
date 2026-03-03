const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const scoreDisplay = document.getElementById('scoreDisplay');
const levelDisplay = document.getElementById('levelDisplay');
const usernameInput = document.getElementById('username');
const saveBtn = document.getElementById('saveBtn');
const criticalZone = document.getElementById('criticalZone');

let score = 0;
let level = 1;
let spheres = [];
let particles = [];

// Game settings
const sphereCount = 5;

// Create red spheres
function createSpheres() {
  spheres = [];
  for (let i = 0; i < sphereCount; i++) {
    const radius = 15 + Math.random() * 15; // radius between 15-30
    spheres.push({
      x: Math.random() * (canvas.width - 2 * radius) + radius,
      y: Math.random() * -canvas.height,
      radius: radius,
      speed: 1 + Math.random() * level
    });
  }
  updateCriticalZone();
}
createSpheres();

// Adaptive critical zone size based on largest sphere
function updateCriticalZone() {
  const maxRadius = Math.max(...spheres.map(s => s.radius));
  const zoneSize = maxRadius * 3; 
  criticalZone.style.width = zoneSize + 'px';
  criticalZone.style.height = zoneSize + 'px';
}

// Particle constructor
function Particle(x, y, color) {
  this.x = x;
  this.y = y;
  this.radius = Math.random() * 3 + 2;
  this.color = color;
  this.alpha = 1;
  this.dx = (Math.random() - 0.5) * 2;
  this.dy = (Math.random() - 0.5) * 2;
}

// Update and draw particles
function updateParticles() {
  particles.forEach((p, index) => {
    p.x += p.dx;
    p.y += p.dy;
    p.alpha -= 0.02;
    if (p.alpha <= 0) particles.splice(index, 1);
    else {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });
}

// Draw spheres and game logic
function drawSpheres() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  spheres.forEach(sphere => {
    ctx.fillStyle = 'red';
    ctx.beginPath();
    ctx.arc(sphere.x, sphere.y, sphere.radius, 0, Math.PI * 2);
    ctx.fill();

    sphere.y += sphere.speed;

    // Check if enters critical zone
    const zoneRect = criticalZone.getBoundingClientRect();
    const canvasRect = canvas.getBoundingClientRect();
    const zoneX = zoneRect.left - canvasRect.left + zoneRect.width/2;
    const zoneY = zoneRect.top - canvasRect.top + zoneRect.height/2;
    const zoneRadius = zoneRect.width / 2;

    const dist = Math.hypot(sphere.x - zoneX, sphere.y - zoneY);
    if (dist < zoneRadius) {
      criticalZone.style.boxShadow = '0 0 40px #ff00ff, 0 0 80px #ff00ff';
    }

    // Reset sphere if it leaves canvas (no score penalty)
    if (sphere.y - sphere.radius > canvas.height) {
      sphere.y = -sphere.radius;
      sphere.x = Math.random() * (canvas.width - 2 * sphere.radius) + sphere.radius;
    }
  });

  updateParticles();
  requestAnimationFrame(drawSpheres);

  // Reset critical zone glow
  setTimeout(() => {
    criticalZone.style.boxShadow = '0 0 15px #ff00ff, 0 0 30px #ff00ff';
  }, 150);
}

drawSpheres();

// Click/interdict spheres
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  const clickX = (e.clientX - rect.left) * scaleX;
  const clickY = (e.clientY - rect.top) * scaleY;

  spheres.forEach(sphere => {
    const dist = Math.hypot(sphere.x - clickX, sphere.y - clickY);
    if (dist <= sphere.radius) {
      // Reset sphere
      sphere.y = -sphere.radius;
      sphere.x = Math.random() * (canvas.width - 2 * sphere.radius) + sphere.radius;

      // ✅ Increase score
      score += 1;
      scoreDisplay.innerText = `Score: ${score}`;

      // Level up every 5 points
      if (score % 5 === 0) {
        level += 1;
        levelDisplay.innerText = `Level: ${level}`;
        spheres.forEach(s => s.speed *= 1.2);
        updateCriticalZone();
      }

      // Particle effect
      for (let i = 0; i < 15; i++) {
        particles.push(new Particle(clickX, clickY, 'cyan'));
      }
    }
  });
});

// Save score to server
saveBtn.addEventListener('click', () => {
  const username = usernameInput.value.trim();
  if (!username) return alert('Enter your name');

  fetch('/save-score', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, score })
  })
    .then(res => res.text())
    .then(msg => alert(msg))
    .catch(err => alert('Error: ' + err));
});