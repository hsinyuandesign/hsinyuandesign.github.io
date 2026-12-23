(function initStarCursor() {
  const el = document.querySelector('.custom-cursor');
  if (!el) return;
  const LENS = [1, 0.3, 0.65, 0.3, 1.2, 0.3, 0.65, 0.3];
  const RES = 128;              
  const SIZE = 28;                

  const c = document.createElement('canvas');
  c.width = RES;
  c.height = RES;
  el.appendChild(c);

  const ctx = c.getContext('2d');
  ctx.translate(RES / 2, RES / 2); 

  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, SIZE * 0.45);
  g.addColorStop(0, 'rgba(255,255,255,0.9)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, SIZE * 0.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 4;
    ctx.lineTo(Math.cos(a) * LENS[i] * SIZE, Math.sin(a) * LENS[i] * SIZE);
    const a2 = a + Math.PI / 8;
    ctx.lineTo(Math.cos(a2) * SIZE * 0.07, Math.sin(a2) * SIZE * 0.07);
  }
  ctx.closePath();
  ctx.fill();
})();

(function initStarfield() {
  const isCaseStudy =
    document.body.classList.contains('case-study') ||
    /case-stud(y|ies)/i.test(window.location.pathname);
  if (isCaseStudy) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = document.createElement('canvas');
  canvas.id = 'bg-starfield';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    zIndex: '-1',
    pointerEvents: 'none'
  });
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = 1; rightEdge = 0;
  let small = [], big = [];

  const rand = (a, b) => a + Math.random() * (b - a);

  const CONTENT_W = 1200;
  const HERO_TOP = 110;
  const HERO_BOTTOM_PAD = 60;

  function build() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const smallCount = Math.min(260, Math.round((w * h) / 8000));
    small = Array.from({ length: smallCount }, () => ({
      x: rand(0, w),
      y: rand(0, h),
      r: rand(0.4, 1.4),
      base: rand(0.3, 0.8),
      speed: rand(0.6, 2),
      phase: rand(0, Math.PI * 2),
      drift: rand(0.01, 0.05)
    }));

    const gutter = (w - CONTENT_W) / 2;
    const bigCount = gutter < 40 ? 0 : (w < 1500 ? 3 : 6);
    const flip = Math.random() < 0.5 ? 0 : 1;
    const bottom = Math.max(HERO_TOP + 100, h - HERO_BOTTOM_PAD);

    big = Array.from({ length: bigCount }, (_, i) => {
      const size = Math.min(rand(14, 28), gutter * 0.45);
      const reach = size * 0.7;
      const off = rand(reach, Math.max(reach, gutter - reach));
      const left = (i + flip) % 2 === 0;
      return {
        x: left ? off : w - off,
        pageY: HERO_TOP + ((i + 0.5) / bigCount) * (bottom - HERO_TOP),
        size,
        speed: rand(0.5, 1),
        phase: rand(0, Math.PI * 2)
      };
    });
  }

  const LENS = [1, 0.3, 0.65, 0.3, 1.2, 0.3, 0.65, 0.3];

  function drawNorthStar(x, y, size, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;

    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.45);
    g.addColorStop(0, 'rgba(255,255,255,0.9)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 4;
      ctx.lineTo(Math.cos(a) * LENS[i] * size, Math.sin(a) * LENS[i] * size);
      const a2 = a + Math.PI / 8;
      ctx.lineTo(Math.cos(a2) * size * 0.07, Math.sin(a2) * size * 0.07);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function frame(ms) {
    const t = ms / 1000;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#fff';
    for (const s of small) {
      if (!reduceMotion) {
        s.y -= s.drift;
        if (s.y < -2) { s.y = h + 2; s.x = rand(0, w); }
      }
      const twinkle = reduceMotion ? 1 : 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
      ctx.globalAlpha = s.base * twinkle;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const scroll = window.scrollY;
    for (const b of big) {
      const y = b.pageY - scroll;
      if (y < -b.size * 2 || y > h + b.size * 2) continue;
      const pulse = reduceMotion ? 0.8 : 0.65 + 0.35 * Math.sin(t * b.speed + b.phase);
      drawNorthStar(b.x, y, b.size * (0.85 + 0.15 * pulse), pulse);
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }

  build();
  requestAnimationFrame(frame);
  window.addEventListener('resize', build, { passive: true });
})();
(function initSparkleTrail() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const COLORS = ['#ffffff'];
  const SPAWN_DISTANCE = 22;   
  const MAX_STARS = 60;

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: '9998'
  });
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let dpr = 1, w = 0, h = 0;
  function resize() {
  const rect = canvas.getBoundingClientRect();
  const inner = document.querySelector('.footer-inner');
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  w = rect.width;
  h = rect.height;
  rightEdge = inner
    ? inner.getBoundingClientRect().right - rect.left - parseFloat(getComputedStyle(inner).paddingRight)
    : w - 50;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
  resize();
  window.addEventListener('resize', resize, { passive: true });

  function drawSparkle(x, y, size, rotation) {
  const lens = [1, 0.3, 0.65, 0.3, 1.2, 0.3, 0.65, 0.3];

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);

  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.35);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 4;
    const o = lens[i] * size;
    ctx.lineTo(Math.cos(a) * o, Math.sin(a) * o);

    const a2 = a + Math.PI / 8;             
    ctx.lineTo(Math.cos(a2) * size * 0.07, Math.sin(a2) * size * 0.07);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

  const stars = [];
  const head = { x: -100, y: -100, tx: -100, ty: -100, alpha: 0, active: false };
  let lastX = null, lastY = null, travelled = 0;

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;

    if (!head.active) { head.x = e.clientX; head.y = e.clientY; }
    head.tx = e.clientX;
    head.ty = e.clientY;
    head.active = true;

    if (lastX !== null) travelled += Math.hypot(e.clientX - lastX, e.clientY - lastY);
    lastX = e.clientX;
    lastY = e.clientY;

    if (travelled >= SPAWN_DISTANCE) {
      travelled = 0;
      stars.push({
        x: e.clientX + (Math.random() - 0.5) * 24,  
        y: e.clientY + (Math.random() - 0.5) * 24,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 6 + 4,
        rot: Math.random() * Math.PI,              
        spin: (Math.random() - 0.5) * 0.03,
        life: 1,
        decay: Math.random() * 0.01 + 0.012,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      });
      if (stars.length > MAX_STARS) stars.shift();
    }
  }, { passive: true });

  document.addEventListener('mouseleave', () => { head.active = false; });

  function loop() {
    ctx.clearRect(0, 0, w, h);

    for (let i = stars.length - 1; i >= 0; i--) {
      const s = stars[i];
      s.x += s.vx;
      s.y += s.vy;
      s.rot += s.spin;
      s.life -= s.decay;
      if (s.life <= 0) { stars.splice(i, 1); continue; }
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = s.color;
      drawSparkle(s.x, s.y, s.size * (0.4 + 0.6 * s.life), s.rot);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();

document.addEventListener("DOMContentLoaded", () => {

  const cursor = document.querySelector(".custom-cursor");

  document.addEventListener("mousemove", (e) => {
    cursor.style.left = e.clientX + "px";
    cursor.style.top = e.clientY + "px";
  });

  const hoverTargets = document.querySelectorAll("a, button"); 

  hoverTargets.forEach(el => {
    el.addEventListener("mouseenter", () => {
      cursor.classList.add("cursor-hover");
    });

    el.addEventListener("mouseleave", () => {
      cursor.classList.remove("cursor-hover");
    });
  });

  document.addEventListener("mousedown", () => {
    cursor.classList.add("cursor-click");
  });

  document.addEventListener("mouseup", () => {
    cursor.classList.remove("cursor-click");
  });

});


const stickers = document.querySelectorAll(".sticker");
const cursor = document.querySelector(".custom-cursor");

let activeSticker = null;
let mouseOffsetX = 0;
let mouseOffsetY = 0;
let startX = 0;
let startY = 0;

document.addEventListener("mousemove", (e) => {
  cursor.style.left = e.clientX + "px";
  cursor.style.top = e.clientY + "px";
});

const getCoords = (e) => {
  return e.touches ? e.touches[0] : e;
};

const dragStart = (e, sticker) => {
  if (e.type === "mousedown" && e.button !== 0) return;
  
  activeSticker = sticker;
  const coords = getCoords(e);
  const rect = sticker.getBoundingClientRect();

  mouseOffsetX = coords.clientX - rect.left;
  mouseOffsetY = coords.clientY - rect.top;
  startX = coords.clientX;
  startY = coords.clientY;

  sticker.style.position = "fixed";
  sticker.style.left = rect.left + "px";
  sticker.style.top = rect.top + "px";
  sticker.style.zIndex = "5000";

  cursor.classList.add("cursor-hover");
  if (e.cancelable) e.preventDefault();
};

const dragMove = (e) => {
  if (!activeSticker) return;
  const coords = getCoords(e);

  let newTop = coords.clientY - mouseOffsetY;
  let newLeft = coords.clientX - mouseOffsetX;

  if (newTop < 120) newTop = 120;

  activeSticker.style.top = newTop + "px";
  activeSticker.style.left = newLeft + "px";
  
  if (e.cancelable) e.preventDefault();
};

const dragEnd = (e) => {
  if (!activeSticker) return;

  const coords = e.changedTouches ? e.changedTouches[0] : e;

  const finalLeft = coords.clientX - mouseOffsetX + window.scrollX;
  const finalTop = coords.clientY - mouseOffsetY + window.scrollY;

  activeSticker.style.position = "absolute";
  document.body.appendChild(activeSticker); 
  
  activeSticker.style.left = finalLeft + "px";
  activeSticker.style.top = Math.max(finalTop, 120 + window.scrollY) + "px";
  activeSticker.style.margin = "0";
  activeSticker.style.zIndex = "100";

  const moveDist = Math.sqrt(Math.pow(coords.clientX - startX, 2) + Math.pow(coords.clientY - startY, 2));
  if (moveDist < 5) {
    activeSticker.style.pointerEvents = "none";
    const elementBelow = document.elementFromPoint(coords.clientX, coords.clientY);
    if (elementBelow) {
      const clickable = elementBelow.closest('a') || elementBelow.closest('.playground-img');
      if (clickable) clickable.click();
    }
    activeSticker.style.pointerEvents = "auto";
  }

  activeSticker = null;
  cursor.classList.remove("cursor-hover");
};

stickers.forEach(sticker => {
  sticker.style.transform = 'rotate(-5deg)';
  sticker.addEventListener("mousedown", (e) => dragStart(e, sticker));
  sticker.addEventListener("touchstart", (e) => dragStart(e, sticker), { passive: false });
});

document.addEventListener("mousemove", dragMove);
document.addEventListener("touchmove", dragMove, { passive: false });

document.addEventListener("mouseup", dragEnd);
document.addEventListener("touchend", dragEnd);


const PlaygroundLoader = (() => {
  const MIN_VISIBLE_MS = 500;
  const MAX_VISIBLE_MS = 12000;

  let shownAt = 0;
  let hideTimer = null;
  let safetyTimer = null;
  let isVisible = false;
  let isReleased = false;

  function getLoader() {
    return document.getElementById("loader");
  }

  function show(messageText) {
    const el = getLoader();
    if (!el) return;

    if (messageText) {
      const p = el.querySelector("p");
      if (p) p.textContent = messageText;
    }

    clearTimeout(hideTimer);
    clearTimeout(safetyTimer);
    isReleased = false;
    isVisible = true;
    shownAt = Date.now();
    el.classList.remove("hidden");

    safetyTimer = setTimeout(() => {
      finish(true);
    }, MAX_VISIBLE_MS);
  }

  function markLayoutReady() {
    isReleased = true;
    if (document.readyState === "complete") {
      finish(false);
    }
  }

  function finish(force = false) {
    const el = getLoader();
    if (!el || !isVisible) return;

    clearTimeout(hideTimer);
    clearTimeout(safetyTimer);

    const remaining = force ? 0 : Math.max(0, MIN_VISIBLE_MS - (Date.now() - shownAt));
    hideTimer = setTimeout(() => {
      const target = getLoader();
      if (target) {
        target.classList.add("hidden");
      }
      isVisible = false;
    }, remaining);
  }

  if (document.readyState !== "complete") {
    show();
  }

  window.addEventListener(
    "load",
    () => {
      requestAnimationFrame(() => {
        if (isReleased || !document.getElementById("grid")) {
          finish(false);
        }
      });
    },
    { once: true }
  );

  setTimeout(() => {
    if (document.readyState === "complete") {
      finish(false);
    }
  }, 1500);

  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      finish(true);
    }
  });

  return { show, hide: finish, markLayoutReady };
})();
document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('grid');
  if (!grid) { console.error('Missing id="grid" on .playground-grid'); return; }

  const items = [...grid.querySelectorAll('.playground-item')];
  if (!items.length) console.error('No .playground-item wrappers found');

  let activeFilter = 'all';

  const columnCount = () =>
    window.innerWidth < 600 ? 2 : window.innerWidth < 1000 ? 3 : 5;

  function layout() {
    const n = columnCount();
    grid.innerHTML = '';
    const cols = Array.from({ length: n }, () => {
      const c = document.createElement('div');
      c.className = 'col';
      grid.appendChild(c);
      return c;
    });

    items
      .filter(el => {
        const cats = (el.dataset.category || '').split(' ');
        return activeFilter === 'all' || cats.includes(activeFilter);
      })
      .forEach(el => {
        const shortest = cols.reduce((a, b) =>
          a.offsetHeight <= b.offsetHeight ? a : b);
        shortest.appendChild(el);
      });
  }

  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelector('.chip.active')?.classList.remove('active');
      chip.classList.add('active');
      activeFilter = chip.dataset.filter;
      layout();
    });
  });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layout, 150);
  });

  layout();
  PlaygroundLoader.hide();
});

