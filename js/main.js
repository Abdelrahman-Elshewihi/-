/* =====================================================
   DATA
   كل محتوى المشاريع موجود في data/projects.json — مش هنا.
   عشان تضيف مشروع جديد، افتح data/projects.json بس ومتلمسش الملف ده.

   شكل كل مشروع في projects.json:
   {
     "id": "معرّف فريد بالإنجليزي",
     "featured": true/false          -> true = كارت كبير في الأول
     "image": "images/xxx.jpg"       -> اختياري لو فيه "video"
     "video": "كود يوتيوب فقط"        -> اختياري، لو موجود بيشغل فيديو بدل الصورة
     "videoVertical": true/false     -> true لو الفيديو Shorts (عمودي)
     "link": "https://example.com"   -> اختياري، رابط المشروع الحي (بيظهر زرار زيارة الموقع)
     "audio": "audio/xxx.mp3"        -> اختياري، لمشاريع التعليق الصوتي — بيظهر مشغّل صوت
                                         تحت صورة الغلاف (يقدر يتحط مع "image" في نفس الوقت)
     "tags": ["logo","card","website","video","app","voice"]  -> يحدد تحت أي فلتر يظهر
     "category": {"ar":"..","en":".."},
     "title":    {"ar":"..","en":".."},
     "desc":     {"ar":"..","en":".."},
     "problem":  {"ar":"..","en":".."},
     "did":      {"ar":"..","en":".."},
     "tech": ["اسم أداة 1","اسم أداة 2"],
     "price": {"value":"100","currency":"USD"}
   }
===================================================== */
let PROJECTS = [];
let CURRENT_FILTER = "all"; // "all" أو أي كلمة من الـ tags (logo/card/website/video/app/voice)

