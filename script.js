if (window.location.pathname.endsWith('.html')) {
  window.location.href = window.location.pathname.replace('.html', '');
}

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
  let w = 0, h = 0, dpr = 1;
  let small = [], big = [];

  const rand = (a, b) => a + Math.random() * (b - a);

  const CONTENT_W = 1200;

  function gutterX(size) {
    const gutter = (w - CONTENT_W) / 2;
    const reach = size * 0.7;
    const x = rand(reach, Math.max(reach, gutter - reach));
    return Math.random() < 0.5 ? x : w - x;
  }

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

    big = Array.from({ length: bigCount }, () => {
      const size = Math.min(rand(14, 28), gutter * 0.45);
      return {
        x: gutterX(size),
        y: rand(0.08, 0.92) * h,
        size,
        speed: rand(0.5, 1),
        phase: rand(0, Math.PI * 2),
        drift: rand(0.005, 0.02)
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

    for (const b of big) {
      if (!reduceMotion) {
        b.y -= b.drift;
        if (b.y < -b.size * 1.5) { b.y = h + b.size * 1.5; b.x = gutterX(b.size); }
      }
      const pulse = reduceMotion ? 0.8 : 0.65 + 0.35 * Math.sin(t * b.speed + b.phase);
      drawNorthStar(b.x, b.y, b.size * (0.85 + 0.15 * pulse), pulse);
    }

    ctx.globalAlpha = 1;
    if (!reduceMotion) requestAnimationFrame(frame);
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
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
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


const observerOptions = {
  root: null,
  rootMargin: "-10% 0px -80% 0px",
  threshold: 0
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute("id");

      document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle(
          "active",
          link.getAttribute("href") === `#${id}`
        );
      });
    }
  });
}, observerOptions);
document.querySelectorAll("section[id]").forEach(section => {
  observer.observe(section);
});

const vinyl = document.querySelector(".vinyl");
const nowPlaying = document.getElementById("nowPlayingTrack");
const needle = document.getElementById("needle");

let rotation = 0;
let spinning = false;

function spinVinyl() {
  if (spinning && vinyl) {
    rotation += 1.5;
    vinyl.style.transform = `rotate(${rotation}deg)`;
  }
  requestAnimationFrame(spinVinyl);
}

spinVinyl();

let scrollTimeout;

window.addEventListener("scroll", () => {

  spinning = true;

  clearTimeout(scrollTimeout);

  scrollTimeout = setTimeout(() => {
    spinning = false;
  }, 120);

});


const observerOptions2 = {
  root: null,
  rootMargin: "-10% 0px -80% 0px",
  threshold: 0
};

const trackedSections = [...document.querySelectorAll('.nav-link[href^="#"]')]
  .map(link => document.getElementById(link.getAttribute('href').slice(1)))
  .filter(Boolean);

function titleFor(section) {
  const label = section.querySelector('.header-with-line p');
  return label
    ? label.textContent.replace(/^\s*\d+\s*/, '').trim()
    : section.id;
}

function titleFor(section) {
  if (section.dataset.title) return section.dataset.title;
  const label = section.querySelector('.header-with-line p');
  return label
    ? label.textContent.replace(/^\s*\d+\s*/, '').trim()
    : section.id;
}

const observer2 = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;

    const index = trackedSections.indexOf(entry.target);
    if (index === -1) return;

    if (nowPlaying) nowPlaying.textContent = titleFor(entry.target);
    if (needle) needle.style.transform = `rotate(${-25 + index * 8}deg)`;
  });
}, {
  root: null,
  rootMargin: "-10% 0px -80% 0px",
  threshold: 0
});

trackedSections.forEach(section => observer2.observe(section));

window.addEventListener("load", () => {
  const needle = document.querySelector(".needle-img");

  setTimeout(() => {
    needle?.classList.add("engaged");
  }, 400);
});

const needleImg = document.querySelector(".needle-img");

window.addEventListener("scroll", () => {

  const scrollTop = window.scrollY;
  const docHeight = document.body.scrollHeight - window.innerHeight;

  const progress = scrollTop / docHeight;

  const startAngle = 15;
  const endAngle = 35;

  const angle = startAngle + (endAngle - startAngle) * progress;

  if (needleImg) needleImg.style.transform = `rotate(${angle}deg)`;

});

document.getElementById('sidebarToggle')?.addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('collapsed');
});

document.querySelector('.record-player')?.addEventListener('click', () => {
  document.getElementById('sidebar').classList.remove('collapsed');
});

document.querySelector('.record-player')?.addEventListener('mouseenter', () => {
  if (document.getElementById('sidebar').classList.contains('collapsed')) {
    cursor.classList.add('cursor-hover');
  }
});

document.querySelector('.record-player')?.addEventListener('mouseleave', () => {
  cursor.classList.remove('cursor-hover');
});
document.querySelector('.record-player')?.addEventListener('click', () => {
  document.getElementById('sidebar').classList.remove('collapsed');
  cursor.classList.remove('cursor-hover'); 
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