const vinyl = document.querySelector('.vinyl');
const needleImg = document.querySelector('.needle-img');
const sidebar = document.getElementById('sidebar');
const cursorEl = document.querySelector('.custom-cursor');

const navLinks = [...document.querySelectorAll('.nav-link[href^="#"]')];
const tracked = navLinks
  .map(link => ({
    link,
    section: document.getElementById(link.getAttribute('href').slice(1))
  }))
  .filter(item => item.section);

let activeLink = null;
let rotation = 0;
let spinning = false;
let scrollTimeout;
let ticking = false;

function updateActive() {
  if (!tracked.length) return;

  const line = window.innerHeight * 0.3;
  let current = tracked[0];

  for (const item of tracked) {
    if (item.section.getBoundingClientRect().top <= line) current = item;
  }

  const atBottom =
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
  if (atBottom) current = tracked[tracked.length - 1];

  if (current.link === activeLink) return;

  if (activeLink) {
    activeLink.classList.remove('active');
    activeLink.removeAttribute('aria-current');
  }
  current.link.classList.add('active');
  current.link.setAttribute('aria-current', 'true');
  activeLink = current.link;
}

function updateNeedle() {
  if (!needleImg) return;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? Math.min(Math.max(window.scrollY / docHeight, 0), 1) : 0;
  const angle = 15 + (35 - 15) * progress;
  needleImg.style.transform = `rotate(${angle}deg)`;
}