/* =====================================================
   i18n
===================================================== */
const I18N = {
  ar:{
    skip:"تخطي إلى المحتوى",
    navAbout:"نبذة", navSkills:"المهارات", navProjects:"الأعمال", navContact:"تواصل", navCta:"لنبدأ",
    heroTitle1:"طالب في كلية الهندسة،", heroTitle2:"مصمم جرافيك وبيحب البرمجة.",
    heroSub:"ببني تجارب رقمية تجمع بين التفكير الهندسي، التصميم، والبرمجة — من الفكرة لحد تنفيذ يخدم هدفك.",
    heroCta1:"شوف الأعمال", heroCta2:"تواصل واتساب",
    availTag:"متاح لمشاريع جديدة", scroll:"اسكرول",
    aboutEyebrow:"مين أنا", aboutTitle:"البشمهندس عـبـدالرحـمـٰن وليد",
    aboutDesc:"ببدأ كل مشروع بفهم الهدف والتحدّي الحقيقي، وبعدها بختار أبسط حل يحقق نتيجة واضحة. عندي خبرة تتجاوز 5 سنوات في تحرير الفيديو، وبشتغل على تطوير مهاراتي في بناء المواقع وتجربة المستخدم؛ وده بيساعدني أجمع بين الذوق البصري والتفكير المنظّم عشان أقدّم شغل عملي، مش مجرد شكل حلو.",
    b1t:"هندسة البرمجيات", b1d:"بحب البرمجة وبشتغل على تحويل الأفكار لحلول رقمية واضحة وشغالة.",
    b1quote:"\"الكود الجميل هو اللي بيشتغل صح، مش بس اللي شكله حلو.\"",
    b2t:"تصميم جرافيك", b2d:"لوجوهات، كروت شخصية، وهويات بصرية كاملة — وكمان مونتاج فيديو، موشن جرافيك، وتعليق صوتي باللغة العربية.",
    b3t:"حل المشكلات", b3d:"بافكر في المشكلة الأساسية قبل الحل — عشان النتيجة تكون مفيدة فعلاً.",
    b4t:"بشتغل دلوقتي على", b4d:"تطوير مهاراتي في البرمجة والتصميم، وبناء تجارب رقمية مختلفة.",
    skillsEyebrow:"المهارات والخبرات", skillsTitle:"مهارات بتتوسع باستمرار", skillsDesc:"من الهوية البصرية والتصميم، لحد تطوير المواقع والبرمجة.",
    sg1:"التصميم والهوية البصرية", sg2:"تطوير الويب", sg4:"الأدوات والتقنيات",
    projEyebrow:"الأعمال", projTitle:"أعمال أنجزت بعناية", projDesc:"اضغط على أي مشروع لعرض التفاصيل كاملة، وعلى الكمبيوتر هتلاقي تفاعلات إضافية.",
    filterAll:"الكل", filterLogo:"لوجوهات", filterCard:"كروت شخصية", filterWebsite:"مواقع", filterVideo:"مونتاج", filterApp:"تطبيقات", filterVoice:"فويس أوفر",
    viewLabel:"عرض", openLabel:"فتح",
    contactEyebrow:"لنبدأ مشروعك", whatsappBtn:"واتساب", linkedinBtn:"LinkedIn",
    footNote:"صُمم وبُني يدويًا — 2026. أول مشروع في الـPortfolio هو الـPortfolio نفسه.",
    modalProblem:"التحدي", modalDid:"الحل والتنفيذ", watchOnYoutube:"شاهد الفيديو على يوتيوب ↗", visitSite:"زيارة الموقع ↗", appUnavailable:"التحميل غير متاح حالياً — اطلب التطبيق على واتساب ↗"
  },
  en:{
    skip:"Skip to content",
    navAbout:"About", navSkills:"Skills", navProjects:"Work", navContact:"Contact", navCta:"Let's talk",
    heroTitle1:"Engineering student,", heroTitle2:"Graphic designer who loves programming.",
    heroSub:"I build digital experiences that bring engineering thinking, design, and development together — from the first idea to a purposeful result.",
    heroCta1:"View Work", heroCta2:"Message on WhatsApp",
    availTag:"Available for new projects", scroll:"Scroll",
    aboutEyebrow:"About", aboutTitle:"Eng. Abdelrahman Walid",
    aboutDesc:"I start every project by understanding its real goal and challenge, then choose a clear solution built around that purpose. With 5+ years of video-editing experience and a growing focus on web development and user experience, I bring visual craft and structured thinking together to create work that is useful — not just attractive.",
    b1t:"Software Engineering", b1d:"I like understanding what I build and turning ideas into clear, working solutions.",
    b1quote:"\"Beautiful code is code that works right, not just code that looks nice.\"",
    b2t:"Creative Work", b2d:"Logo design, business cards, and full brand identities — plus video editing, motion graphics, and Arabic voice over.",
    b3t:"Problem Solving", b3d:"I think about the root problem before the solution — so the result is actually useful.",
    b4t:"Currently working on", b4d:"Improving my programming and design skills, and building digital experiences.",
    skillsEyebrow:"Skills & Expertise", skillsTitle:"Skills that keep expanding", skillsDesc:"From visual identity and design, to web development and programming.",
    sg1:"Visual Design", sg2:"Web Development", sg4:"Tools & Technologies",
    projEyebrow:"Work", projTitle:"Projects crafted with care", projDesc:"Click any project for the full details, with extra interactions on desktop.",
    filterAll:"All", filterLogo:"Logos", filterCard:"Business Cards", filterWebsite:"Websites", filterVideo:"Video Editing", filterApp:"Apps", filterVoice:"Voice Over",
    viewLabel:"VIEW", openLabel:"OPEN",
    contactEyebrow:"Start your project", whatsappBtn:"WhatsApp", linkedinBtn:"LinkedIn",
    footNote:"Designed & built by hand — 2026. This portfolio is itself project #1.",
    modalProblem:"The challenge", modalDid:"Solution & Execution", watchOnYoutube:"Watch on YouTube ↗", visitSite:"Visit the website ↗", appUnavailable:"Download is unavailable right now — request the app on WhatsApp ↗"
  }
};
let LANG = "ar";

