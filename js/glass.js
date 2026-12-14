/**
 * Liquid navigation indicator.
 * One spring per mounted control group; no perpetual RAF loop or global
 * painter registry. Geometry is measured in the group's own coordinate space.
 */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function mountIndicator(root, selector, followHover) {
    if (!root || root.querySelector(":scope > .gl-ind")) return;

    const indicator = document.createElement("i");
    indicator.className = "gl-ind";
    indicator.setAttribute("aria-hidden", "true");
    root.prepend(indicator);

    let frame = 0;
    let currentX = 0;
    let currentWidth = 0;
    let targetX = 0;
    let targetWidth = 0;
    let velocityX = 0;
    let velocityWidth = 0;
    let previousTime = 0;

    const activeElement = () =>
      root.querySelector(`${selector}.active, ${selector}[aria-selected="true"]`);

    function measure(element) {
      if (!element) {
        indicator.classList.remove("on");
        return;
      }

      const rootRect = root.getBoundingClientRect();
      const elementRect = element.getBoundingClientRect();
      targetX = elementRect.left - rootRect.left + root.scrollLeft;
      targetWidth = elementRect.width;

      if (!indicator.classList.contains("on") || reduceMotion) {
        currentX = targetX;
        currentWidth = targetWidth;
        paint();
      }

      indicator.classList.add("on");
      if (!reduceMotion) start();
    }

    function paint() {
      indicator.style.width = `${Math.max(0, currentWidth)}px`;
      indicator.style.transform = `translate3d(${currentX}px,0,0)`;
    }

    function tick(time) {
      const dt = Math.min((time - (previousTime || time)) / 1000, 0.032);
      previousTime = time;

      const stiffness = 250;
      const damping = 28;
      velocityX += (stiffness * (targetX - currentX) - damping * velocityX) * dt;
      velocityWidth += (stiffness * (targetWidth - currentWidth) - damping * velocityWidth) * dt;
      currentX += velocityX * dt;
      currentWidth += velocityWidth * dt;

      if (
        Math.abs(targetX - currentX) < 0.15 &&
        Math.abs(targetWidth - currentWidth) < 0.15 &&
        Math.abs(velocityX) < 1 &&
        Math.abs(velocityWidth) < 1
      ) {
        currentX = targetX;
        currentWidth = targetWidth;
        velocityX = velocityWidth = 0;
        paint();
        frame = 0;
        previousTime = 0;
        return;
      }

      paint();
      frame = requestAnimationFrame(tick);
    }

    function start() {
      if (!frame) frame = requestAnimationFrame(tick);
    }

    root.addEventListener("pointerover", event => {
      if (!followHover || event.pointerType === "touch") return;
      const item = event.target.closest(selector);
      if (item && root.contains(item)) measure(item);
    });

    root.addEventListener("pointerleave", () => measure(activeElement()));
    root.addEventListener("focusin", event => {
      const item = event.target.closest(selector);
      if (item) measure(item);
    });

    const observer = new MutationObserver(() => measure(activeElement()));
    observer.observe(root, {
      subtree: true,
      attributes: true,
      attributeFilter: ["class", "aria-selected"]
    });

    const resizeObserver = new ResizeObserver(() => measure(activeElement()));
    resizeObserver.observe(root);

    document.fonts?.ready?.then(() => measure(activeElement()));
    requestAnimationFrame(() => measure(activeElement()));
  }

  function boot() {
    mountIndicator(document.querySelector(".nav-links"), "a", true);
    mountIndicator(document.querySelector("#filterBar"), ".filter-btn", false);
    mountIndicator(document.querySelector("#filters"), "button", false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