function onScroll() {
  spinning = true;
  clearTimeout(scrollTimeout);
  scrollTimeout = setTimeout(() => { spinning = false; }, 120);

  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    updateActive();
    updateNeedle();
    ticking = false;
  });
}

function spinVinyl() {
  if (spinning && vinyl) {
    rotation += 1.5;
    vinyl.style.transform = `rotate(${rotation}deg)`;
  }
  requestAnimationFrame(spinVinyl);
}

spinVinyl();
updateActive();
updateNeedle();

window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll, { passive: true });
window.addEventListener('load', () => {
  updateActive();
  updateNeedle();
  setTimeout(() => needleImg?.classList.add('engaged'), 400);
});

document.getElementById('sidebarToggle')?.addEventListener('click', () => {
  sidebar.classList.toggle('collapsed');
});

const recordPlayer = document.querySelector('.record-player');

recordPlayer?.addEventListener('click', () => {
  sidebar.classList.remove('collapsed');
  cursorEl?.classList.remove('cursor-hover');
});

recordPlayer?.addEventListener('mouseenter', () => {
  if (sidebar.classList.contains('collapsed')) cursorEl?.classList.add('cursor-hover');
});

recordPlayer?.addEventListener('mouseleave', () => {
  cursorEl?.classList.remove('cursor-hover');
});