function t(key){ return I18N[LANG][key] || key; }
function applyI18n(){
  document.querySelectorAll("[data-i18n]").forEach(el=>{
    const k = el.getAttribute("data-i18n");
    if(I18N[LANG][k]!==undefined) el.textContent = I18N[LANG][k];
  });
  document.querySelectorAll("[data-i18n-ph]").forEach(el=>{
    const k = el.getAttribute("data-i18n-ph");
    if(I18N[LANG][k]!==undefined) el.setAttribute("placeholder", I18N[LANG][k]);
  });
  document.documentElement.lang = LANG;
  document.documentElement.dir = LANG==="ar" ? "rtl" : "ltr";
  document.getElementById("langToggle").textContent = LANG==="ar" ? "EN" : "AR";
}

/* =====================================================
   PROJECTS RENDER
===================================================== */
function renderProjects(){
  const grid = document.getElementById("projectsGrid");
  if(!grid) return;

  grid.innerHTML = "";

  const filtered = CURRENT_FILTER === "all" ? PROJECTS : PROJECTS.filter(p => (p.tags || []).includes(CURRENT_FILTER));
  filtered.forEach(project => {
    const card = document.createElement("article");
    card.className = `proj-card${project.featured ? " featured" : ""}`;
    card.setAttribute("data-cursor-label", t("viewLabel"));
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", getLocalized(project.title));

    const glare = document.createElement("div");
    glare.className = "glare";

    const media = document.createElement("div");
    media.className = "proj-media";

    const image = document.createElement("img");
    // لو مفيش "image" متحطة للمشروع وعنده فيديو، هناخد صورة الغلاف تلقائي من يوتيوب — مش لازم ترفع صورة بنفسك لكل فيديو
    image.src = project.image || (project.video ? `https://img.youtube.com/vi/${project.video}/hqdefault.jpg` : "");
    image.alt = getLocalized(project.title);
    image.loading = "lazy";
    image.decoding = "async";

    media.appendChild(image);

    // أيقونة تشغيل فوق غلاف أي مشروع فيه فيديو أو تسجيل صوتي (تدل على إن فيه ميديا تتشغل)
    if(project.video || project.audio){
      const playIcon = document.createElement("div");
      playIcon.className = "proj-play";
      playIcon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="11" fill="rgba(5,7,12,.55)" stroke="rgba(255,255,255,.5)"/><path d="M10 8.5v7l6-3.5-6-3.5Z" fill="#fff"/></svg>`;
      media.appendChild(playIcon);
    }

    const body = document.createElement("div");
    body.className = "proj-body";

    const category = document.createElement("div");
    category.className = "proj-cat";
    category.textContent = getLocalized(project.category);

    const title = document.createElement("h3");
    title.className = "proj-title";
    title.textContent = getLocalized(project.title);

    const description = document.createElement("p");
    description.className = "proj-desc";
    description.textContent = getLocalized(project.desc);

    const open = document.createElement("span");
    open.className = "proj-open";
    open.innerHTML = `${t("openLabel")} <span aria-hidden="true">↗</span>`;

    body.append(category, title, description, open);
    card.append(glare, media, body);

    card.addEventListener("click", () => openModal(project));
    card.addEventListener("keydown", event => {
      if(event.key === "Enter" || event.key === " "){
        event.preventDefault();
        openModal(project);
      }
    });
    grid.appendChild(card);
  });

  if(!isTouchDevice) setupTilt();
}

function getLocalized(value){
  if(!value) return "";
  return value[LANG] ?? value.ar ?? value.en ?? "";
}

/* 3D tilt + glare for project cards (desktop only) */
const isTouchDevice = window.matchMedia("(hover:none), (pointer:coarse)").matches;
function setupTilt(){
  document.querySelectorAll(".proj-card").forEach(card=>{
    card.addEventListener("mousemove", e=>{
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rotX = (0.5 - py) * 7;
      const rotY = (px - 0.5) * 9;
      card.style.transform = `translateY(-6px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      card.style.setProperty("--gx", (px*100)+"%");
      card.style.setProperty("--gy", (py*100)+"%");
    });
    card.addEventListener("mouseleave", ()=>{ card.style.transform = ""; });
  });
}

