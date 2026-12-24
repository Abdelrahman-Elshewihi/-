/* Liquid Glass: زجاج شفاف بيكسر اللي وراه عند الحواف (Chromium) */
(() => {
  "use strict";
  // المتصفحات التانية بتفضل على زجاج CSS العادي
  if (!/Chrome\//.test(navigator.userAgent) || matchMedia("(prefers-reduced-transparency: reduce)").matches) return;

  const TARGETS = ".navbar,.nav-btn,.nav-cta,.chip,.filter-bar,.filter-bar .gl-ind,.proj-open,.modal-close,#modalTech>*,.modal-visit,.contact-btn,.chat-fab,#chatSend,.avatar-tag";
  const NS = "http://www.w3.org/2000/svg";
  const lenses = new Map();
  const node = (parent, name, attrs) => {
    const el = document.createElementNS(NS, name);
    for (const key in attrs) el.setAttribute(key, attrs[key]);
    return parent.appendChild(el);
  };
  const defs = node(document.body, "svg", { width: 0, height: 0, "aria-hidden": "true", style: "position:absolute" });

  // خريطة الإزاحة: نفس فكرة الـ shader (مسافة من الحافة + ميل الشطفة + اتجاه العمودي)
  function lensMap(w, h, radius, bevel) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    const image = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const px = x + 0.5 - w / 2, py = y + 0.5 - h / 2;
        const qx = Math.abs(px) - (w / 2 - radius), qy = Math.abs(py) - (h / 2 - radius);
        const cx = Math.max(qx, 0), cy = Math.max(qy, 0), len = Math.hypot(cx, cy);
        const depth = radius - len - Math.min(Math.max(qx, qy), 0);
        const slope = (1 - Math.min(Math.max(depth / bevel, 0), 1)) ** 2;
        const nx = len ? (cx / len) * Math.sign(px) : qx > qy ? Math.sign(px) : 0;
        const ny = len ? (cy / len) * Math.sign(py) : qx > qy ? 0 : Math.sign(py);
        const i = (y * w + x) * 4;
        image.data[i] = 128 - nx * slope * 127;
        image.data[i + 1] = 128 - ny * slope * 127;
        image.data[i + 2] = 128;
        image.data[i + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas.toDataURL();
  }

  // الأزرار اللي ليها نفس المقاس بتتشارك فلتر واحد
  function lensFor(w, h, radius) {
    // تقريب المقاسات لأقرب 4px: نفس الشكل تمامًا للعين، بس عدد الفلاتر والخرائط المولّدة بيقل بشكل ضخم (أداء أعلى مع تغيير حجم الشاشة)
    w = Math.round(w / 4) * 4; h = Math.round(h / 4) * 4; radius = Math.round(radius / 4) * 4;
    const id = `lens-${w}-${h}-${radius}`;
    if (lenses.has(id)) return id;
    const bevel = Math.min(22, h / 2, w / 2);
    const filter = node(defs, "filter", { id, x: 0, y: 0, width: w, height: h, filterUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB" });
    node(filter, "feImage", { result: "map", width: w, height: h, preserveAspectRatio: "none", href: lensMap(w, h, radius, bevel) });
    // تشتت لوني خفيف: إزاحة مختلفة لكل قناة
    ["r", "g", "b"].forEach((name, c) => {
      node(filter, "feDisplacementMap", { in: "SourceGraphic", in2: "map", scale: bevel * (1.3 + c * 0.025), xChannelSelector: "R", yChannelSelector: "G" });
      const keep = [0, 1, 2].map(row => [0, 1, 2].map(col => +(row === c && col === c)).join(" ") + " 0 0").join(" ");
      node(filter, "feColorMatrix", { values: `${keep} 0 0 0 1 0`, result: name });
    });
    node(filter, "feBlend", { in: "r", in2: "g", mode: "screen", result: "rg" });
    node(filter, "feBlend", { in: "rg", in2: "b", mode: "screen" });
    lenses.set(id, filter);
    return id;
  }

  const timers = new WeakMap();
  const sizes = new ResizeObserver(entries => entries.forEach(({ target: el }) => {
    clearTimeout(timers.get(el));
    // ننتظر المقاس يثبت (مهم لعدسة التصنيف وهي بتتحرك)
    timers.set(el, setTimeout(() => {
      const w = el.offsetWidth, h = el.offsetHeight;
      if (!w || !h) return;
      const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
      el.style.setProperty("--lens", `url(#${lensFor(w, h, radius)})`);
    }, el.style.getPropertyValue("--lens") ? 120 : 0));
  }));

  const seen = new WeakSet();
  const scan = () => document.querySelectorAll(TARGETS).forEach(el => {
    if (seen.has(el)) return;
    seen.add(el);
    sizes.observe(el);
  });
  // المشاريع ووسوم التفاصيل بتترسم بعد التحميل
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  scan();
})();
