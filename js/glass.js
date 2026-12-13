/* Liquid navigation/filter indicator — visual helper only.
   Optical refraction itself is provided by js/optical-glass.js. */
(() => {
  "use strict";
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const D = document;
  const springs = [];
  const painters = [];
  let running = false;
  let last = 0;

  function spring(k = 210, c = 18) {
    const s = { x: 0, target: 0, v: 0, k: RM ? 900 : k, c: RM ? 60 : c };
    springs.push(s);
    return s;
  }
  function tick(now) {
    const dt = Math.min((now - last) / 1000, .034) / 2;
    last = now;
    let active = false;
    for (const s of springs) {
      if (Math.abs(s.x - s.target) < .05 && Math.abs(s.v) < .5) {
        s.x = s.target; s.v = 0; continue;
      }
      active = true;
      for (let i = 0; i < 2; i++) {
        s.v += (-s.k * (s.x - s.target) - s.c * s.v) * dt;
        s.x += s.v * dt;
      }
    }
    painters.forEach(p => p());
    running = active;
    if (active) requestAnimationFrame(tick);
  }
  function animate() {
    if (running || RM) return;
    running = true; last = performance.now();
    requestAnimationFrame(tick);
  }

  function installPill(root, selector, hover = true) {
    if (!root || root.querySelector(":scope > .gl-ind")) return;
    const indicator = D.createElement("i");
    indicator.className = "gl-ind";
    indicator.setAttribute("aria-hidden", "true");
    root.insertBefore(indicator, root.firstChild);

    const X = spring(), W = spring();
    let initialized = false;
    const paint = () => {
      const stretch = Math.min(Math.abs(X.v) / 3500, .18);
      indicator.style.width = `${W.x * (1 + stretch)}px`;
      indicator.style.transform = `translate3d(${X.x - W.x * stretch / 2}px,0,0) scaleY(${1 - stretch * .45})`;
    };
    painters.push(paint);

    const current = () => root.querySelector(`${selector}.active,${selector}[aria-selected="true"]`);
    const moveTo = element => {
      if (!element) { indicator.classList.remove("on"); return; }
      X.target = element.offsetLeft;
      W.target = element.offsetWidth;
      if (!initialized) {
        X.x = X.target; W.x = W.target; initialized = true; paint();
      } else animate();
      indicator.classList.add("on");
    };

    root.addEventListener("pointerover", event => {
      const element = event.target.closest(selector);
      if (element && hover) moveTo(element);
    });
    root.addEventListener("pointerleave", () => moveTo(current()));
    new MutationObserver(() => moveTo(current())).observe(root, {
      attributes: true, subtree: true, attributeFilter: ["class", "aria-selected"]
    });
    addEventListener("resize", () => moveTo(current()));
    setTimeout(() => moveTo(current()), 300);
    D.fonts?.ready?.then(() => moveTo(current()));
  }

  const boot = () => {
    installPill(D.querySelector(".nav-links"), "a");
    installPill(D.getElementById("filterBar"), ".filter-btn", false);
  };
  boot();
  new MutationObserver(boot).observe(D.body, { childList: true, subtree: true });
})();