function openModal(p){
  // بيحدد إيه اللي يتعرض في أعلى نافذة التفاصيل: فيديو يوتيوب لو موجود، أو صورة الغلاف لو مفيش
  const modalImg = document.getElementById("modalImg");
  const modalMedia = document.querySelector(".modal-media");
  const videoWrap = document.getElementById("modalVideoWrap");
  const videoFrame = document.getElementById("modalVideoFrame");
  const videoBackdrop = document.getElementById("modalVideoBackdrop");
  if(p.video){
    // p.video = كود الفيديو بس (من https://youtu.be/CODE أو /shorts/CODE) — مش اللينك كامل
    videoFrame.src = `https://www.youtube.com/embed/${p.video}?rel=0`;
    videoWrap.classList.add("active");
    // بنلغي نسبة العرض الثابتة بتاعة modal-media يدوياً (احتياط لأي متصفح مايدعمش :has في CSS)
    modalMedia.style.aspectRatio = "auto";
    // p.videoVertical = true لو الفيديو Shorts (عمودي) → الصندوق الداخلي يبقى طولي 9:16
    // أو عريض 16:9 لو مش عمودي — وفي الحالتين الفيديو بيظهر كامل من غير أي قص
    videoWrap.classList.toggle("vertical", !!p.videoVertical);
    videoWrap.classList.toggle("horizontal", !p.videoVertical);
    // الفراغ حوالين الفيديو بيتملى بنسخة مموّهة من صورة غلاف نفس الفيديو (تأثير زي Apple Music)
    videoBackdrop.style.backgroundImage = `url(https://img.youtube.com/vi/${p.video}/hqdefault.jpg)`;
    modalImg.classList.add("hidden");
    // رابط احتياطي: لو الفيديو مش راضي يشتغل جوه الموقع (مثلاً "Allow embedding" مقفول من يوتيوب)
    const fallback = document.getElementById("modalVideoFallback");
    fallback.href = `https://www.youtube.com/watch?v=${p.video}`;
    fallback.classList.add("active");
  }else{
    videoFrame.src = "";
    videoWrap.classList.remove("active", "vertical", "horizontal");
    modalMedia.style.aspectRatio = "";
    document.getElementById("modalVideoFallback").classList.remove("active");
    modalImg.classList.remove("hidden");
    // لو المشروع مفيهوش صورة غلاف مرفوعة، وفيه فيديو، بناخد صورة الغلاف تلقائي من يوتيوب
    modalImg.src = p.image || (p.video ? `https://img.youtube.com/vi/${p.video}/hqdefault.jpg` : "");
    modalImg.alt = getLocalized(p.title);
  }

  // مشغّل الصوت: مستقل تمامًا عن منطق الصورة/الفيديو فوق — المشروع ممكن يكون عنده
  // صورة غلاف عادية + تسجيل صوتي تحتها، فمفيش أي تعارض بين الاتنين
  const audioWrap = document.getElementById("modalAudioWrap");
  const audioEl = document.getElementById("modalAudio");
  if(p.audio){
    // p.audio = مسار ملف الصوت (مثلاً "audio/voice-project1.mp3")
    audioEl.src = p.audio;
    audioWrap.classList.add("active");
  }else{
    audioEl.pause();
    audioEl.src = "";
    audioWrap.classList.remove("active");
  }
  // p.link = رابط المشروع الحي (اختياري) — لو موجود بيظهر زرار "زيارة الموقع" في نافذة التفاصيل
  const visit = document.getElementById("modalVisit");
  if(p.link){
    visit.href = p.link; visit.classList.add("active");
    // linkLabel (اختياري): نص مخصص للزرار، زي "تحميل التطبيق"؛ و linkDownload:true بيخلي الرابط تحميل مباشر (APK مثلاً)
    if(p.linkLabel){ visit.removeAttribute("data-i18n"); visit.textContent = getLocalized(p.linkLabel); }
    else{ visit.setAttribute("data-i18n","visitSite"); visit.textContent = t("visitSite"); }
    if(p.linkDownload){ visit.setAttribute("download",""); visit.removeAttribute("target"); }
    else{ visit.removeAttribute("download"); visit.setAttribute("target","_blank"); }
    // لو ملف التحميل مش موجود على السيرفر (نشر ناقص مثلاً) بنحوّل الزرار لواتساب بدل ما الزائر يشوف "فشل التحميل"
    if(p.linkDownload && new URL(p.link, location.href).origin === location.origin){
      fetch(p.link, { method:"HEAD", cache:"no-store" }).then(r => { if(!r.ok) throw 0; }).catch(() => {
        if(visit.getAttribute("href") !== p.link) return;
        visit.removeAttribute("download"); visit.setAttribute("target","_blank"); visit.removeAttribute("data-i18n");
        visit.href = "https://wa.me/201025857442?text=" + encodeURIComponent(getLocalized(p.title));
        visit.textContent = t("appUnavailable");
      });
    }
  }
  else{ visit.removeAttribute("href"); visit.classList.remove("active"); }
  document.getElementById("modalCat").textContent = getLocalized(p.category);
  document.getElementById("modalTitle").textContent = getLocalized(p.title);
  document.getElementById("modalDesc").textContent = getLocalized(p.desc);
  const tech = document.getElementById("modalTech");
  tech.innerHTML = "";
  (p.tech || []).forEach(item => {
    const tag = document.createElement("span");
    tag.textContent = item;
    tech.appendChild(tag);
  });
  document.getElementById("modalProblemLabel").textContent = t("modalProblem");
  document.getElementById("modalProblem").textContent = getLocalized(p.problem);
  // مشروع من غير "مشكلة" (زي الفيديوهات الإبداعية): بنخفي البلوك كله بدل ما يظهر عنوان فاضي
  document.getElementById("modalProblem").parentElement.style.display = p.problem ? "" : "none";
  document.getElementById("modalDidLabel").textContent = t("modalDid");
  document.getElementById("modalDid").textContent = getLocalized(p.did);
  const overlay = document.getElementById("modalOverlay");
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden","false");
  document.body.style.overflow = "hidden";
}
function closeModal(){
  const overlay = document.getElementById("modalOverlay");
  document.getElementById("modalVideoFrame").src = "";
  document.getElementById("modalVideoBackdrop").style.backgroundImage = "";
  // بنوقف تشغيل الصوت لو كان شغال لما المستخدم يقفل النافذة
  const audioEl = document.getElementById("modalAudio");
  audioEl.pause();
  audioEl.src = "";
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden","true");
  document.body.style.overflow = "";
}
document.getElementById("modalClose").addEventListener("click", closeModal);
document.getElementById("modalOverlay").addEventListener("click", e=>{ if(e.target.id==="modalOverlay") closeModal(); });
document.addEventListener("keydown", e=>{ if(e.key==="Escape") closeModal(); });

