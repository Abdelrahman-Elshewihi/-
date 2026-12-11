/* =========================================================
   ELSHEWIHI v40-final — Refractive Liquid Glass Navigation
   ---------------------------------------------------------
   * The lens is a real optical simulation, not a styled circle:
     - A "ghost" copy of the rail lives inside the lens, aligned 1:1 with the
       real rail and magnified (CSS transform, GPU-composited).
     - An SVG feDisplacementMap driven by a procedurally generated radial
       lens map bends that magnified content toward the rim (barrel/bubble
       refraction). R, G and B are displaced with slightly different strengths
       and re-combined => genuine chromatic aberration at the edges.
   * Direct 1:1 pointer drag. Spring physics only for autonomous motion.
   * One rAF loop, started on demand, idle when settled. No layout reads
     inside the frame loop (geometry is cached by measure()).
   * Reuses window.portfolioLenis when present (never creates its own).
   * Everything is removed via one AbortController on pagehide.
========================================================= */
(() => {
  "use strict";
  const root = document.querySelector("[data-liquid-navigation]");
  if (!root || root.dataset.lnInit) return;
  root.dataset.lnInit = "1";

  const track = root.querySelector(".liquid-nav__track");
  const thumb = root.querySelector(".liquid-nav__thumb");
  const lens = root.querySelector(".liquid-nav__lens");
  const lensScene = root.querySelector(".liquid-nav__lens-scene");
  const itemsList = root.querySelector(".liquid-nav__items");
  const defs = root.querySelector(".liquid-nav__filter-defs");
  const links = [...root.querySelectorAll(".liquid-nav__items .liquid-nav__link")];
  const sections = links.map(a => document.getElementById((a.getAttribute("href") || "").slice(1)));
  if (!track || !thumb || !lens || !lensScene || !itemsList || !links.length || sections.some(s => !s)) {
    root.hidden = true;
    return;
  }

  const ac = new AbortController();
  const sig = { signal: ac.signal };
  const sigPassive = { signal: ac.signal, passive: true };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pageY = () => window.scrollY || window.pageYOffset || 0;
  const lenis = () => (window.portfolioLenis && typeof window.portfolioLenis.scrollTo === "function") ? window.portfolioLenis : null;
  const lang = () => document.documentElement.lang === "en" ? "en" : "ar";

  /* ---------- optics ---------- */
  const MAGNIFY = 1.42;          // optical zoom of the rail content under the lens
  const REFRACT = 30;            // displacement strength (px at the very rim ≈ REFRACT/2)
  const CA = [0.93, 1, 1.12];     // per-channel dispersion (R,G,B) -> chromatic aberration
  let ghost = null, ghostItemsEls = [], filterNodes = null;

  function buildLensMap(size) {
    // Radial displacement map: neutral in the middle, pulling samples inward toward the
    // rim with a steep profile. R = x offset, G = y offset, 128 = no shift.
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d");
    // Canvas can be unavailable in constrained/privacy-hardened browser contexts.
    // In that case keep the glass lens functional and fall back to magnification + CSS optics.
    if (!ctx || typeof ctx.createImageData !== "function") return null;
    const img = ctx.createImageData(size, size);
    const d = img.data;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const u = (x + .5) / size * 2 - 1, v = (y + .5) / size * 2 - 1;
        const r = Math.hypot(u, v);
        let ox = 0, oy = 0;
        if (r < 1 && r > 0) {
          // steep convex profile: ~0 at the center, strong at the rim, eased to 0 at r=1
          const g = Math.pow(r, 2.6) * (1 - Math.pow(r, 14) * .35);
          ox = -(u / r) * g; oy = -(v / r) * g;
        }
        const i = (y * size + x) * 4;
        d[i] = 128 + ox * 127; d[i + 1] = 128 + oy * 127; d[i + 2] = 128; d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL("image/png");
  }
  function buildFilter(size) {
    if (!defs) return;
    const NS = "http://www.w3.org/2000/svg";
    const mk = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
    const f = mk("filter", { id: "ln-lens-refraction", filterUnits: "userSpaceOnUse", primitiveUnits: "userSpaceOnUse",
      x: 0, y: 0, width: size, height: size, "color-interpolation-filters": "sRGB" });
    const map = mk("feImage", { x: 0, y: 0, width: size, height: size, preserveAspectRatio: "none", result: "map" });
    const displacementMap = buildLensMap(96);
    if (!displacementMap) {
      lensScene.style.filter = "none";
      return;
    }
    map.setAttribute("href", displacementMap);
    f.appendChild(map);
    const only = [
      "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0",
      "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0",
      "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
    ];
    const disp = [];
    CA.forEach((k, i) => {
      const dm = mk("feDisplacementMap", { in: "SourceGraphic", in2: "map", scale: REFRACT * k, xChannelSelector: "R", yChannelSelector: "G", result: "d" + i });
      const cm = mk("feColorMatrix", { in: "d" + i, type: "matrix", values: only[i], result: "c" + i });
      f.append(dm, cm); disp.push(dm);
    });
    f.append(mk("feBlend", { in: "c0", in2: "c1", mode: "screen", result: "rg" }), mk("feBlend", { in: "rg", in2: "c2", mode: "screen" }));
    defs.textContent = "";
    defs.appendChild(f);
    filterNodes = { f, map, disp };
  }
  function resizeFilter(size) {
    if (!filterNodes) return;
    const { f, map, disp } = filterNodes;
    [f, map].forEach(n => { n.setAttribute("width", size); n.setAttribute("height", size); });
    disp.forEach(n => n.setAttribute("width", size));
  }
  function buildGhost() {
    ghost = document.createElement("div");
    ghost.className = "liquid-nav__ghost";
    ghost.setAttribute("aria-hidden", "true");
    ghost.inert = true;
    const clone = itemsList.cloneNode(true);
    clone.querySelectorAll("a").forEach(a => { a.removeAttribute("href"); a.removeAttribute("aria-label"); a.tabIndex = -1; a.removeAttribute("data-ar"); a.removeAttribute("data-en"); });
    clone.querySelectorAll(".liquid-nav__label").forEach(l => l.remove());
    const spine = track.querySelector(".liquid-nav__spine");
    if (spine) ghost.appendChild(spine.cloneNode(true));
    ghost.appendChild(clone);
    lensScene.textContent = "";
    lensScene.appendChild(ghost);
    ghostItemsEls = [...clone.querySelectorAll(".liquid-nav__item")];
  }

  /* ---------- state ---------- */
  let centers = [], anchors = [], range = 1, lensSize = 66, trackW = 54, maxScroll = 0;
  let current = 0, target = 0, vel = 0, raf = 0, lastT = 0;
  let dragging = false, pointerId = null, pointerStartY = 0, thumbStartY = 0;
  let lastPY = 0, lastPT = 0;
  let active = -1, settledIndex = -1, labelTimer = 0, settleTimer = 0, arriveTimer = 0;
  let scrollPending = false, measurePending = false, lastPct = -1, ro = null;

  function showLabel() {
    root.classList.add("is-label-visible");
    clearTimeout(labelTimer);
    labelTimer = setTimeout(() => root.classList.remove("is-label-visible"), 1250);
  }
  function setActive(index, announce) {
    index = clamp(index, 0, links.length - 1);
    if (index === active) return;
    active = index;
    links.forEach((l, i) => { if (i === index) l.setAttribute("aria-current", "location"); else l.removeAttribute("aria-current"); });
    ghostItemsEls.forEach((it, i) => it.classList.toggle("is-active", i === index));
    if (announce) showLabel();
    updateAria(true);
  }
  function updateAria(force) {
    const pct = maxScroll ? Math.round(clamp(pageY() / maxScroll, 0, 1) * 100) : 0;
    if (!force && pct === lastPct) return;
    lastPct = pct;
    thumb.setAttribute("aria-valuenow", String(pct));
    const label = links[active] ? (links[active].dataset[lang()] || links[active].dataset.ar || "") : "";
    thumb.setAttribute("aria-valuetext", label ? `${label}, ${pct}%` : `${pct}%`);
  }

  /* ---------- scroll <-> rail mapping ---------- */
  function scrollToRail(y) {
    if (anchors.length < 2) return 0;
    if (y <= anchors[0]) return centers[0] - lensSize / 2;
    for (let i = 0; i < anchors.length - 1; i++) {
      const a = anchors[i], b = anchors[i + 1];
      if (y <= b || i === anchors.length - 2) {
        const t = b > a ? clamp((y - a) / (b - a), 0, 1) : 1;
        return centers[i] + (centers[i + 1] - centers[i]) * t - lensSize / 2;
      }
    }
    return centers[centers.length - 1] - lensSize / 2;
  }
  function railToScroll(top) {
    if (centers.length < 2) return anchors[0] || 0;
    const c = top + lensSize / 2;
    if (c <= centers[0]) return anchors[0];
    for (let i = 0; i < centers.length - 1; i++) {
      const a = centers[i], b = centers[i + 1];
      if (c <= b || i === centers.length - 2) {
        const t = b > a ? clamp((c - a) / (b - a), 0, 1) : 1;
        return anchors[i] + (anchors[i + 1] - anchors[i]) * t;
      }
    }
    return anchors[anchors.length - 1];
  }
  function findActive(y) {
    let n = 0;
    for (let i = 0; i < anchors.length - 1; i++) {
      if (y >= anchors[i] + (anchors[i + 1] - anchors[i]) * .5) n = i + 1; else break;
    }
    return n;
  }

  function measure() {
    if (ac.signal.aborted) return;
    const tr = track.getBoundingClientRect();
    const ls = thumb.getBoundingClientRect();
    const newSize = Math.round(ls.width || 66);
    if (newSize !== lensSize) resizeFilter(newSize);
    lensSize = newSize;
    trackW = tr.width;
    range = Math.max(1, tr.height - lensSize);
    maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    centers = links.map((_, i) => lensSize / 2 + (links.length === 1 ? .5 : i / (links.length - 1)) * range);
    anchors = sections.map(s => clamp(s.getBoundingClientRect().top + pageY(), 0, maxScroll));
    for (let i = 1; i < anchors.length; i++) anchors[i] = Math.max(anchors[i], anchors[i - 1]);
    const apply = (list) => list.forEach((it, i) => it && it.style.setProperty("--ln-item-y", `${centers[i]}px`));
    apply(links.map(l => l.closest(".liquid-nav__item")));
    apply(ghostItemsEls);
    ghost.style.width = trackW + "px";
    ghost.style.height = tr.height + "px";
    sync(true);
  }
  function scheduleMeasure() {
    if (measurePending || ac.signal.aborted) return;
    measurePending = true;
    requestAnimationFrame(() => { measurePending = false; measure(); });
  }

  /* ---------- rendering (no layout reads) ---------- */
  function render() {
    thumb.style.transform = `translate3d(-50%,${current.toFixed(2)}px,0)`;
    // ghost rail: align with the real rail, then magnify around the lens centre
    const cx = lensSize / 2, cy = lensSize / 2;
    ghost.style.transform =
      `translate3d(${cx}px,${cy}px,0) scale(${MAGNIFY}) translate3d(${(-trackW / 2).toFixed(2)}px,${(-(current + lensSize / 2)).toFixed(2)}px,0)`;
    // Velocity-reactive liquid body: subtle axial stretch, counter-squash,
    // moving specular highlight and a tiny optical parallax in the magnified scene.
    const signed = clamp(vel / 1450, -1, 1);
    const speed = Math.abs(signed);
    const sx = 1 - speed * .055;
    const sy = 1 + speed * .105;
    lens.style.setProperty("--ln-sx", sx.toFixed(3));
    lens.style.setProperty("--ln-sy", sy.toFixed(3));
    lens.style.setProperty("--ln-drift", (signed * 9).toFixed(2) + "px");
    lens.style.setProperty("--ln-drift-x", (Math.abs(signed) * 2.8).toFixed(2) + "px");
    lens.style.setProperty("--ln-energy", (speed * .8).toFixed(3));
    if (lensScene) {
      lensScene.style.transform = `translate3d(${(signed * 1.2).toFixed(2)}px,${(-signed * 1.8).toFixed(2)}px,0) scale(${(1 + speed * .018).toFixed(3)})`;
    }
  }
  function startLoop() {
    if (raf || dragging || ac.signal.aborted) return;
    lastT = 0;
    raf = requestAnimationFrame(tick);
  }
  function tick(now) {
    raf = 0;
    if (ac.signal.aborted || dragging) return;
    const dt = lastT ? clamp((now - lastT) / 1000, .001, .05) : .016;
    lastT = now;
    if (reduced.matches) { current = target; vel = 0; }
    else {
      // critically-damped-ish spring, stiff enough to track scrolling closely
      const k = 760, c = 43;
      const a = k * (target - current) - c * vel;
      vel += a * dt;
      current += vel * dt;
    }
    current = clamp(current, 0, range);
    render();
    if (Math.abs(target - current) > .08 || Math.abs(vel) > 4) raf = requestAnimationFrame(tick);
    else { current = target; vel = 0; lastT = 0; render(); }
  }
  function sync(immediate) {
    if (dragging || ac.signal.aborted) return;
    const y = pageY();
    target = clamp(scrollToRail(y), 0, range);
    const idx = findActive(y);
    setActive(idx, idx !== active && active !== -1);
    updateAria(false);
    if (immediate || reduced.matches) { current = target; vel = 0; render(); }
    else startLoop();
  }

  /* ---------- scrolling ---------- */
  function scrollTo(y, immediate) {
    const dest = clamp(y, 0, maxScroll);
    const l = lenis();
    if (l) l.scrollTo(dest, (immediate || reduced.matches) ? { immediate: true, force: true } : { duration: .8, easing: t => 1 - Math.pow(1 - t, 4), force: true });
    else if (immediate || reduced.matches) window.scrollTo(0, dest);
    else window.scrollTo({ top: dest, behavior: "smooth" });
  }
  function navigate(i) {
    i = clamp(i, 0, sections.length - 1);
    const dest = clamp(sections[i].getBoundingClientRect().top + pageY(), 0, maxScroll);
    setActive(i, true);
    scrollTo(dest, false);
  }
  function pulse() {
    if (reduced.matches) return;
    root.classList.remove("is-arriving");
    void lens.offsetWidth; // one-off restart of the CSS animation (not in the frame loop)
    root.classList.add("is-arriving");
    clearTimeout(arriveTimer);
    arriveTimer = setTimeout(() => root.classList.remove("is-arriving"), 520);
  }
  function onScroll() {
    if (dragging) return;
    if (!scrollPending) {
      scrollPending = true;
      requestAnimationFrame(() => { scrollPending = false; sync(false); });
    }
    // "arrival" feedback once the page comes to rest on a new section
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      if (active !== settledIndex) { if (settledIndex !== -1) pulse(); settledIndex = active; }
    }, 140);
  }

  /* ---------- pointer drag (1:1, no smoothing) ---------- */
  function onDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    if (e.isPrimary === false) return;
    dragging = true; pointerId = e.pointerId; pointerStartY = e.clientY; thumbStartY = current;
    lastPY = current; lastPT = e.timeStamp; vel = 0;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    const l = lenis(); if (l && l.stop) { /* keep Lenis running; we drive it immediately */ }
    root.classList.add("is-dragging");
    try { thumb.setPointerCapture(pointerId); } catch (_) {}
    showLabel(); e.preventDefault();
  }
  function onMove(e) {
    if (!dragging || e.pointerId !== pointerId) return;
    // coalesced events keep drag precise on high-polling-rate pointers
    const next = clamp(thumbStartY + (e.clientY - pointerStartY), 0, range);
    const dtm = Math.max(1, e.timeStamp - lastPT);
    vel = clamp((next - lastPY) / dtm * 1000, -2200, 2200);
    lastPY = next; lastPT = e.timeStamp;
    current = target = next;
    render();
    const dest = railToScroll(next);
    scrollTo(dest, true);
    setActive(findActive(dest), true);
    updateAria(false);
    e.preventDefault();
  }
  function onUp(e) {
    if (!dragging) return;
    if (e && e.pointerId !== undefined && pointerId !== null && e.pointerId !== pointerId) return;
    dragging = false;
    try { if (pointerId !== null && thumb.hasPointerCapture(pointerId)) thumb.releasePointerCapture(pointerId); } catch (_) {}
    pointerId = null; root.classList.remove("is-dragging");
    settledIndex = active; pulse();
    sync(false); startLoop();
  }
  thumb.addEventListener("pointerdown", onDown, sig);
  thumb.addEventListener("pointermove", onMove, sig);
  thumb.addEventListener("pointerup", onUp, sig);
  thumb.addEventListener("pointercancel", onUp, sig);
  thumb.addEventListener("lostpointercapture", onUp, sig);
  thumb.addEventListener("contextmenu", e => e.preventDefault(), sig);

  links.forEach((link, i) => link.addEventListener("click", e => { e.preventDefault(); navigate(i); }, sig));
  track.addEventListener("click", e => {
    if (e.target.closest(".liquid-nav__thumb,.liquid-nav__link")) return;
    const r = track.getBoundingClientRect();
    scrollTo(railToScroll(clamp(e.clientY - r.top - lensSize / 2, 0, range)), false);
    showLabel();
  }, sig);
  thumb.addEventListener("keydown", e => {
    const keys = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    let i = Math.max(0, active);
    if (e.key === "ArrowUp" || e.key === "PageUp") i--;
    if (e.key === "ArrowDown" || e.key === "PageDown") i++;
    if (e.key === "Home") i = 0;
    if (e.key === "End") i = links.length - 1;
    navigate(i);
  }, sig);

  window.addEventListener("scroll", onScroll, sigPassive);
  window.addEventListener("resize", scheduleMeasure, sigPassive);
  window.addEventListener("load", scheduleMeasure, { once: true, signal: ac.signal });
  if ("ResizeObserver" in window) {
    ro = new ResizeObserver(scheduleMeasure);
    ro.observe(document.getElementById("main") || document.documentElement);
    sections.forEach(s => ro.observe(s));
  }

  /* ---------- language ---------- */
  function applyLang() {
    const l = lang();
    root.setAttribute("aria-label", l === "en" ? "Page sections" : "أقسام الصفحة");
    thumb.setAttribute("aria-label", l === "en" ? "Drag to move between page sections" : "اسحب للتنقل بين أقسام الموقع");
    links.forEach(link => {
      const label = link.querySelector(".liquid-nav__label");
      const v = link.dataset[l] || link.dataset.ar || "Section";
      if (label) label.textContent = v;
      link.setAttribute("aria-label", v);
    });
    updateAria(true);
  }
  const langObserver = new MutationObserver(applyLang);
  langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  if (reduced.addEventListener) reduced.addEventListener("change", () => sync(true), sig);

  /* ---------- boot ---------- */
  buildFilter(Math.round(thumb.getBoundingClientRect().width || 66));
  buildGhost();
  applyLang();
  measure();
  settledIndex = active;
  root.classList.add("is-ready");
  window.refreshLiquidNavigation = scheduleMeasure;
  window.addEventListener("pagehide", () => {
    ac.abort();
    if (raf) cancelAnimationFrame(raf);
    clearTimeout(labelTimer); clearTimeout(settleTimer); clearTimeout(arriveTimer);
    if (ro) ro.disconnect();
    langObserver.disconnect();
    if (window.refreshLiquidNavigation === scheduleMeasure) {
      delete window.refreshLiquidNavigation;
    }
  }, { once: true });
})();
