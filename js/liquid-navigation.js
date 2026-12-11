/* =========================================================
   ELSHEWIHI — Liquid Glass Navigation v38
   Spring-follow motion, two-way scroll sync, touch + keyboard.
   Reuses the page's existing Lenis instance; no new dependency.
========================================================= */
(function () {
  "use strict";

  const root = document.querySelector("[data-liquid-navigation]");
  if (!root) return;

  const track = root.querySelector(".liquid-nav__track");
  const thumb = root.querySelector(".liquid-nav__thumb");
  const glass = root.querySelector(".liquid-nav__glass");
  const links = Array.from(root.querySelectorAll(".liquid-nav__link"));
  const sections = links.map(link => document.getElementById((link.getAttribute("href") || "").slice(1))).filter(Boolean);
  if (!track || !thumb || !glass || !sections.length) {
    root.hidden = true;
    return;
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const getScrollY = () => window.scrollY || window.pageYOffset || 0;
  const getMaxScroll = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

  let anchors = [];
  let trackRange = 1;
  let thumbHeight = 54;
  let currentY = 0;
  let targetY = 0;
  let velocity = 0;
  let rafId = 0;
  let lastFrame = 0;
  let dragging = false;
  let activeIndex = -1;
  let pointerStartY = 0;
  let pointerStartThumbY = 0;
  let lastDragY = 0;
  let lastDragTime = 0;
  let resizeObserver = null;
  let destroyed = false;

  function measure() {
    if (destroyed) return;
    const trackRect = track.getBoundingClientRect();
    thumbHeight = thumb.getBoundingClientRect().height || 54;
    trackRange = Math.max(1, trackRect.height - thumbHeight);

    const maxScroll = getMaxScroll();
    anchors = sections.map(section => {
      const absoluteTop = section.getBoundingClientRect().top + getScrollY();
      return clamp(absoluteTop, 0, maxScroll);
    });

    // Prevent out-of-order markers if a section is shorter than its neighbor.
    for (let i = 1; i < anchors.length; i++) {
      anchors[i] = Math.max(anchors[i], anchors[i - 1]);
    }

    links.forEach((link, index) => {
      const markerY = thumbHeight / 2 + (anchors[index] / maxScroll) * trackRange;
      link.closest(".liquid-nav__item").style.top = markerY + "px";
    });

    syncFromScroll(true);
  }

  function progressForScroll(y) {
    return clamp(y / getMaxScroll(), 0, 1);
  }

  function scrollForProgress(progress) {
    return clamp(progress, 0, 1) * getMaxScroll();
  }

  function setActiveFromScroll(y) {
    let next = 0;
    for (let i = 0; i < anchors.length; i++) {
      if (y >= anchors[i] - Math.min(90, window.innerHeight * 0.12)) next = i;
    }
    if (next === activeIndex) return;
    activeIndex = next;
    links.forEach((link, index) => {
      if (index === activeIndex) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function renderPosition() {
    thumb.style.transform = "translate3d(0," + currentY.toFixed(2) + "px,0)";
    const percent = Math.round((currentY / Math.max(1, trackRange)) * 100);
    thumb.setAttribute("aria-valuenow", String(clamp(percent, 0, 100)));
  }

  function animate(time) {
    rafId = 0;
    if (destroyed) return;

    const dt = lastFrame ? clamp((time - lastFrame) / 16.667, 0.5, 2) : 1;
    lastFrame = time;

    const difference = targetY - currentY;
    if (reducedMotion.matches) {
      currentY = targetY;
      velocity = 0;
    } else {
      // A damped spring: responsive under the finger, soft when settling.
      const stiffness = dragging ? 0.34 : 0.22;
      const damping = dragging ? 0.72 : 0.76;
      velocity = (velocity + difference * stiffness * dt) * Math.pow(damping, dt);
      currentY += velocity * dt;
      if (Math.abs(difference) < 0.12 && Math.abs(velocity) < 0.12) {
        currentY = targetY;
        velocity = 0;
      }
    }

    currentY = clamp(currentY, 0, trackRange);
    renderPosition();

    const speed = clamp(Math.abs(velocity) / 9, 0, 1);
    const direction = velocity >= 0 ? 1 : -1;
    const stretch = 1 + speed * 0.19;
    const squash = 1 - speed * 0.075;
    const tilt = direction * speed * 3.2;
    glass.style.transform = "scale(" + squash.toFixed(3) + "," + stretch.toFixed(3) + ") rotate(" + tilt.toFixed(2) + "deg)";
    glass.style.borderRadius = speed > 0.16
      ? (direction > 0 ? "48% 48% 42% 42% / 34% 34% 66% 66%" : "42% 42% 48% 48% / 66% 66% 34% 34%")
      : "48% 48% 46% 46% / 39% 39% 58% 58%";

    if (Math.abs(targetY - currentY) > 0.12 || Math.abs(velocity) > 0.12 || dragging) {
      rafId = requestAnimationFrame(animate);
    } else {
      lastFrame = 0;
      glass.style.transform = "";
    }
  }

  function requestAnimation() {
    if (rafId || reducedMotion.matches || destroyed) {
      if (reducedMotion.matches) {
        currentY = targetY;
        velocity = 0;
        renderPosition();
        glass.style.transform = "";
      }
      return;
    }
    rafId = requestAnimationFrame(animate);
  }

  function scrollToY(y, immediate) {
    const target = clamp(y, 0, getMaxScroll());
    const lenis = window.portfolioLenis;
    if (lenis && typeof lenis.scrollTo === "function") {
      if (immediate || reducedMotion.matches) {
        lenis.scrollTo(target, { immediate: true, force: true });
      } else {
        lenis.scrollTo(target, {
          duration: 0.82,
          easing: t => 1 - Math.pow(1 - t, 4),
          force: true
        });
      }
    } else if (immediate || reducedMotion.matches) {
      window.scrollTo(0, target);
    } else {
      window.scrollTo({ top: target, behavior: "smooth" });
    }
  }

  function syncFromScroll(immediate) {
    if (dragging) return;
    const y = getScrollY();
    targetY = progressForScroll(y) * trackRange;
    setActiveFromScroll(y);
    if (immediate || reducedMotion.matches) {
      currentY = targetY;
      velocity = 0;
      renderPosition();
      glass.style.transform = "";
    } else {
      requestAnimation();
    }
  }

  function pulseArrival() {
    root.classList.remove("is-arriving");
    // Force a style boundary so repeated arrivals can replay the ripple.
    void root.offsetWidth;
    root.classList.add("is-arriving");
  }

  function onPointerDown(event) {
    if (event.button !== undefined && event.button !== 0) return;
    if (event.isPrimary === false) return;
    dragging = true;
    pointerStartY = event.clientY;
    pointerStartThumbY = currentY;
    lastDragY = currentY;
    lastDragTime = event.timeStamp;
    velocity = 0;
    root.classList.add("is-dragging");
    try { thumb.setPointerCapture(event.pointerId); } catch (_) {}
    event.preventDefault();
    requestAnimation();
  }

  function onPointerMove(event) {
    if (!dragging) return;
    const nextY = clamp(pointerStartThumbY + (event.clientY - pointerStartY), 0, trackRange);
    const elapsed = Math.max(1, event.timeStamp - lastDragTime);
    velocity = clamp(((nextY - lastDragY) / elapsed) * 16.667, -18, 18);
    lastDragY = nextY;
    lastDragTime = event.timeStamp;
    // During direct manipulation, the glass object follows the finger 1:1.
    currentY = targetY = nextY;
    renderPosition();
    const speed = clamp(Math.abs(velocity) / 12, 0, 1);
    const direction = velocity >= 0 ? 1 : -1;
    glass.style.transform = "scale(" + (1 - speed * .07).toFixed(3) + "," + (1 + speed * .2).toFixed(3) + ") rotate(" + (direction * speed * 3).toFixed(2) + "deg)";
    const progress = trackRange ? nextY / trackRange : 0;
    const scrollY = scrollForProgress(progress);
    scrollToY(scrollY, true);
    setActiveFromScroll(scrollY);
    event.preventDefault();
  }

  function onPointerUp() {
    if (!dragging) return;
    dragging = false;
    velocity = 0;
    glass.style.transform = "";
    root.classList.remove("is-dragging");
    syncFromScroll(false);
    pulseArrival();
    requestAnimation();
  }

  thumb.addEventListener("pointerdown", onPointerDown);
  thumb.addEventListener("pointermove", onPointerMove);
  thumb.addEventListener("pointerup", onPointerUp);
  thumb.addEventListener("pointercancel", onPointerUp);
  thumb.addEventListener("lostpointercapture", onPointerUp);

  links.forEach((link, index) => {
    link.addEventListener("click", event => {
      event.preventDefault();
      const destination = anchors[index] ?? sections[index].getBoundingClientRect().top + getScrollY();
      targetY = progressForScroll(destination) * trackRange;
      setActiveFromScroll(destination);
      requestAnimation();
      scrollToY(destination, false);
      pulseArrival();
    });
  });

  thumb.addEventListener("keydown", event => {
    const keys = ["ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    let index = Math.max(0, activeIndex);
    if (event.key === "ArrowUp" || event.key === "PageUp") index--;
    if (event.key === "ArrowDown" || event.key === "PageDown") index++;
    if (event.key === "Home") index = 0;
    if (event.key === "End") index = links.length - 1;
    links[clamp(index, 0, links.length - 1)].click();
  });

  let scrollQueued = false;
  window.addEventListener("scroll", () => {
    if (scrollQueued || dragging) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      scrollQueued = false;
      syncFromScroll(false);
    });
  }, { passive: true });

  window.addEventListener("resize", measure, { passive: true });
  window.addEventListener("load", measure, { once: true });
  if ("ResizeObserver" in window) {
    resizeObserver = new ResizeObserver(() => measure());
    resizeObserver.observe(document.documentElement);
  }

  const languageObserver = new MutationObserver(() => {
    const lang = document.documentElement.lang || "ar";
    links.forEach(link => {
      const label = link.querySelector(".liquid-nav__label");
      if (label) label.textContent = link.dataset[lang] || link.dataset.ar || label.textContent;
    });
  });
  languageObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener("change", () => syncFromScroll(true));
  }

  const initialLang = document.documentElement.lang || "ar";
  links.forEach(link => {
    const label = link.querySelector(".liquid-nav__label");
    if (label) label.textContent = link.dataset[initialLang] || link.dataset.ar || label.textContent;
  });

  measure();
  window.refreshLiquidNavigation = measure;

  window.addEventListener("pagehide", () => {
    destroyed = true;
    if (rafId) cancelAnimationFrame(rafId);
    if (resizeObserver) resizeObserver.disconnect();
    languageObserver.disconnect();
  }, { once: true });
})();
