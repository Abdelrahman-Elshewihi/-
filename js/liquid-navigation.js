/* =========================================================
   ELSHEWIHI — Liquid Navigation v39
   Small-footprint, two-way scroll navigation.
   - Direct 1:1 pointer tracking while dragging
   - Spring-follow only when not directly manipulated
   - Uses the existing Lenis instance when available
   - Accessible links + keyboard slider fallback
========================================================= */
(function () {
  "use strict";

  const root = document.querySelector("[data-liquid-navigation]");
  if (!root) return;

  const track = root.querySelector(".liquid-nav__track");
  const thumb = root.querySelector(".liquid-nav__thumb");
  const drop = root.querySelector(".liquid-nav__drop");
  const ripple = root.querySelector(".liquid-nav__ripple");
  const links = Array.from(root.querySelectorAll(".liquid-nav__link"));
  const sections = links.map(link => {
    const id = (link.getAttribute("href") || "").slice(1);
    return id ? document.getElementById(id) : null;
  });

  if (!track || !thumb || !drop || !links.length || sections.some(section => !section)) {
    root.hidden = true;
    return;
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const scrollY = () => window.scrollY || window.pageYOffset || 0;
  const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const prefersReduced = () => reducedMotion.matches;

  let anchors = [];
  let range = 1;
  let thumbHeight = 52;
  let current = 0;
  let target = 0;
  let velocity = 0;
  let raf = 0;
  let lastTime = 0;
  let dragging = false;
  let pointerId = null;
  let pointerOrigin = 0;
  let thumbOrigin = 0;
  let lastPointerY = 0;
  let lastPointerTime = 0;
  let activeIndex = -1;
  let labelTimer = 0;
  let arrivalRaf = 0;
  let resizeObserver = null;
  let destroyed = false;

  function getLenis() {
    return window.portfolioLenis && typeof window.portfolioLenis.scrollTo === "function"
      ? window.portfolioLenis : null;
  }

  function renderPosition() {
    thumb.style.transform = `translate3d(-50%, ${current.toFixed(2)}px, 0)`;
    const pct = Math.round((current / Math.max(1, range)) * 100);
    thumb.setAttribute("aria-valuenow", String(clamp(pct, 0, 100)));
    const label = links[Math.max(0, activeIndex)]?.querySelector(".liquid-nav__label")?.textContent || "";
    thumb.setAttribute("aria-valuetext", label ? `${label}, ${pct}%` : `${pct}%`);
    if (ripple) ripple.style.top = `${current + thumbHeight / 2}px`;
  }

  function setActive(index) {
    const next = clamp(index, 0, links.length - 1);
    if (next === activeIndex) return;
    activeIndex = next;
    links.forEach((link, i) => {
      if (i === activeIndex) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    renderPosition();
    showLabelBriefly();
  }

  function activeFromScroll(y) {
    const threshold = y + Math.min(140, window.innerHeight * 0.28);
    let next = 0;
    for (let i = 0; i < anchors.length; i++) {
      if (threshold >= anchors[i]) next = i;
      else break;
    }
    setActive(next);
  }

  function scrollProgress(y) {
    const max = maxScroll();
    return max > 0 ? clamp(y / max, 0, 1) : 0;
  }

  function progressToScroll(progress) {
    return clamp(progress, 0, 1) * maxScroll();
  }

  function measure() {
    if (destroyed) return;
    const rect = track.getBoundingClientRect();
    thumbHeight = thumb.getBoundingClientRect().height || 52;
    range = Math.max(1, rect.height - thumbHeight);
    const max = Math.max(1, maxScroll());

    anchors = sections.map(section => clamp(section.getBoundingClientRect().top + scrollY(), 0, max));
    for (let i = 1; i < anchors.length; i++) anchors[i] = Math.max(anchors[i], anchors[i - 1]);

    links.forEach((link, i) => {
      const item = link.closest(".liquid-nav__item");
      if (item) item.style.setProperty("--item-y", `${thumbHeight / 2 + (anchors[i] / max) * range}px`);
    });
    syncFromScroll(true);
  }

  function animate(now) {
    raf = 0;
    if (destroyed || dragging) return;
    const dt = lastTime ? clamp((now - lastTime) / 16.667, .5, 2) : 1;
    lastTime = now;

    if (prefersReduced()) {
      current = target;
      velocity = 0;
    } else {
      const delta = target - current;
      // Responsive critically-damped feel; no long elastic tail.
      velocity = (velocity + delta * .34 * dt) * Math.pow(.72, dt);
      current += velocity * dt;
      if (Math.abs(delta) < .16 && Math.abs(velocity) < .12) {
        current = target;
        velocity = 0;
      }
    }

    current = clamp(current, 0, range);
    renderPosition();

    const speed = clamp(Math.abs(velocity) / 8, 0, 1);
    const direction = velocity >= 0 ? 1 : -1;
    const sx = 1 - speed * .075;
    const sy = 1 + speed * .16;
    const tilt = direction * speed * 2.6;
    drop.style.transform = `scale(${sx.toFixed(3)},${sy.toFixed(3)}) rotate(${tilt.toFixed(2)}deg)`;

    if (Math.abs(target - current) > .16 || Math.abs(velocity) > .12) {
      raf = requestAnimationFrame(animate);
    } else {
      current = target;
      velocity = 0;
      lastTime = 0;
      drop.style.transform = "";
      renderPosition();
    }
  }

  function requestAnimation() {
    if (destroyed || dragging || raf || prefersReduced()) {
      if (prefersReduced()) {
        current = target;
        velocity = 0;
        drop.style.transform = "";
        renderPosition();
      }
      return;
    }
    raf = requestAnimationFrame(animate);
  }

  function scrollTo(y, immediate) {
    const destination = clamp(y, 0, maxScroll());
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(destination, immediate || prefersReduced()
        ? { immediate: true, force: true }
        : { duration: .72, easing: t => 1 - Math.pow(1 - t, 4), force: true });
    } else {
      window.scrollTo({ top: destination, behavior: immediate || prefersReduced() ? "auto" : "smooth" });
    }
  }

  function syncFromScroll(immediate) {
    if (dragging) return;
    const y = scrollY();
    target = scrollProgress(y) * range;
    activeFromScroll(y);
    if (immediate || prefersReduced()) {
      current = target;
      velocity = 0;
      drop.style.transform = "";
      renderPosition();
    } else {
      requestAnimation();
    }
  }

  function pulseAtCurrent() {
    if (!ripple || prefersReduced()) return;
    root.classList.remove("is-arriving");
    // Restart the CSS ripple at the current thumb coordinate.
    void ripple.offsetWidth;
    root.classList.add("is-arriving");
    window.setTimeout(() => root.classList.remove("is-arriving"), 700);
  }

  function showLabelBriefly() {
    root.classList.add("is-label-visible");
    window.clearTimeout(labelTimer);
    labelTimer = window.setTimeout(() => root.classList.remove("is-label-visible"), 1500);
  }

  function navigateTo(index) {
    const section = sections[index];
    if (!section) return;
    const destination = clamp(section.getBoundingClientRect().top + scrollY(), 0, maxScroll());
    target = scrollProgress(destination) * range;
    setActive(index);
    requestAnimation();
    scrollTo(destination, false);
    showLabelBriefly();

    if (arrivalRaf) cancelAnimationFrame(arrivalRaf);
    const started = performance.now();
    const watch = () => {
      if (destroyed) return;
      const currentScroll = scrollY();
      if (Math.abs(currentScroll - destination) < 28) {
        pulseAtCurrent();
        arrivalRaf = 0;
        return;
      }
      if (performance.now() - started > 2200) {
        arrivalRaf = 0;
        return;
      }
      arrivalRaf = requestAnimationFrame(watch);
    };
    arrivalRaf = requestAnimationFrame(watch);
  }

  function onPointerDown(event) {
    if (event.button !== undefined && event.button !== 0) return;
    if (event.isPrimary === false) return;
    dragging = true;
    pointerId = event.pointerId;
    pointerOrigin = event.clientY;
    thumbOrigin = current;
    lastPointerY = current;
    lastPointerTime = event.timeStamp;
    velocity = 0;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    root.classList.add("is-dragging");
    try { thumb.setPointerCapture(pointerId); } catch (_) {}
    event.preventDefault();
  }

  function onPointerMove(event) {
    if (!dragging || (pointerId !== null && event.pointerId !== pointerId)) return;
    const next = clamp(thumbOrigin + (event.clientY - pointerOrigin), 0, range);
    const elapsed = Math.max(1, event.timeStamp - lastPointerTime);
    velocity = clamp(((next - lastPointerY) / elapsed) * 16.667, -14, 14);
    lastPointerY = next;
    lastPointerTime = event.timeStamp;

    // Direct manipulation is deliberately 1:1: never spring-interpolate under the finger.
    current = target = next;
    renderPosition();
    const speed = clamp(Math.abs(velocity) / 10, 0, 1);
    const direction = velocity >= 0 ? 1 : -1;
    drop.style.transform = `scale(${(1 - speed * .08).toFixed(3)},${(1 + speed * .18).toFixed(3)}) rotate(${(direction * speed * 2.8).toFixed(2)}deg)`;

    const destination = progressToScroll(range ? next / range : 0);
    scrollTo(destination, true);
    activeFromScroll(destination);
    showLabelBriefly();
    event.preventDefault();
  }

  function onPointerUp(event) {
    if (!dragging || (event && pointerId !== null && event.pointerId !== undefined && event.pointerId !== pointerId)) return;
    dragging = false;
    pointerId = null;
    root.classList.remove("is-dragging");
    // Keep the last directly manipulated position, then settle to actual browser scroll.
    drop.style.transform = "";
    syncFromScroll(false);
    pulseAtCurrent();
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
      navigateTo(index);
    });
  });

  // Clicking the thin rail seeks to the corresponding document progress.
  track.addEventListener("click", event => {
    if (event.target.closest(".liquid-nav__thumb, .liquid-nav__link")) return;
    const rect = track.getBoundingClientRect();
    const y = clamp(event.clientY - rect.top - thumbHeight / 2, 0, range);
    const destination = progressToScroll(y / range);
    target = scrollProgress(destination) * range;
    scrollTo(destination, false);
    requestAnimation();
  });

  thumb.addEventListener("keydown", event => {
    const supported = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"];
    if (!supported.includes(event.key)) return;
    event.preventDefault();
    let next = Math.max(0, activeIndex);
    if (event.key === "ArrowUp" || event.key === "PageUp") next--;
    if (event.key === "ArrowDown" || event.key === "PageDown") next++;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = links.length - 1;
    navigateTo(clamp(next, 0, links.length - 1));
  });

  let scrollQueued = false;
  window.addEventListener("scroll", () => {
    if (dragging || scrollQueued) return;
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
    resizeObserver.observe(document.getElementById("main") || document.documentElement);
    const projects = document.getElementById("projectsGrid");
    if (projects) resizeObserver.observe(projects);
  }

  const langObserver = new MutationObserver(() => {
    const lang = document.documentElement.lang || "ar";
    root.setAttribute("aria-label", lang === "en" ? "Page sections" : "أقسام الصفحة");
    links.forEach(link => {
      const label = link.querySelector(".liquid-nav__label");
      if (label) label.textContent = link.dataset[lang] || link.dataset.ar || label.textContent;
      link.setAttribute("aria-label", link.dataset[lang] || link.dataset.ar || label?.textContent || "Section");
    });
  });
  langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  root.setAttribute("aria-label", (document.documentElement.lang || "ar") === "en" ? "Page sections" : "أقسام الصفحة");

  if (reducedMotion.addEventListener) reducedMotion.addEventListener("change", () => syncFromScroll(true));

  // Initial labels follow the page's current language.
  const initialLang = document.documentElement.lang || "ar";
  links.forEach(link => {
    const label = link.querySelector(".liquid-nav__label");
    if (label) label.textContent = link.dataset[initialLang] || link.dataset.ar || label.textContent;
    link.setAttribute("aria-label", link.dataset[initialLang] || link.dataset.ar || label?.textContent || "Section");
  });

  measure();
  root.classList.add("is-ready");
  window.refreshLiquidNavigation = measure;

  window.addEventListener("pagehide", () => {
    destroyed = true;
    if (raf) cancelAnimationFrame(raf);
    if (arrivalRaf) cancelAnimationFrame(arrivalRaf);
    window.clearTimeout(labelTimer);
    if (resizeObserver) resizeObserver.disconnect();
    langObserver.disconnect();
  }, { once: true });
})();
