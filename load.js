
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