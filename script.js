if (window.location.pathname.endsWith('.html')) {
  window.location.href = window.location.pathname.replace('.html', '');
}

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

  Promise.all(
    items.map(el => {
      const img = el.querySelector('img');
      return img ? img.decode().catch(() => {}) : Promise.resolve();
    })
  ).then(layout);
});
(function initDottedGridBackground() {
  try {
    function mountGrid() {
      if (!document.body) return;

      const isCaseStudy =
        document.body.classList.contains('case-study') ||
        /case-stud(y|ies)/i.test(window.location.pathname);

      if (isCaseStudy) return;
      if (document.getElementById('bg-dot-grid-canvas')) return;

      const GRID_SPACING = 28;
      const BASE_RADIUS = 1.25;
      const MAX_RADIUS = 3.0;
      const HOVER_RADIUS = 160;
      const PUSH_STRENGTH = 0; 
      const BASE_COLOR = 'rgba(255, 255, 255, 0.14)';
      const EXPANDED_COLOR = "#EF8534"; 
      const CANVAS_Z_INDEX = -1;

      const canvas = document.createElement('canvas');
      canvas.id = 'bg-dot-grid-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.position = 'fixed';
      canvas.style.inset = '0';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.zIndex = String(CANVAS_Z_INDEX);
      canvas.style.pointerEvents = 'none';

      document.body.prepend(canvas);

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const prefersReducedMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      let width = 0;
      let height = 0;
      let dpr = 1;
      let dots = [];

      const pointer = {
        targetX: -9999,
        targetY: -9999,
        x: -9999,
        y: -9999,
        active: false
      };

      function buildGrid() {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        dots = [];
        const offsetX = Math.round((width % GRID_SPACING) / 2);
        const offsetY = Math.round((height % GRID_SPACING) / 2);

        for (let x = offsetX; x <= width; x += GRID_SPACING) {
          for (let y = offsetY; y <= height; y += GRID_SPACING) {
            dots.push({ baseX: x, baseY: y });
          }
        }
      }

      function render() {
        ctx.clearRect(0, 0, width, height);

        if (pointer.active) {
          pointer.x += (pointer.targetX - pointer.x) * 0.18;
          pointer.y += (pointer.targetY - pointer.y) * 0.18;
        }

        for (let i = 0; i < dots.length; i++) {
          const dot = dots[i];
          let drawX = dot.baseX;
          let drawY = dot.baseY;
          let radius = BASE_RADIUS;
          let influence = 0;

          if (pointer.active && !prefersReducedMotion) {
            const dx = dot.baseX - pointer.x;
            const dy = dot.baseY - pointer.y;
            const dist = Math.hypot(dx, dy);

            if (dist < HOVER_RADIUS) {
              const t = 1 - dist / HOVER_RADIUS;
              influence = t * t * (3 - 2 * t);
              radius = BASE_RADIUS + (MAX_RADIUS - BASE_RADIUS) * influence;

              if (dist > 0.01 && PUSH_STRENGTH > 0) {
                drawX += (dx / dist) * PUSH_STRENGTH * influence;
                drawY += (dy / dist) * PUSH_STRENGTH * influence;
              }
            }
          }

          ctx.beginPath();
          ctx.arc(drawX, drawY, radius, 0, Math.PI * 2);
          ctx.fillStyle = BASE_COLOR;
          ctx.fill();

          if (influence > 0.01) {
            ctx.beginPath();
            ctx.arc(drawX, drawY, radius, 0, Math.PI * 2);
            ctx.globalAlpha = influence;
            ctx.fillStyle = EXPANDED_COLOR;
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
      }

      buildGrid();
      render();

      if (prefersReducedMotion) return;

      window.addEventListener('resize', buildGrid, { passive: true });

      window.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        if (!pointer.active) {
          pointer.x = e.clientX;
          pointer.y = e.clientY;
        }
        pointer.targetX = e.clientX;
        pointer.targetY = e.clientY;
        pointer.active = true;
      }, { passive: true });

      window.addEventListener('pointerleave', function () {
        pointer.active = false;
      }, { passive: true });

      function loop() {
        if (!pointer.active) {
          pointer.x += (-9999 - pointer.x) * 0.08;
          pointer.y += (-9999 - pointer.y) * 0.08;
        }
        render();
        requestAnimationFrame(loop);
      }

      requestAnimationFrame(loop);
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mountGrid, { once: true });
    } else {
      mountGrid();
    }
  } catch (err) {
  }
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
  if (spinning) {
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

    nowPlaying.textContent = titleFor(entry.target);
    needle.style.transform = `rotate(${-25 + index * 8}deg)`;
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
    needle.classList.add("engaged");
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

  needleImg.style.transform = `rotate(${angle}deg)`;

});

document.getElementById('sidebarToggle').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('collapsed');
});

document.querySelector('.record-player').addEventListener('click', () => {
  document.getElementById('sidebar').classList.remove('collapsed');
});

document.querySelector('.record-player').addEventListener('mouseenter', () => {
  if (document.getElementById('sidebar').classList.contains('collapsed')) {
    cursor.classList.add('cursor-hover');
  }
});

document.querySelector('.record-player').addEventListener('mouseleave', () => {
  cursor.classList.remove('cursor-hover');
});
document.querySelector('.record-player').addEventListener('click', () => {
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