(function () {
  const scroller = document.querySelector('.iter-scroll');
  const prev = document.querySelector('.iter-prev');
  const next = document.querySelector('.iter-next');
  const count = document.querySelector('.iter-count');
  if (!scroller) return;

  const total = scroller.querySelectorAll('img').length;

  function stepSize() {
    const img = scroller.querySelector('img');
    const gap = parseFloat(getComputedStyle(scroller).columnGap) || 0;
    return img.getBoundingClientRect().width + gap;
  }

  function updateUI() {
    const max = scroller.scrollWidth - scroller.clientWidth;
    const atStart = scroller.scrollLeft <= 2;
    const atEnd = scroller.scrollLeft >= max - 2;
    prev.disabled = atStart;
    next.disabled = atEnd;

    let index = Math.round(scroller.scrollLeft / stepSize()) + 1;
    if (atStart) index = 1;
    if (atEnd) index = total;
    index = Math.min(Math.max(index, 1), total);
    count.textContent = index + '/' + total;
  }

  prev.addEventListener('click', () =>
    scroller.scrollBy({ left: -stepSize(), behavior: 'smooth' }));
  next.addEventListener('click', () =>
    scroller.scrollBy({ left: stepSize(), behavior: 'smooth' }));

  scroller.addEventListener('scroll', updateUI, { passive: true });
  window.addEventListener('resize', updateUI);
  updateUI();

  let isDown = false, startX = 0, startScroll = 0, moved = false;

  scroller.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    isDown = true;
    moved = false;
    startX = e.clientX;
    startScroll = scroller.scrollLeft;
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDown) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) > 4) {
      moved = true;
      scroller.classList.add('is-dragging');
    }
    if (moved) scroller.scrollLeft = startScroll - dx;
  });

  function endDrag() {
    if (!isDown) return;
    isDown = false;
    if (!moved) return;
    scroller.classList.remove('is-dragging');
    const step = stepSize();
    const target = Math.round(scroller.scrollLeft / step) * step;
    scroller.scrollTo({ left: target, behavior: 'smooth' });
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  scroller.addEventListener('click', (e) => {
    if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
  }, true);
})();

