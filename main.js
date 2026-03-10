/* ======================================
   CUSTOM CURSOR
   ====================================== */
const cursor      = document.getElementById('cursor');
const cursorTrail = document.getElementById('cursor-trail');

let mouseX = 0, mouseY = 0;
let trailX  = 0, trailY  = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top  = mouseY + 'px';
});

(function trailLoop() {
  trailX += (mouseX - trailX) * 0.12;
  trailY += (mouseY - trailY) * 0.12;
  cursorTrail.style.left = trailX + 'px';
  cursorTrail.style.top  = trailY + 'px';
  requestAnimationFrame(trailLoop);
})();

// Hover effect on interactive elements
document.querySelectorAll('a, button, [data-magnetic]').forEach(el => {
  el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
  el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
});

/* ======================================
   HERO CANVAS — particle grid
   ====================================== */
const canvas = document.getElementById('hero-canvas');
const ctx    = canvas.getContext('2d');

let W, H, particles = [];

function resizeCanvas() {
  W = canvas.width  = canvas.offsetWidth;
  H = canvas.height = canvas.offsetHeight;
}

resizeCanvas();
window.addEventListener('resize', () => { resizeCanvas(); initParticles(); });

const COLS = 22, ROWS = 14;

function initParticles() {
  particles = [];
  const gapX = W / COLS;
  const gapY = H / ROWS;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      particles.push({
        x: gapX * c + gapX / 2,
        y: gapY * r + gapY / 2,
        baseX: gapX * c + gapX / 2,
        baseY: gapY * r + gapY / 2,
        size: Math.random() * 1.2 + 0.3,
        alpha: Math.random() * 0.35 + 0.05,
        speed: Math.random() * 0.006 + 0.002,
        offset: Math.random() * Math.PI * 2,
      });
    }
  }
}

initParticles();

let heroMX = W / 2, heroMY = H / 2;

canvas.parentElement.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  heroMX = e.clientX - rect.left;
  heroMY = e.clientY - rect.top;
});

function drawCanvas(t) {
  ctx.clearRect(0, 0, W, H);

  particles.forEach(p => {
    // Float animation
    p.x = p.baseX + Math.sin(t * p.speed + p.offset) * 6;
    p.y = p.baseY + Math.cos(t * p.speed * 0.8 + p.offset) * 4;

    // Mouse repulsion
    const dx = p.x - heroMX;
    const dy = p.y - heroMY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const maxDist = 140;
    if (dist < maxDist) {
      const force = (1 - dist / maxDist) * 28;
      p.x += (dx / dist) * force;
      p.y += (dy / dist) * force;
    }

    // Draw dot
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(200, 184, 154, ${p.alpha})`;
    ctx.fill();

    // Draw connecting lines to nearby
    particles.forEach(q => {
      const ddx = p.x - q.x;
      const ddy = p.y - q.y;
      const d = Math.sqrt(ddx*ddx + ddy*ddy);
      if (d < 90 && d > 0) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.strokeStyle = `rgba(200,184,154,${(1 - d / 90) * 0.06})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    });
  });

  requestAnimationFrame(ts => drawCanvas(ts / 1000));
}

drawCanvas(0);

/* ======================================
   TEXT SCRAMBLE on hero role
   ====================================== */
const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789&';

function scrambleText(el, finalText, duration = 1400) {
  let start = null;
  const totalFrames = duration / 16;
  let frame = 0;

  function update() {
    frame++;
    const progress = Math.min(frame / totalFrames, 1);
    const revealed = Math.floor(progress * finalText.length);

    let display = '';
    for (let i = 0; i < finalText.length; i++) {
      if (finalText[i] === ' ') { display += ' '; continue; }
      if (i < revealed) {
        display += finalText[i];
      } else if (i < revealed + 6) {
        display += chars[Math.floor(Math.random() * chars.length)];
      } else {
        display += finalText[i];
      }
    }
    el.textContent = display;
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

// Trigger after hero animation
setTimeout(() => {
  const roleEl = document.getElementById('hero-scramble');
  if (roleEl) scrambleText(roleEl, 'Supply Chain Management & Business Leadership', 1600);
}, 1200);

/* ======================================
   COUNTER ANIMATION
   ====================================== */
function animateCounter(el) {
  const target   = parseFloat(el.dataset.target);
  const decimals = parseInt(el.dataset.decimals) || 0;
  const duration = 1800;
  const start    = performance.now();

  function update(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out quart
    const eased = 1 - Math.pow(1 - progress, 4);
    const val = eased * target;
    el.textContent = decimals > 0 ? val.toFixed(decimals) : Math.floor(val);
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

// Hero floating stats (fire on load)
setTimeout(() => {
  document.querySelectorAll('.hsf-num[data-count]').forEach(el => {
    el.dataset.target   = el.dataset.count;
    el.dataset.decimals = el.dataset.decimals || '0';
    animateCounter(el);
  });
}, 1800);

/* ======================================
   NAVBAR SCROLL
   ====================================== */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 30);
}, { passive: true });

/* ======================================
   MOBILE MENU
   ====================================== */
const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

hamburger.addEventListener('click', () => mobileMenu.classList.toggle('open'));
document.querySelectorAll('.mobile-link').forEach(l => l.addEventListener('click', () => mobileMenu.classList.remove('open')));
document.addEventListener('click', e => {
  if (!navbar.contains(e.target) && !mobileMenu.contains(e.target)) mobileMenu.classList.remove('open');
});

/* ======================================
   SCROLL REVEAL
   ====================================== */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    revealObs.unobserve(entry.target);
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

// Trigger immediately visible elements
window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    document.querySelectorAll('.reveal').forEach(el => {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('visible');
    });
  }, 100);
});