/* =====================================================
   THEME
===================================================== */
function setTheme(mode){
  document.documentElement.setAttribute("data-theme", mode);
  try { localStorage.setItem("theme", mode); } catch(e) { /* Storage may be unavailable; visual theme still works. */ }
}
document.getElementById("themeToggle").addEventListener("click", ()=>{
  const cur = document.documentElement.getAttribute("data-theme");
  setTheme(cur==="dark" ? "light" : "dark");
});
(function initTheme(){
  let saved = null;
  try { saved = localStorage.getItem("theme"); } catch(e) {}
  const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
  setTheme(saved || (prefersLight ? "light" : "dark"));
})();

/* =====================================================
   LANGUAGE
===================================================== */
document.getElementById("langToggle").addEventListener("click", ()=>{
  LANG = LANG==="ar" ? "en" : "ar";
  try { localStorage.setItem("lang", LANG); } catch(e) {}
  applyI18n();
  renderProjects();
});
(function initLang(){
  try { LANG = localStorage.getItem("lang") || "ar"; } catch(e) { LANG = "ar"; }
})();

/* =====================================================
   SOUND (off by default, tiny hover/click blips via WebAudio — no external files)
===================================================== */
let soundOn = false;
let audioCtx;
function beep(freq, dur){
  if(!soundOn) return;
  try{
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
    o.type = "sine"; o.frequency.value = freq;
    g.gain.value = 0.035;
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.stop(audioCtx.currentTime + dur);
  }catch(e){}
}
document.getElementById("soundToggle").addEventListener("click", function(){
  soundOn = !soundOn;
  this.style.color = soundOn ? "var(--accent-2)" : "";
  if(soundOn) beep(880,.08);
});
document.querySelectorAll("a, button, .proj-card, .chip, .bento-card").forEach(el=>{
  el.addEventListener("mouseenter", ()=>beep(520,.05));
});

