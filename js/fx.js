(() => {
  "use strict";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;

  /* بار التصنيفات يزق الناف بار وياخد مكانه */
  const bar = document.getElementById("filterBar"), nav = document.getElementById("navbar");
  if (bar && nav) {
    const slot = document.createElement("div");
    bar.before(slot);
    const section = slot.closest("section") || slot.parentElement;
    let docked = false;
    const clamp = v => Math.max(0, Math.min(1, v));
    /* الحركة مربوطة بالسكرول نفسه: البار بيزق الناف بار لفوق ويقف مكانه */
    const check = () => {
      const top = slot.getBoundingClientRect().top, end = section.getBoundingClientRect().bottom;
      const on = top <= 18 && end > 0, h = nav.offsetHeight;
      if (on !== docked) {
        docked = on;
        if (on) {
          slot.style.height = bar.offsetHeight + parseFloat(getComputedStyle(bar).marginBottom) + "px";
          document.body.append(bar);
        } else { slot.style.height = ""; slot.after(bar); }
        bar.classList.toggle("docked", on);
      }
      bar.style.translate = on ? `-50% ${Math.min(0, end - 18 - bar.offsetHeight)}px` : "";
      const push = clamp((26 + h - top) / (h + 8)) * clamp((end + h) / h);
      nav.style.translate = push ? `0 ${-push * (h + 22)}px` : "";
      nav.style.pointerEvents = push > .5 ? "none" : "";
    };
    addEventListener("scroll", check, { passive: true });
    addEventListener("resize", check);
    check();
    bar.addEventListener("click", e => {
      if (docked && e.target.closest(".filter-btn"))
        scrollTo({ top: scrollY + slot.getBoundingClientRect().top - 10, behavior: calm ? "auto" : "smooth" });
    });
  }

  /* لوح الزجاج */
  const panel = document.querySelector(".contact-panel");
  if (panel && !calm) {
    const rim = document.createElement("i");
    rim.className = "rim"; rim.setAttribute("aria-hidden", "true");
    panel.append(rim);
    let tx = .5, ty = .4, x = .5, y = .4, over = false, seen = false;
    panel.addEventListener("pointermove", e => {
      const r = panel.getBoundingClientRect();
      over = true; tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height;
    });
    panel.addEventListener("pointerleave", () => over = false);
    new IntersectionObserver(([en]) => seen = en.isIntersecting).observe(panel);
    const loop = t => {
      if (seen) {
        if (!over) { tx = .5 + Math.sin(t / 1800) * .28; ty = .5 + Math.cos(t / 2300) * .22; }
        x += (tx - x) * .08; y += (ty - y) * .08;
        panel.style.setProperty("--px", x * 100 + "%");
        panel.style.setProperty("--py", y * 100 + "%");
        panel.style.transform = `perspective(1100px) rotateX(${(.5 - y) * 9}deg) rotateY(${(x - .5) * 7}deg)`;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* فرقعة ألوان على أزرار التواصل */
  if (!calm) document.querySelectorAll(".contact-btn").forEach(btn => btn.addEventListener("pointerenter", e => {
    for (let i = 0; i < 12; i++) {
      const s = document.createElement("i"), a = i / 12 * Math.PI * 2;
      s.className = "spark";
      s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;background:${["#22e0e0","#3fa9ff","#7dff9b","#fff"][i % 4]}`;
      document.body.append(s);
      s.animate([{ transform: "translate(-50%,-50%)" }, { transform: `translate(${Math.cos(a) * 70}px,${Math.sin(a) * 55}px) scale(0)` }],
        { duration: 650, easing: "cubic-bezier(.1,.8,.3,1)" }).onfinish = () => s.remove();
    }
  }));

  /* نقطة المياه بتتمط مع السرعة */
  const ring = document.querySelector(".cursor-ring");
  if (ring && fine && !calm) {
    let px = 0, py = 0, s = 1, a = 0, mx = 0, my = 0;
    addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; });
    (function drop() {
      const dx = mx - px, dy = my - py, v = Math.hypot(dx, dy);
      px = mx; py = my;
      if (v > 1) a = Math.atan2(dy, dx);
      s += (1 + Math.min(v / 90, .4) - s) * .2;
      ring.style.setProperty("--a", a + "rad");
      ring.style.setProperty("--s", s.toFixed(3));
      requestAnimationFrame(drop);
    })();
  }

  /* زر الإغلاق جنب ركن نافذة المشروع بدل ركن الشاشة */
  const close = document.getElementById("modalClose"), box = document.querySelector("#modalOverlay .modal");
  if (close && box) {
    const place = () => {
      const rtl = document.documentElement.dir === "rtl", size = 46;
      const room = box.offsetLeft >= size + 20;
      const left = rtl ? box.offsetLeft + (room ? -size - 12 : -6)
                       : box.offsetLeft + box.offsetWidth + (room ? 12 : -size + 6);
      close.style.setProperty("left", left + "px", "important");
      close.style.setProperty("top", (room ? box.offsetTop : Math.max(4, box.offsetTop - 22)) + "px", "important");
    };
    new ResizeObserver(place).observe(box);
    new MutationObserver(place).observe(document.getElementById("modalOverlay"), { attributes: true, attributeFilter: ["class"] });
    addEventListener("resize", place);
  }
})();