(function initFooter() {
  function mount() {
    const timeEl = document.getElementById('footerTime');
    const canvas = document.getElementById('constellation');
    const resetBtn = document.getElementById('constellationReset');
    if (!timeEl || !canvas) return;

    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Los_Angeles',
      hourCycle: 'h23',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    const tick = () => { timeEl.textContent = fmt.format(new Date()); };
    tick();
    setInterval(tick, 1000);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d');
    const LENS = [1, 0.3, 0.65, 0.3, 1.2, 0.3, 0.65, 0.3];
    const LENS_SHORT = [0.65, 0.3, 0.65, 0.3, 0.65, 0.3, 0.65, 0.3];
    const WHITE = '255,255,255';
    const ORANGE = '239,133,52';
    const MAX_USER = 12;
    const SNAP = 38;
    const BOX_W = 360;
    const BOX_H = 190;

    const dipper = [
      { x: 0.50, y: 0.32, size: 9 },
      { x: 0.58, y: 0.42, size: 9 },
      { x: 0.65, y: 0.48, size: 9 },
      { x: 0.72, y: 0.55, size: 10 },
      { x: 0.73, y: 0.82, size: 9 },
      { x: 0.86, y: 0.84, size: 10 },
      { x: 0.88, y: 0.57, size: 10 }
    ];
    const polaris = { x: 0.91, y: 0.14, size: 20 };
    const dipperPath = [0, 1, 2, 3, 6, 5, 4, 3];

    let user = [];
    let links = [];
    let last = null;
    let w = 0, h = 0, dpr = 1;
    let pointer = { x: -999, y: -999 };
    let hovered = null;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    
function pos(s) {
  if (s !== polaris && !dipper.includes(s)) return { x: s.x * w, y: s.y * h };
  const small = w < 800;
  const boxH = small ? 130 : BOX_H;
  const boxW = small ? Math.min(260, w - 40) : BOX_W;
  const top = small ? h - boxH - 30 : 48;
  const right = small ? w - 20 : (rightEdge || w - 40);
  return {
    x: right - boxW + ((s.x - 0.48) / 0.44) * boxW,
    y: top + ((s.y - 0.12) / 0.74) * boxH
  };
}

    function drawStar(x, y, size, alpha, rgb, lens = LENS) {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;

      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.45);
      g.addColorStop(0, 'rgba(' + rgb + ',0.9)');
      g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgb(' + rgb + ')';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 4;
        ctx.lineTo(Math.cos(a) * lens[i] * size, Math.sin(a) * lens[i] * size);
        const a2 = a + Math.PI / 8;
        ctx.lineTo(Math.cos(a2) * size * 0.07, Math.sin(a2) * size * 0.07);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function line(a, b, alpha, dashed) {
      const p = pos(a);
      const q = pos(b);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1;
      ctx.setLineDash(dashed ? [4, 6] : []);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
      ctx.restore();
    }

    function findHover() {
      let best = null;
      let bestDist = last ? SNAP : 26;
      const all = dipper.concat(user, [polaris]);
      for (const s of all) {
        const p = pos(s);
        const d = Math.hypot(p.x - pointer.x, p.y - pointer.y);
        if (d < bestDist) { best = s; bestDist = d; }
      }
      return best;
    }

    function frame(ms) {
      const t = ms / 1000;
      ctx.clearRect(0, 0, w, h);
      hovered = findHover();

      for (let i = 0; i < dipperPath.length - 1; i++) {
        line(dipper[dipperPath[i]], dipper[dipperPath[i + 1]], 0.28, false);
      }
      line(dipper[6], polaris, 0.22, true);

      for (const [a, b] of links) {
        line(a, b, 0.35, false);
      }

      dipper.forEach((s, i) => {
        const p = pos(s);
        const tw = reduceMotion ? 0.8 : 0.7 + 0.3 * Math.sin(t * 1.3 + i * 1.7);
        const hot = hovered === s;
        drawStar(p.x, p.y, (hot ? s.size * 1.5 : s.size) * 1.1, hot ? 1 : tw, hot ? ORANGE : WHITE, LENS_SHORT);
      });

      user.forEach((s, i) => {
        const p = pos(s);
        const tw = reduceMotion ? 0.85 : 0.75 + 0.25 * Math.sin(t * 1.8 + i);
        const hot = hovered === s;
        drawStar(p.x, p.y, (hot ? s.size * 1.4 : s.size) * 1.4, hot ? 1 : tw, hot ? ORANGE : WHITE, LENS_SHORT);
      });

      const pp = pos(polaris);
      const pulse = reduceMotion ? 0.9 : 0.75 + 0.25 * Math.sin(t * 1.1);
      const hotP = hovered === polaris;
      drawStar(pp.x, pp.y, polaris.size * 0.8 * (0.9 + 0.1 * pulse) * (hotP ? 1.25 : 1), hotP ? 1 : pulse, hotP ? ORANGE : WHITE);
      ctx.save();
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = '#fff';
      ctx.font = '500 11px "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      if ('letterSpacing' in ctx) {
        ctx.letterSpacing = '0.01em';
      }

ctx.fillText('POLARIS', pp.x - 16, pp.y + 4);
ctx.restore();

      if (last && pointer.x > -900) {
        const lp = pos(last);
        const snapped = hovered && hovered !== last;
        const end = snapped ? pos(hovered) : pointer;
        ctx.save();
        ctx.globalAlpha = snapped ? 0.7 : 0.3;
        ctx.strokeStyle = snapped ? '#EF8534' : '#fff';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.moveTo(lp.x, lp.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
        ctx.restore();
      }

      requestAnimationFrame(frame);
    }

    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    }, { passive: true });

    canvas.addEventListener('pointerleave', () => {
      pointer.x = -999;
      pointer.y = -999;
    });

    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      const target = findHover();

      if (target) {
        const exists = links.some(([a, b]) =>
          (a === last && b === target) || (a === target && b === last));
        if (last && last !== target && !exists) links.push([last, target]);
        last = target;
        return;
      }

      const star = {
        x: pointer.x / w,
        y: pointer.y / h,
        size: 8 + Math.random() * 8
      };
      user.push(star);
      if (last) links.push([last, star]);
      last = star;

      if (user.length > MAX_USER) {
        const old = user.shift();
        links = links.filter(([a, b]) => a !== old && b !== old);
        if (last === old) last = null;
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') last = null;
    });

    resetBtn?.addEventListener('click', () => {
      user = [];
      links = [];
      last = null;
    });

    resize();
    window.addEventListener('resize', resize, { passive: true });
    requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();

