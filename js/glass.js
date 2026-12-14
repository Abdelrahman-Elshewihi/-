/* Liquid Glass: عدسة حقيقية (انكسار + تشتت لوني) ومؤشر زنبركي للقوائم */
(() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const TARGETS = ".navbar,.filter-bar,.bento-card,.chip,.contact-panel,.modal,.modal-close,.avatar-tag,.chat-fab,.chat-panel";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // فلتر SVG داخل backdrop-filter مدعوم في Chromium بس، والباقي ياخد زجاج CSS
  const canRefract = /Chrome\//.test(navigator.userAgent) &&
    !matchMedia("(prefers-reduced-transparency: reduce)").matches;

  const node = (parent, name, attrs) => {
    const el = document.createElementNS(NS, name);
    for (const key in attrs) el.setAttribute(key, attrs[key]);
    return parent.appendChild(el);
  };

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

  function mountLens(el, index, defs) {
    const id = `lens-${index}`;
    const filter = node(defs, "filter", { id, x: 0, y: 0, filterUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB" });
    const map = node(filter, "feImage", { result: "map", preserveAspectRatio: "none" });
    // كل قناة لون بإزاحة مختلفة = التشتت اللوني على الحواف
    const channels = ["r", "g", "b"].map((color, c) => {
      const shift = node(filter, "feDisplacementMap", { in: "SourceGraphic", in2: "map", xChannelSelector: "R", yChannelSelector: "G" });
      const keep = [0, 1, 2].map(row => [0, 1, 2].map(col => +(row === c && col === c)).join(" ") + " 0 0").join(" ");
      node(filter, "feColorMatrix", { values: `${keep} 0 0 0 1 0`, result: color });
      return shift;
    });
    node(filter, "feBlend", { in: "r", in2: "g", mode: "screen", result: "rg" });
    node(filter, "feBlend", { in: "rg", in2: "b", mode: "screen" });

    new ResizeObserver(() => {
      const w = el.offsetWidth, h = el.offsetHeight;
      if (!w || !h) return;
      const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
      const bevel = Math.min(34, h / 2, w / 2);
      for (const target of [filter, map]) {
        target.setAttribute("width", w);
        target.setAttribute("height", h);
      }
      map.setAttribute("href", lensMap(w, h, radius, bevel));
      channels.forEach((shift, c) => shift.setAttribute("scale", bevel * (1.7 + c * 0.14)));
      el.style.setProperty("--lens", `url(#${id})`);
    }).observe(el);
  }

  function mountIndicator(root, selector) {
    if (!root) return;
    const pill = document.createElement("i");
    pill.className = "gl-ind";
    pill.setAttribute("aria-hidden", "true");
    root.prepend(pill);

    const now = [0, 0, 0, 0], goal = [0, 0, 0, 0], speed = [0, 0, 0, 0];
    let frame = 0, last = 0;
    const paint = () => {
      pill.style.transform = `translate(${now[0]}px,${now[1]}px)`;
      pill.style.width = `${Math.max(0, now[2])}px`;
      pill.style.height = `${Math.max(0, now[3])}px`;
    };
    const tick = time => {
      const dt = Math.min((time - (last || time)) / 1000, 0.032);
      last = time;
      let moving = false;
      for (let i = 0; i < 4; i++) {
        speed[i] += (260 * (goal[i] - now[i]) - 26 * speed[i]) * dt;
        now[i] += speed[i] * dt;
        moving ||= Math.abs(goal[i] - now[i]) > 0.2 || Math.abs(speed[i]) > 1;
      }
      paint();
      frame = moving ? requestAnimationFrame(tick) : (last = 0);
    };
    const moveTo = item => {
      pill.classList.toggle("on", !!item);
      if (!item) return;
      goal.splice(0, 4, item.offsetLeft, item.offsetTop, item.offsetWidth, item.offsetHeight);
      if (calm || !now[2]) { now.splice(0, 4, ...goal); paint(); }
      else if (!frame) frame = requestAnimationFrame(tick);
    };
    const rest = () => moveTo(root.querySelector(`${selector}.active`));
    const follow = e => { const item = e.target.closest(selector); if (item) moveTo(item); };

    root.addEventListener("pointerover", follow);
    root.addEventListener("focusin", follow);
    root.addEventListener("pointerleave", rest);
    root.addEventListener("click", () => requestAnimationFrame(rest));
    new ResizeObserver(rest).observe(root);
  }

  const surfaces = document.querySelectorAll(TARGETS);
  surfaces.forEach(el => {
    el.classList.add("glass");
    el.addEventListener("pointermove", e => {
      const box = el.getBoundingClientRect();
      el.style.setProperty("--px", `${e.clientX - box.left}px`);
      el.style.setProperty("--py", `${e.clientY - box.top}px`);
    }, { passive: true });
  });

  if (canRefract) {
    const svg = node(document.body, "svg", { width: 0, height: 0, "aria-hidden": "true", style: "position:absolute" });
    surfaces.forEach((el, i) => mountLens(el, i, svg));
  }

  mountIndicator(document.querySelector(".nav-links"), "a");
  mountIndicator(document.getElementById("filterBar"), ".filter-btn");
})();