/* ======================================
   COUNTER OBSERVE (about section)
   ====================================== */
const counterObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.querySelectorAll('.counter[data-target]').forEach(animateCounter);
    counterObs.unobserve(entry.target);
  });
}, { threshold: 0.4 });

document.querySelectorAll('.about-stats').forEach(el => counterObs.observe(el));

/* ======================================
   SKILL BARS
   ====================================== */
const barObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.querySelectorAll('.sbi-fill[data-width]').forEach((fill, i) => {
      setTimeout(() => {
        fill.style.width = fill.dataset.width + '%';
      }, i * 120);
    });
    barObs.unobserve(entry.target);
  });
}, { threshold: 0.3 });

document.querySelectorAll('.skill-bars').forEach(el => barObs.observe(el));

/* ======================================
   MAGNETIC BUTTONS
   ====================================== */
document.querySelectorAll('[data-magnetic]').forEach(el => {
  el.addEventListener('mousemove', e => {
    const rect   = el.getBoundingClientRect();
    const cx     = rect.left + rect.width  / 2;
    const cy     = rect.top  + rect.height / 2;
    const dx     = e.clientX - cx;
    const dy     = e.clientY - cy;
    const dist   = Math.sqrt(dx * dx + dy * dy);
    const maxD   = 100;
    if (dist < maxD) {
      const pull = (1 - dist / maxD) * 0.45;
      el.style.transform = `translate(${dx * pull}px, ${dy * pull}px)`;
    }
  });

  el.addEventListener('mouseleave', () => {
    el.style.transition = 'transform 0.5s cubic-bezier(0.22,1,0.36,1)';
    el.style.transform  = 'translate(0,0)';
    setTimeout(() => el.style.transition = '', 500);
  });
});

/* ======================================
   ACTIVE NAV HIGHLIGHT
   ====================================== */
const navAs    = document.querySelectorAll('.nav-a');
const sections = document.querySelectorAll('section[id]');

const secObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id;
    navAs.forEach(a => {
      a.style.color = a.getAttribute('href') === `#${id}` ? 'var(--white)' : '';
    });
  });
}, { threshold: 0.4 });

sections.forEach(s => secObs.observe(s));

/* ======================================
   SKILLS HORIZONTAL DRAG SCROLL
   ====================================== */
const track = document.getElementById('skillsTrack');
if (track) {
  let isDown = false, startX, scrollLeft;

  track.addEventListener('mousedown', e => {
    isDown     = true;
    startX     = e.pageX - track.offsetLeft;
    scrollLeft = track.parentElement.scrollLeft;
    track.style.animationPlayState = 'paused';
  });

  window.addEventListener('mouseup', () => {
    isDown = false;
    track.style.animationPlayState = '';
  });

  track.addEventListener('mousemove', e => {
    if (!isDown) return;
    e.preventDefault();
    const x    = e.pageX - track.offsetLeft;
    const walk = (x - startX) * 1.5;
    track.parentElement.scrollLeft = scrollLeft - walk;
  });
}

/* ======================================
   PARALLAX subtle on hero name
   ====================================== */
window.addEventListener('scroll', () => {
  const heroName = document.querySelector('.hero-name');
  if (!heroName) return;
  const scrollY = window.scrollY;
  heroName.style.transform = `translateY(${scrollY * 0.15}px)`;
}, { passive: true });