/* =====================================================
   CUSTOM CURSOR + MAGNETIC
   Desktop: hide the native pointer and keep only the interactive ring.
===================================================== */
const isTouch = window.matchMedia("(hover:none), (pointer:coarse)").matches;
const cursorToggle = document.getElementById("cursorToggle");
const ring = document.querySelector(".cursor-ring");
const CURSOR_KEY = "portfolio-cursor";
function applyCursorMode(mode){
  const custom = mode === "custom" && !isTouch;
  document.body.classList.toggle("no-cursor", !custom);
  document.body.classList.toggle("classic-cursor", !custom);
  if(cursorToggle){
    cursorToggle.setAttribute("aria-pressed", String(custom));
    cursorToggle.title = custom ? "تعطيل المؤشر الدائري" : "تفعيل المؤشر الدائري";
    cursorToggle.setAttribute("aria-label", custom ? "تعطيل المؤشر الدائري واستخدام المؤشر التقليدي" : "تفعيل المؤشر الدائري");
    cursorToggle.innerHTML = custom ? '<span aria-hidden="true">◎</span>' : '<span aria-hidden="true">↖</span>';
  }
  try{ localStorage.setItem(CURSOR_KEY, custom ? "custom" : "classic"); }catch(e){}
}
let savedCursor = "custom";
try{ savedCursor = localStorage.getItem(CURSOR_KEY) || "custom"; }catch(e){}
applyCursorMode(savedCursor);
if(cursorToggle){
  cursorToggle.addEventListener("click", ()=>{
    const active = !document.body.classList.contains("no-cursor");
    applyCursorMode(active ? "classic" : "custom");
  });
}
if(isTouch){
  document.body.classList.add("no-cursor");
}else if(ring && !document.body.classList.contains("no-cursor")){
  let mx = innerWidth / 2;
  let my = innerHeight / 2;
  let rx = mx;
  let ry = my;

  window.addEventListener("mousemove", e=>{
    mx = e.clientX;
    my = e.clientY;
  });

  function cursorLoop(){
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(cursorLoop);
  }
  cursorLoop();

  function setupMagneticElements(){
    document.querySelectorAll(".btn-primary, .btn-ghost, .contact-btn, .nav-cta, .nav-btn, .magnetic").forEach(el=>{
      el.addEventListener("mousemove", e=>{
        const r = el.getBoundingClientRect();
        const relX = e.clientX - r.left - r.width / 2;
        const relY = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${relX * 0.25}px,${relY * 0.35}px)`;
      });
      el.addEventListener("mouseleave", ()=>{ el.style.transform = ""; });
      el.addEventListener("mouseenter", ()=>ring.classList.add("grow"));
      el.addEventListener("mouseleave", ()=>ring.classList.remove("grow"));
    });

    // Restore the avatar's interactive parallax tilt.
    const avatarWrap = document.querySelector(".hero-avatar-wrap");
    if(avatarWrap){
      avatarWrap.style.perspective = "800px";
      const avatarRing = avatarWrap.querySelector(".avatar-ring");
      avatarWrap.addEventListener("mousemove", e=>{
        const r = avatarWrap.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        avatarRing.style.transform = `rotateX(${py * -10}deg) rotateY(${px * 12}deg)`;
      });
      avatarWrap.addEventListener("mouseleave", ()=>{ avatarRing.style.transform = ""; });
    }
  }
  setupMagneticElements();

  function setupProjectCursor(){
    document.querySelectorAll(".proj-card").forEach(card=>{
      card.addEventListener("mouseenter", ()=>{
        ring.classList.add("label");
        ring.querySelector("span").textContent = t("viewLabel");
      });
      card.addEventListener("mouseleave", ()=>ring.classList.remove("label"));
    });
  }

  const originalRenderProjects = renderProjects;
  renderProjects = function(){
    originalRenderProjects();
    setupProjectCursor();
  };

  document.querySelectorAll(".bento-card").forEach(card=>{
    card.addEventListener("mousemove", e=>{
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });
}

/* =====================================================
   LENIS + GSAP SCROLL
===================================================== */
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if(window.gsap && window.ScrollTrigger){ gsap.registerPlugin(ScrollTrigger); }

let lenis;
if(!prefersReduced && window.Lenis){
  lenis = new Lenis({
    duration: 0.9,
    easing: t => 1 - Math.pow(1 - t, 3),
    smoothWheel: true,
    syncTouch: false
  });

  // Expose the single shared instance to the section navigator.
  // The navigator must never create a second scroll engine.
  window.portfolioLenis = lenis;

  if(window.gsap && window.gsap.ticker){
    if(window.ScrollTrigger) lenis.on("scroll", ScrollTrigger.update);

    // One animation clock only: GSAP ticker drives Lenis.
    const updateLenis = time => lenis.raf(time * 1000);
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    window.addEventListener("pagehide", () => {
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
      if(window.portfolioLenis === lenis) delete window.portfolioLenis;
    }, { once: true });
  } else {
    let lenisRaf = 0;
    const updateLenis = time => {
      if(!lenis) return;
      lenis.raf(time);
      lenisRaf = requestAnimationFrame(updateLenis);
    };
    lenisRaf = requestAnimationFrame(updateLenis);

    window.addEventListener("pagehide", () => {
      cancelAnimationFrame(lenisRaf);
      lenis.destroy();
      if(window.portfolioLenis === lenis) delete window.portfolioLenis;
    }, { once: true });
  }
} else {
  window.portfolioLenis = null;
}

// Direction-aware floating navigation: hide on deliberate downward scroll,
 // reveal immediately on upward intent, and keep visible near the page top.
(function navScroll(){
  const nav = document.getElementById("navbar");
  if(!nav) return;
  nav.classList.remove("hide");
  let ticking = false;
  let previousY = Math.max(0, window.scrollY || 0);
  let accumulated = 0;
  const threshold = 9;
  const topGuard = 96;
  window.addEventListener("scroll", ()=>{
    if(ticking) return;
    ticking = true;
    requestAnimationFrame(()=>{
      const y = Math.max(0, window.scrollY || 0);
      const delta = y - previousY;
      nav.classList.toggle("scrolled", y > 24);

      // Ignore tiny trackpad jitter; reset accumulation when direction changes.
      if (Math.abs(delta) > 1.5) {
        const direction = Math.sign(delta);
        if (navScroll.lastDirection !== direction) accumulated = 0;
        accumulated += delta;
        navScroll.lastDirection = direction;
        if (y <= topGuard) {
          nav.classList.remove("hide");
          accumulated = 0;
        } else if (accumulated > threshold) {
          nav.classList.add("hide");
          accumulated = 0;
        } else if (accumulated < -threshold) {
          nav.classList.remove("hide");
          accumulated = 0;
        }
      }
      previousY = y;
      ticking = false;
    });
  }, {passive:true});
  nav.classList.toggle("scrolled", previousY > 24);
})();

// animated parallax background orbs
(function bgParallax(){
  const orbs = [
    {el: document.getElementById("orb1"), depth: 0.12, driftX: 18},
    {el: document.getElementById("orb2"), depth: -0.18, driftX: -24},
    {el: document.getElementById("orb3"), depth: 0.08, driftX: 14}
  ];
  if(prefersReduced){ return; } // keep orbs static, no motion

  let mx = 0, my = 0;
  window.addEventListener("mousemove", e=>{
    mx = (e.clientX / innerWidth - 0.5);
    my = (e.clientY / innerHeight - 0.5);
  });

  if(window.gsap && window.ScrollTrigger){
    orbs.forEach(o=>{
      gsap.to(o.el, {
        y: () => document.documentElement.scrollHeight * o.depth,
        ease:"none",
        scrollTrigger:{ trigger: document.body, start:"top top", end:"bottom bottom", scrub:0.6 }
      });
    });
  }

  // Event-driven mouse drift: do not write transforms on every GSAP tick
  // while the pointer is stationary. quickSetter preserves the ScrollTrigger Y transform.
  if(window.gsap && typeof gsap.quickSetter === "function"){
    const setters = orbs
      .filter(o => o.el)
      .map(o => ({ setX: gsap.quickSetter(o.el, "x", "px"), driftX: o.driftX }));
    const pointerController = new AbortController();
    const updateDrift = e => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      const nx = e.clientX / Math.max(1, innerWidth) - 0.5;
      setters.forEach(item => item.setX(nx * item.driftX));
    };
    window.addEventListener("pointermove", updateDrift, {
      passive: true,
      signal: pointerController.signal
    });
    window.addEventListener("pointerleave", () => {
      setters.forEach(item => item.setX(0));
    }, { passive: true, signal: pointerController.signal });
    window.addEventListener("pagehide", () => pointerController.abort(), { once: true });
  }
})();

// Motion is progressive enhancement: the page content is visible by default.
// Animate only when the required libraries exist and the visitor allows motion.
if (window.gsap && !prefersReduced) {
  gsap.fromTo(".hero-title .line span", { yPercent:110 }, {
    yPercent:0, duration:1, ease:"power4.out", stagger:.1, delay:.35
  });
  if (document.querySelector(".hero-sub, .hero-cta-row")) {
    gsap.fromTo(".hero-sub, .hero-cta-row", {opacity:0, y:18}, {
      opacity:1, y:0, duration:.9, ease:"power3.out", stagger:.12, delay:.6
    });
  }
  gsap.fromTo(".hero-avatar-wrap", {opacity:0, scale:.9}, {
    opacity:1, scale:1, duration:1, ease:"power3.out", delay:.4
  });

  const revealItems = document.querySelectorAll(".reveal");
  if (window.ScrollTrigger) {
    revealItems.forEach(el => {
      gsap.fromTo(el, {opacity:0, y:28}, {
        opacity:1, y:0, duration:.72, ease:"power3.out",
        clearProps:"transform",
        scrollTrigger:{ trigger:el, start:"top 88%", once:true }
      });
    });
  } else {
    gsap.fromTo(revealItems, {opacity:0, y:18}, {
      opacity:1, y:0, duration:.55, ease:"power2.out", stagger:.035,
      clearProps:"all"
    });
  }

  document.querySelectorAll(".blueprint path.draw").forEach(path => {
    if (window.ScrollTrigger) {
      gsap.to(path, {strokeDashoffset:0, duration:1.3, ease:"power2.out",
        scrollTrigger:{trigger:path, start:"top 90%", once:true}});
    } else {
      gsap.to(path, {strokeDashoffset:0, duration:.8, ease:"power2.out"});
    }
  });
} else {
  document.querySelectorAll(".reveal").forEach(el => {
    el.style.opacity = "1";
    el.style.transform = "none";
  });
  document.querySelectorAll(".hero-title .line span").forEach(el => {
    el.style.transform = "none";
  });
}

/* =====================================================
   CONTACT LINKS
===================================================== */

/* init i18n on load */
applyI18n();

function setupFilters(){
  const bar = document.getElementById("filterBar");
  if(!bar) return;
  bar.querySelectorAll(".filter-btn").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      CURRENT_FILTER = btn.getAttribute("data-filter");
      bar.querySelectorAll(".filter-btn").forEach(b=>{
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
      });
      renderProjects();
    });
  });
}
setupFilters();

/* =====================================================
   PROJECT DATA
===================================================== */
fetch("data/projects.json", { cache: "no-cache" })
  .then(response => {
    if(!response.ok) throw new Error("projects.json unavailable");
    return response.json();
  })
  .then(data => {
    PROJECTS = Array.isArray(data) ? data : (Array.isArray(data.items) ? data.items : []);
    renderProjects();
  })
  .catch(error => {
    console.error("Could not load projects:", error);
    const grid = document.getElementById("projectsGrid");
    if (grid) {
      grid.innerHTML = "";
      const state = document.createElement("p");
      state.className = "projects-state projects-state--error";
      state.setAttribute("role", "status");
      state.textContent = LANG === "ar"
        ? "تعذّر تحميل الأعمال حاليًا. حدّث الصفحة وحاول مرة أخرى."
        : "Projects could not be loaded. Please refresh and try again.";
      grid.appendChild(state);
    }
  });
