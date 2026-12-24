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
/* تخزين آمن: بعض المتصفحات (وضع الخصوصية، متصفحات التطبيقات) بترمي خطأ عند localStorage وده كان بيوقّف الموقع كله */
const store = {
  get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } },
  set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
};
/* احترام تفضيل تقليل الحركة: بنحسبه بدري لأن جزء الـ cursor بيشتغل قبل تعريف الـ Lenis */
const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let PROJECTS = [];
let CURRENT_FILTER = "all"; // "all" أو أي كلمة من الـ tags (logo/card/website/video/app/voice)

/* =====================================================
   i18n
===================================================== */
const I18N = {
  ar:{
    skip:"تخطي إلى المحتوى",
    navAbout:"نبذة", navSkills:"المهارات", navProjects:"الأعمال", navContact:"تواصل", navCta:"لنبدأ", ctaWork:"شوف أعمالي", ctaTalk:"تواصل",
    heroTitle1:"طالب في كلية الهندسة،", heroTitle2:"مصمم جرافيك وبيحب البرمجة.",
    heroEyebrow:"عبدالرحمن بورتفوليو / 2026", availTag:"متاح لمشاريع جديدة",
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
    modalProblem:"التحدي", modalDid:"الحل والتنفيذ", watchOnYoutube:"شاهد الفيديو على يوتيوب ↗", visitSite:"زيارة الموقع ↗", orderLabel:"اطلب شغل زي ده ↗", prevLabel:"العمل السابق", nextLabel:"العمل التالي", indexLabel:"اختصارات الأعمال", noProjects:"تعذّر تحميل الأعمال دلوقتي. جرّب تحدّث الصفحة.", appUnavailable:"التحميل غير متاح حالياً — اطلب التطبيق على واتساب ↗"
  },
  en:{
    skip:"Skip to content",
    navAbout:"About", navSkills:"Skills", navProjects:"Work", navContact:"Contact", navCta:"Let's talk", ctaWork:"See my work", ctaTalk:"Contact",
    heroTitle1:"Engineering student,", heroTitle2:"Graphic designer who loves programming.",
    heroEyebrow:"Abdelrahman Portfolio / 2026", availTag:"Available for new projects",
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
    modalProblem:"The challenge", modalDid:"Solution & Execution", watchOnYoutube:"Watch on YouTube ↗", visitSite:"Visit the website ↗", orderLabel:"Order something like this ↗", prevLabel:"Previous project", nextLabel:"Next project", indexLabel:"Work shortcuts", noProjects:"Could not load the work right now. Try refreshing the page.", appUnavailable:"Download is unavailable right now — request the app on WhatsApp ↗"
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
let MODAL_LIST = [];
function renderProjects(){
  const grid = document.getElementById("projectsGrid");
  if(!grid) return;

  grid.innerHTML = "";

  const filtered = CURRENT_FILTER === "all" ? PROJECTS : PROJECTS.filter(p => (p.tags || []).includes(CURRENT_FILTER));
  MODAL_LIST = filtered;
  filtered.forEach((project, i) => {
    const card = document.createElement("article");
    card.className = `proj-card${project.featured ? " featured" : ""}`;
    card.setAttribute("data-cursor-label", t("viewLabel"));
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", getLocalized(project.title));
    card.style.viewTransitionName = "proj-" + PROJECTS.indexOf(project);

    const media = document.createElement("div");
    media.className = "proj-media";

    const image = document.createElement("img");
    // لو مفيش "image" متحطة للمشروع وعنده فيديو، هناخد صورة الغلاف تلقائي من يوتيوب — مش لازم ترفع صورة بنفسك لكل فيديو
    image.src = project.image || (project.video ? `https://img.youtube.com/vi/${project.video}/hqdefault.jpg` : "");
    image.alt = getLocalized(project.title);
    image.loading = "lazy";
    // لو صورة الغلاف (خصوصاً صور يوتيوب) ماتحمّلتش: نخفي الأيقونة المكسورة ونسيب خلفية هادية مع زر التشغيل
    image.addEventListener("error", () => media.classList.add("no-img"), { once:true });

    // خلفية مموّهة من نفس الصورة + "fit" للصور المربّعة/الطولية: اللوجو ما بيتقصّش، والإطار بيفضل متملّي
    const back = document.createElement("img");
    back.className = "proj-back"; back.alt = ""; back.setAttribute("aria-hidden","true"); back.loading = "lazy"; back.src = image.src;
    const checkFit = () => { if(image.naturalWidth && image.naturalWidth / image.naturalHeight < 1.4) media.classList.add("fit"); };
    image.addEventListener("load", checkFit, { once:true });
    if(image.complete) checkFit();
    media.append(back, image);

    // أيقونة تشغيل فوق غلاف أي مشروع فيه فيديو أو تسجيل صوتي (تدل على إن فيه ميديا تتشغل)
    if(project.video || project.audio){
      const playIcon = document.createElement("div");
      playIcon.className = "proj-play";
      playIcon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="11" fill="rgba(5,7,12,.55)" stroke="rgba(255,255,255,.5)"/><path d="M10 8.5v7l6-3.5-6-3.5Z" fill="#fff"/></svg>`;
      media.appendChild(playIcon);
    }

    const body = document.createElement("div");
    body.className = "proj-body";

    // صف علوي: رقم الترتيب + التصنيف (بنفس لغة الخطوط الرفيعة بتاعة باقي الموقع)
    const meta = document.createElement("div");
    meta.className = "proj-meta";
    const idx = document.createElement("span");
    idx.className = "proj-idx";
    idx.setAttribute("aria-hidden", "true");
    idx.textContent = String(i + 1).padStart(2, "0");
    const category = document.createElement("span");
    category.className = "proj-cat";
    category.textContent = getLocalized(project.category);
    meta.append(idx, category);

    const title = document.createElement("h3");
    title.className = "proj-title";
    title.textContent = getLocalized(project.title);

    const description = document.createElement("p");
    description.className = "proj-desc";
    description.textContent = getLocalized(project.desc);

    const open = document.createElement("span");
    open.className = "proj-open";
    open.innerHTML = `${t("openLabel")} <span aria-hidden="true">↗</span>`;

    body.append(title, description, open);
    card.append(meta, media, body);

    card.addEventListener("click", () => openModal(project));
    card.addEventListener("keydown", event => {
      if(event.key === "Enter" || event.key === " "){
        event.preventDefault();
        openModal(project);
      }
    });
    grid.appendChild(card);
  });

}

function getLocalized(value){
  if(!value) return "";
  return value[LANG] ?? value.ar ?? value.en ?? "";
}

const isTouchDevice = window.matchMedia("(hover:none), (pointer:coarse)").matches;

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
  // زر الطلب: رسالة إنجليزية جاهزة على واتساب باسم العمل
  const order = document.getElementById("modalOrder");
  const enTitle = (p.title && (p.title.en || p.title.ar)) || "";
  order.href = "https://wa.me/201025857442?text=" + encodeURIComponent(`Hello Eng. Abdelrahman, I'm inquiring about your work: "${enTitle}".`);
  order.textContent = t("orderLabel");
  if(!overlay.classList.contains("open")) lastFocus = document.activeElement;
  // عدّاد + تنقّل بين الأعمال (بنفس ترتيب الفلتر الحالي)
  const mi = MODAL_LIST.indexOf(p);
  modalIndex = mi;
  document.getElementById("modalCount").textContent = mi >= 0 ? `${String(mi+1).padStart(2,"0")} / ${String(MODAL_LIST.length).padStart(2,"0")}` : "";
  const nav = document.getElementById("modalNav");
  nav.hidden = !(mi >= 0 && MODAL_LIST.length > 1);
  document.getElementById("modalPrev").setAttribute("aria-label", t("prevLabel"));
  document.getElementById("modalNext").setAttribute("aria-label", t("nextLabel"));
  const mBody = document.querySelector(".modal-body"), mBox = document.querySelector(".modal");
  mBox.scrollTop = 0;
  mBody.classList.remove("swap"); void mBody.offsetWidth; mBody.classList.add("swap");
  overlay.removeAttribute("inert");
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden","false");
  document.body.style.overflow = "hidden";
  if(typeof lenis !== "undefined" && lenis) lenis.stop();
  document.getElementById("modalClose").focus({preventScroll:true});
}
let lastFocus = null;
let modalIndex = -1;
function stepModal(dir){
  if(MODAL_LIST.length < 2 || modalIndex < 0) return;
  openModal(MODAL_LIST[(modalIndex + dir + MODAL_LIST.length) % MODAL_LIST.length]);
}
function closeModal(){
  const overlay = document.getElementById("modalOverlay");
  if(!overlay.classList.contains("open")) return;
  document.getElementById("modalVideoFrame").src = "";
  document.getElementById("modalVideoBackdrop").style.backgroundImage = "";
  // بنوقف تشغيل الصوت لو كان شغال لما المستخدم يقفل النافذة
  const audioEl = document.getElementById("modalAudio");
  audioEl.pause();
  audioEl.src = "";
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden","true");
  overlay.setAttribute("inert","");
  document.body.style.overflow = "";
  if(typeof lenis !== "undefined" && lenis) lenis.start();
  if(lastFocus && lastFocus.focus) lastFocus.focus({preventScroll:true});
}
document.getElementById("modalClose").addEventListener("click", closeModal);
document.getElementById("modalPrev").addEventListener("click", ()=>stepModal(-1));
document.getElementById("modalNext").addEventListener("click", ()=>stepModal(1));
document.getElementById("modalOverlay").addEventListener("click", e=>{ if(e.target.id==="modalOverlay") closeModal(); });
document.addEventListener("keydown", e=>{
  if(e.key==="Escape") closeModal();
  if((e.key==="ArrowLeft" || e.key==="ArrowRight") && document.getElementById("modalOverlay").classList.contains("open")){
    const tag = (document.activeElement && document.activeElement.tagName) || "";
    if(tag==="AUDIO" || tag==="IFRAME" || tag==="INPUT" || tag==="TEXTAREA") return;
    // في RTL السهم الشمال = التالي، وفي LTR السهم اليمين = التالي
    const rtl = document.documentElement.dir === "rtl";
    stepModal((e.key==="ArrowRight") === rtl ? -1 : 1);
    return;
  }
  if(e.key!=="Tab") return;
  const overlay = document.getElementById("modalOverlay");
  if(!overlay.classList.contains("open")) return;
  const f = [...overlay.querySelectorAll("a[href],button,audio[controls],iframe")].filter(el=>el.offsetParent!==null);
  if(!f.length) return;
  const first = f[0], last = f[f.length-1];
  if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
  else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
});

/* =====================================================
   THEME
===================================================== */
function setTheme(mode){
  document.documentElement.setAttribute("data-theme", mode);
  store.set("theme", mode);
  /* لون شريط المتصفح/الآيفون يتغير مع الثيم — إحساس متكامل على الموبايل */
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if(metaTheme) metaTheme.setAttribute("content", mode === "dark" ? "#05070c" : "#f3f5f9");
}
document.getElementById("themeToggle").addEventListener("click", ()=>{
  const cur = document.documentElement.getAttribute("data-theme");
  setTheme(cur==="dark" ? "light" : "dark");
});
(function initTheme(){
  const saved = store.get("theme");
  const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
  setTheme(saved || (prefersLight ? "light" : "dark"));
})();
/* زرار Smooth: هنا بدل onclick المكتوب جوه الـ HTML (ممكن Content-Security-Policy يمنعه) */
document.getElementById("liteSwitch").addEventListener("click", ()=>{ store.set("mode","lite"); });

/* =====================================================
   LANGUAGE
===================================================== */
document.getElementById("langToggle").addEventListener("click", ()=>{
  LANG = LANG==="ar" ? "en" : "ar";
  store.set("lang", LANG);
  applyI18n();
  renderProjects();
});
(function initLang(){
  LANG = store.get("lang") === "en" ? "en" : "ar";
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
/* صوت hover بتفويض واحد على مستوى الصفحة — بيشتغل حتى على العناصر اللي بتترسم ديناميكيًا (كروت المشاريع بعد كل فلترة) */
let lastHoverEl = null;
document.addEventListener("pointerover", e=>{
  const el = e.target.closest("a, button, .proj-card, .chip, .bento-card");
  if(el && el !== lastHoverEl){ lastHoverEl = el; beep(520,.05); }
  if(!el) lastHoverEl = null;
});

/* =====================================================
   CUSTOM CURSOR + MAGNETIC
   Desktop: hide the native pointer and keep only the interactive ring.
===================================================== */
if(isTouchDevice){
  document.body.classList.add("no-cursor");
}else{
  const ring = document.querySelector(".cursor-ring");
  let mx = innerWidth / 2;
  let my = innerHeight / 2;
  let rx = mx;
  let ry = my;

  window.addEventListener("mousemove", e=>{
    mx = e.clientX;
    my = e.clientY;
  });

  /* مع تقليل الحركة: من غير ليرب — الخاتم بيلزق بالماوس على طول */
  const LERP = REDUCED_MOTION ? 1 : 0.18;
  function cursorLoop(){
    rx += (mx - rx) * LERP;
    ry += (my - ry) * LERP;
    ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(cursorLoop);
  }
  cursorLoop();

  function setupMagneticElements(){
    document.querySelectorAll(".btn-primary, .btn-ghost, .contact-btn, .nav-cta, .nav-btn, .magnetic").forEach(el=>{
      if(REDUCED_MOTION) return; // من غير حركة مغناطيسية مع تقليل الحركة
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
    if(avatarWrap && !REDUCED_MOTION){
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
  lenis = new Lenis({ duration:1.05, easing:(t)=>1-Math.pow(1-t,3) });
  /* كان Lenis بيتشغّل مرتين في الفريم (RAF + ticker) — دلوقتي مصدر واحد بس */
  if(window.gsap && window.ScrollTrigger){
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time)=>{ lenis.raf(time*1000); });
    gsap.ticker.lagSmoothing(0);
  }else{
    const raf = (time)=>{ lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
}

// navbar hide on scroll down
(function navScroll(){
  const nav = document.getElementById("navbar");
  let lastY = 0;
  window.addEventListener("scroll", ()=>{
    const y = window.scrollY;
    lastY = y;
    const max = document.documentElement.scrollHeight - innerHeight;
    nav.style.setProperty("--p", max > 0 ? Math.min(1, y / max).toFixed(3) : 0);
  }, {passive:true});
})();

// animated parallax background orbs
(function bgParallax(){
  const orbs = [
    {el: document.getElementById("orb1"), depth: 0.12, driftX: 18},
    {el: document.getElementById("orb2"), depth: -0.18, driftX: -24},
    {el: document.getElementById("orb3"), depth: 0.08, driftX: 14}
  ];
  if(prefersReduced){ return; } // keep orbs static, no motion

  if(isTouchDevice) return;
  window.addEventListener("mousemove", e=>{
    if(!window.gsap) return;
    const mx = (e.clientX / innerWidth - 0.5);
    orbs.forEach(o=> gsap.to(o.el, { x: mx * o.driftX, duration:1.4, ease:"power3.out", overwrite:"auto" }));
  }, {passive:true});

  if(window.gsap && window.ScrollTrigger){
    orbs.forEach(o=>{
      gsap.to(o.el, {
        y: () => document.documentElement.scrollHeight * o.depth,
        ease:"none",
        scrollTrigger:{ trigger: document.body, start:"top top", end:"bottom bottom", scrub:0.6, invalidateOnRefresh:true }
      });
    });
  }

})();

// hero title reveal
if(window.gsap){
  gsap.to(".hero-title .line span", { y:0, duration:1, ease:"power4.out", stagger:.1, delay:.35 });
  if(document.querySelector(".hero-sub, .hero-cta-row")) gsap.fromTo(".hero-sub, .hero-cta-row", {opacity:0, y:18}, {opacity:1, y:0, duration:.9, ease:"power3.out", stagger:.12, delay:.6});
  gsap.fromTo(".hero-avatar-wrap", {opacity:0, scale:.9}, {opacity:1, scale:1, duration:1, ease:"power3.out", delay:.4});

  // reveal on scroll
  document.querySelectorAll(".reveal").forEach(el=>{
    gsap.fromTo(el, {opacity:0, y:28}, {
      opacity:1, y:0, duration:.9, ease:"power3.out",
      scrollTrigger:{ trigger:el, start:"top 88%" }
    });
  });

  // blueprint draw
  document.querySelectorAll(".blueprint path.draw").forEach(path=>{
    gsap.to(path, { strokeDashoffset:0, duration:1.6, ease:"power2.out",
      scrollTrigger:{ trigger:path, start:"top 90%" } });
  });
}

if(!window.gsap){
  document.querySelectorAll(".hero-title .line span").forEach(el=>{ el.style.transform = "none"; });
  document.querySelectorAll(".reveal").forEach(el=>{
    el.style.opacity = "1";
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
      btn.scrollIntoView({ inline:"center", block:"nearest", behavior: prefersReduced ? "auto" : "smooth" });
      // View Transitions API: الكروت بتتحرّك لمكانها الجديد بدل ما تختفي وتظهر (لو المتصفح يدعمها)
      if(document.startViewTransition && !prefersReduced) document.startViewTransition(() => renderProjects());
      else renderProjects();
    });
  });
}
setupFilters();

/* =====================================================
   PROJECT DATA
===================================================== */
/* الأحدث أولاً: حسب date لو موجود، وإلا آخر مشروع اتضاف */
function newestFirst(a){
  return a.map((p,i)=>[p,i]).sort((x,y)=>String(y[0].date||"").localeCompare(String(x[0].date||""))||y[1]-x[1]).map(x=>x[0]);
}

fetch("data/projects.json", { cache: "no-cache" })
  .then(response => {
    if(!response.ok) throw new Error("projects.json unavailable");
    return response.json();
  })
  .then(data => {
    PROJECTS = Array.isArray(data) ? data : (Array.isArray(data.items) ? data.items : []);
    PROJECTS = newestFirst(PROJECTS);
    renderProjects();
    setupCounts();
  })
  .catch(error => {
    console.error("Could not load projects:", error);
    const grid = document.getElementById("projectsGrid");
    if(grid) grid.innerHTML = `<p class="grid-empty">${t("noProjects")}</p>`;
  });

/* عدسة التصنيف: بتاخد مكان ومقاس الزرار المختار */
(function filterLens(){
  const bar = document.getElementById("filterBar");
  if(!bar) return;
  const lens = document.createElement("i");
  lens.className = "gl-ind";
  lens.setAttribute("aria-hidden", "true");
  bar.prepend(lens);
  const place = () => {
    const btn = bar.querySelector(".filter-btn.active");
    lens.style.width = `${btn.offsetWidth}px`;
    lens.style.height = `${btn.offsetHeight}px`;
    lens.style.transform = `translate(${btn.offsetLeft}px,${btn.offsetTop}px)`;
  };
  bar.addEventListener("click", place);
  // بيعيد الحساب مع تغيير اللغة أو الخط أو عرض الشاشة
  const watcher = new ResizeObserver(place);
  bar.querySelectorAll(".filter-btn").forEach(btn => watcher.observe(btn));
  watcher.observe(bar);
})();

/* =====================================================
   COUNTS + HERO INDEX
   عدّاد حقيقي من projects.json: بيظهر على الفلاتر، وبيخفي أي فلتر مالوش أعمال،
   وبيبني شريط اختصارات في آخر الهيرو بيودّي للأعمال مفلترة.
===================================================== */
function setupCounts(){
  const bar = document.getElementById("filterBar");
  const idx = document.getElementById("heroIndex");
  if(!bar) return;
  const items = [];
  bar.querySelectorAll(".filter-btn").forEach(btn=>{
    const f = btn.getAttribute("data-filter");
    if(f === "all") return;
    const n = PROJECTS.filter(p => (p.tags||[]).includes(f)).length;
    btn.hidden = n === 0;
    btn.setAttribute("data-count", n);
    if(n) items.push({ f, n, key: btn.getAttribute("data-i18n") });
  });
  if(!idx) return;
  idx.innerHTML = "";
  idx.setAttribute("aria-label", t("indexLabel"));
  items.forEach(({f,n,key})=>{
    const b = document.createElement("button");
    b.type = "button";
    b.innerHTML = `<b>${n}</b><span data-i18n="${key}">${t(key)}</span>`;
    b.addEventListener("click", ()=>{
      const target = bar.querySelector(`[data-filter="${f}"]`);
      if(target) target.click();
      const sec = document.getElementById("projects");
      if(typeof lenis !== "undefined" && lenis) lenis.scrollTo(sec, {offset:-16});
      else sec.scrollIntoView({behavior: prefersReduced ? "auto" : "smooth"});
    });
    idx.appendChild(b);
  });
  idx.classList.add("ready");
}

/* شبكة الهيرو بتنوّر حوالين المؤشر (ديسكتوب فقط) */
(function heroLit(){
  const hero = document.getElementById("hero");
  const lit = hero && hero.querySelector(".hero-lit");
  if(!lit || isTouchDevice || prefersReduced) return;
  let raf = 0, x = 0, y = 0;
  hero.addEventListener("pointermove", e=>{
    const r = hero.getBoundingClientRect();
    x = e.clientX - r.left; y = e.clientY - r.top;
    if(!raf) raf = requestAnimationFrame(()=>{ raf = 0; lit.style.setProperty("--lx", x+"px"); lit.style.setProperty("--ly", y+"px"); });
  }, {passive:true});
})();

/* لمعة الزجاج السائلة: ضوء ناعم بيتبع المؤشر فوق النافبار وشريط الفلاتر وأزرار التواصل (زي Apple) */
(function glassGlow(){
  if(isTouchDevice || prefersReduced) return;
  const els = [...document.querySelectorAll(".navbar,.filter-bar,.contact-btn")];
  if(!els.length) return;
  let raf = 0, x = 0, y = 0;
  addEventListener("pointermove", e=>{
    x = e.clientX; y = e.clientY;
    if(raf) return;
    raf = requestAnimationFrame(()=>{
      raf = 0;
      els.forEach(el=>{
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", (x - r.left) + "px");
        el.style.setProperty("--my", (y - r.top) + "px");
      });
    });
  }, {passive:true});
})();


/* =====================================================
   DOCK (موبايل): تنقّل سريع بين الأقسام + القسم الحالي متعلّم
===================================================== */
(function dock(){
  const dock = document.getElementById("dock");
  if(!dock) return;
  const links = [...dock.querySelectorAll("a[data-sec]")];
  const secs = links.map(a => document.getElementById(a.dataset.sec)).filter(Boolean);
  const setActive = id => links.forEach(a => a.classList.toggle("active", a.dataset.sec === id));
  if("IntersectionObserver" in window){
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if(e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin:"-45% 0px -50% 0px" });
    secs.forEach(sec => io.observe(sec));
  }
  const onScroll = () => {
    dock.classList.toggle("show", window.scrollY > 260);
    if(window.scrollY < 200) setActive("");
  };
  window.addEventListener("scroll", onScroll, { passive:true });
  onScroll();
})();