(function initCopyEmail() {
  function mount() {
    const el = document.querySelector('.copy-email');
    if (!el) return;
    let timer;

    el.addEventListener('click', async (e) => {
      e.preventDefault();
      const email = el.dataset.email;

      try {
        await navigator.clipboard.writeText(email);
      } catch {
        const t = document.createElement('textarea');
        t.value = email;
        document.body.appendChild(t);
        t.select();
        document.execCommand('copy');
        t.remove();
      }

      el.classList.add('copied');
      clearTimeout(timer);
      timer = setTimeout(() => el.classList.remove('copied'), 5000);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();
(function initSidebarStop() {
  function mount() {
    const sidebar = document.getElementById('sidebar');
    const footer = document.querySelector('.site-footer');
    if (!sidebar || !footer) return;

    const BASE = 40;
    const GAP = 40;
    let stuck = false;

    document.body.appendChild(sidebar);

    function place() {
      const b = document.body.getBoundingClientRect();
      const f = footer.getBoundingClientRect();
      sidebar.style.bottom = (b.bottom - f.top + GAP) + 'px';
    }

    function setStuck(value) {
      stuck = value;
      sidebar.classList.toggle('footer-stop', value);
      if (value) place();
      else sidebar.style.bottom = '';
    }

   const io = new IntersectionObserver(
  ([entry]) => setStuck(entry.isIntersecting),
  { rootMargin: '0px 0px ' + (GAP - BASE) + 'px 0px' }
);
    io.observe(footer);

    function refresh() {
      if (stuck) place();
    }

    window.addEventListener('resize', refresh, { passive: true });
    window.addEventListener('load', refresh);
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(refresh);
      ro.observe(footer);
      ro.observe(document.body);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();

(function initFooterStars() {
  function mount() {
    const isCaseStudy =
      document.body.classList.contains('case-study') ||
      /case-stud(y|ies)/i.test(window.location.pathname);
    if (!isCaseStudy) return;

    const footer = document.querySelector('.site-footer');
    if (!footer || footer.querySelector('.footer-stars')) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rand = (a, b) => a + Math.random() * (b - a);

    const canvas = document.createElement('canvas');
    canvas.className = 'footer-stars';
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, {
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      zIndex: '0',
      pointerEvents: 'none'
    });
    footer.prepend(canvas);

    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, stars = [];
    let visible = true;
    let running = false;

    function build() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = footer.clientWidth;
      h = footer.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(140, Math.round((w * h) / 8000));
      stars = Array.from({ length: count }, () => ({
        x: rand(0, w),
        y: rand(0, h),
        r: rand(0.4, 1.4),
        base: rand(0.3, 0.8),
        speed: rand(0.6, 2),
        phase: rand(0, Math.PI * 2),
        drift: rand(0.01, 0.05)
      }));

      if (reduceMotion) draw(0);
    }

    function draw(ms) {
      const t = ms / 1000;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#fff';

      for (const s of stars) {
        if (!reduceMotion) {
          s.y -= s.drift;
          if (s.y < -2) { s.y = h + 2; s.x = rand(0, w); }
        }
        const twinkle = reduceMotion ? 1 : 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
        ctx.globalAlpha = s.base * twinkle;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function loop(ms) {
      if (!visible) { running = false; return; }
      draw(ms);
      requestAnimationFrame(loop);
    }

    function start() {
      if (running || reduceMotion) return;
      running = true;
      requestAnimationFrame(loop);
    }

    build();
    start();

    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    }).observe(footer);

    window.addEventListener('resize', build, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(build).observe(footer);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();