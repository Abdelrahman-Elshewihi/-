# Abdelrahman Portfolio — Organized

## إزاي تضيف مشروع جديد (الطريقة السريعة)

افتح `data/projects.json` بس، وضيف عنصر جديد جوه `"items"` بالشكل ده:

```json
{
  "id": "معرف-فريد-بالانجليزي",
  "featured": false,
  "image": "images/xxx.jpg",
  "tags": ["logo"],
  "category": { "ar": "التصنيف بالعربي", "en": "Category" },
  "title": { "ar": "اسم المشروع", "en": "Project name" },
  "desc": { "ar": "وصف قصير.", "en": "Short description." },
  "problem": { "ar": "المشكلة اللي بيحلها.", "en": "The problem it solves." },
  "did": { "ar": "اللي عملته.", "en": "What you did." },
  "tech": ["Photoshop", "Illustrator"],
  "price": { "value": "75", "currency": "USD" }
}
```

**قيم `tags` المتاحة** (تحدد تحت أي فلتر يظهر المشروع في قسم الأعمال):
`logo` | `card` | `website` | `video` | `app` | `voice`

## إضافة مشروع فيديو (مونتاج)

نفس الطريقة، بس بدل `image` (أو معاها)، ضيف:
```json
"video": "كود فيديو اليوتيوب فقط",
"videoVertical": true
```
- خد الكود من رابط اليوتيوب: `youtu.be/CODE` أو `youtube.com/watch?v=CODE` أو `youtube.com/shorts/CODE`
- `videoVertical: true` لو الفيديو Shorts (عمودي) — بيخلي المشغل طولي بدل عريض
- لو مش هتحط `image`، الموقع هياخد صورة غلاف تلقائي من يوتيوب نفسه — مش لازم ترفع صورة بنفسك

## التعديل السريع

| عايز تعدل إيه؟ | افتح الملف ده |
|---|---|
| مشاريع (إضافة/حذف/تعديل/أسعار) | `data/projects.json` |
| النصوص والترجمة (عربي/إنجليزي) | `js/main.js` → داخل `I18N` |
| التصميم والألوان | `css/style.css` |
| حجم الخطوط | أول `css/style.css` تحت `EASY EDITS` |
| التفاعلات (الفلتر، الفيديو، الـmodal) | `js/main.js` |

## شكل العرض

- المشاريع تظهر في عمود واحد طولي بعرض موحّد (زي شكل الموبايل بالظبط، على كل الشاشات)
- فوق الأعمال فيه فلتر تصنيفات (الكل/لوجوهات/كروت/مواقع/مونتاج/تطبيقات/فويس أوفر)
- أي مشروع فيديو بيظهر عليه أيقونة ▶ على الغلاف، ولما تدوس عليه بيشغل الفيديو مباشرة جوه نافذة التفاصيل

## التواصل

- WhatsApp يفتح المحادثة مباشرة بدون رسالة جاهزة.
- LinkedIn يفتح صفحة الملف الشخصي في تبويب جديد.
- الأسعار بالدولار الأمريكي (USD).

## المؤشر

على أجهزة الماوس يظهر المؤشر التفاعلي الدائري فقط، بينما يظل المؤشر الطبيعي متاحًا على الأجهزة اللمسية.

## مهم

الموقع يحتاج تشغيله من سيرفر محلي أو استضافة فعلية لكي يعمل `fetch("data/projects.json")` بشكل موثوق؛ فتح `index.html` مباشرة عبر `file://` قد يمنع تحميل JSON في بعض المتصفحات.

## الشات بوت الذكي (AI Chat Widget)

الموقع فيه شات بوت (زرار عايم في زاوية الشاشة) بيرد على أي سؤال من زوار الموقع عن عبدالرحمن — شغله، مهاراته، أسعاره — باستخدام الذكاء الاصطناعي **مجانًا بالكامل** (عن طريق Groq).

### إزاي تشغّله (خطوة واحدة، مرة واحدة بس)

1. اعمل حساب مجاني على [console.groq.com](https://console.groq.com) (بدون فيزا).
2. من صفحة **API Keys** جوه الموقع، اعمل key جديد وانسخه.
3. روح لمشروعك على Vercel → **Settings → Environment Variables**، وضيف متغيّر اسمه بالظبط:
   - **Name:** `GROQ_API_KEY`
   - **Value:** الـ key اللي نسخته
4. اعمل **Redeploy** للمشروع من Vercel (أي تعديل بسيط وعمل push كفاية، أو زرار Redeploy مباشرة من الداشبورد).

كده الشات بوت هيشتغل على طول. مفيش أي كارت ائتمان مطلوب، والاستخدام هيفضل مجاني طول ما موقعك مش بياخد آلاف الأسئلة يوميًا (حد Groq المجاني كام آلاف رسالة في اليوم، أكتر من كفاية لبورتفوليو شخصي).

### إزاي تعدّل اللي الشات بوت بيعرفه عنك

كل المعلومات اللي الشات بوت بيرد بيها موجودة في **`data/profile.json`** — افتحه وعدّل أي حاجة (النبذة، الخدمات، سياسة الأسعار، لينكات التواصل...) وهيتحدث الشات بوت أوتوماتيك من غير أي كود إضافي.
معلومات المشاريع والأسعار بياخدها الشات بوت مباشرة من `data/projects.json` (نفس الملف اللي بتضيف بيه المشاريع)، فمش محتاج تكررها في مكان تاني.

⚠️ استثناء واحد بس: لو غيّرت نسبة الخصم (`percent`) في `js/main.js` جوه `PROMO`، لازم تروح تغيّرها كمان في `api/chat.js` جوه `PROMO_MIRROR` بنفس الرقم، عشان الشات بوت يقول للزوار السعر الصح.

### إزاي تضيف مشروع تعليق صوتي (ملف MP3 حقيقي، مش يوتيوب)

من لوحة التحكم (Admin CMS)، لما تضيف مشروع جديد هتلاقي حقل اسمه **"ملف تسجيل صوتي"** — ارفع منه ملف الـ MP3 مباشرة زي ما بترفع صورة بالظبط. بمجرد ما تحفظ، هيظهر مشغّل صوت (Play/Pause + شريط تقدّم) تلقائيًا تحت صورة غلاف المشروع لما الزائر يفتحه، من غير ما تحتاج ترفعه على يوتيوب أو أي مكان تاني.

### التجربة محليًا قبل الرفع

الشات بوت محتاج سيرفر Vercel عشان يشتغل (مش بيشتغل بفتح `index.html` مباشرة). لو عندك [Vercel CLI](https://vercel.com/docs/cli) مركب، شغّل الأمر ده جوه فولدر المشروع:
```
vercel dev
```

## لوحة التحكم (Admin CMS)

فولدر `admin/` فيه لوحة تحكم بصرية (Decap CMS) لإضافة/تعديل المشاريع من غير ما تلمس الكود مباشرة، لما تفعّلها حسب `دليل-تفعيل-لوحة-التحكم.md`. اللوحة بتدعم كل الحقول شاملة الفيديو والتصنيفات.


---

## الجانبين: Interactive و Smooth (v25)

- `index.html` = التجربة التفاعلية (الدارك والأنيميشن) — زي ما هي.
- `lite.html` = التجربة السلسة (ثيم فاتح مستقل، بدون أي مكتبات، ملف واحد فيه كل حاجة).
- الاتنين بيقروا من نفس `data/projects.json`، فأي مشروع تضيفه بيظهر في الاتنين.
- نصوص الموقع في `lite.html` متنسخة من `I18N` في `js/main.js`؛ لو غيّرت نص في main.js غيّره كمان جوه `lite.html` (ابحث عن `var D=`).
- لو غيّرت العرض/الخصم (`PROMO`) في `main.js` غيّره كمان في `lite.html` (ابحث عن `var PROMO=`).
- التبديل بيتحفظ في `localStorage` باسم `mode` (`pro` أو `lite`). الأجهزة الضعيفة بتتحول تلقائياً للسلسة أول مرة بس، وأي اختيار من الزائر بيتحترم بعد كده.


---

## v27 — ملاحظات

- العروض متوقفة بالكامل. لو عايز ترجّعها لازم تغيّر `active` في **تلات أماكن**: `js/main.js` (`PROMO`)، و`lite.html` (`var PROMO=` بس الأحسن تعيد بناؤه من main.js)، و`api/chat.js` (`PROMO_MIRROR`). وبعدين ارجع اشطب جملة "الأسعار الفعلية" في `data/profile.json` لو احتجت توضّح الخصم للشات بوت.
- مشروع من غير حقل `problem` في `projects.json` بيخفي بلوك "المشكلة" في نافذة التفاصيل أوتوماتيك (في الـPro والـSmooth).
- قسم "مين أنا" (الاسم والنبذة) بيتعدّل من `aboutTitle` و`aboutDesc` جوه `I18N` في `js/main.js` (العربي والإنجليزي)، ولازم تنسخ التعديل في `lite.html`.


---

## v28 — ملاحظات

- مشروع "أرفف الصيدلية" بقى تطبيق أندرويد: الملف في `downloads/Pharmacy_Shelves.apk` والغلاف `images/pharmacy-shelves-app.jpg`. لتحديث التطبيق مستقبلاً استبدل ملف الـAPK بنفس الاسم.
- أي مشروع في `projects.json` ممكن يبقى له زرار برابط مخصص: `linkLabel` (نص الزرار بالعربي والإنجليزي) و`linkDownload: true` (لو الرابط ملف تحميل).
- الـAPK الحالي نسخة **debug**؛ مناسب للتجربة والتوزيع المباشر، لكن لو هتنشره للعامة يفضل تبنيه بنسخة release موقّعة.


---

## v29 — ملاحظات

- رابط الـAPK بقى نسبي (`downloads/Pharmacy_Shelves.apk`) فمش مربوط بدومين معين.
- لو الملف مش موجود على السيرفر، زرار التحميل بيتحوّل تلقائياً لزرار واتساب بدل ما الزائر يشوف "فشل التحميل".
- لوحة التحكم (`/admin`) بقت تعرف حقلين `linkLabel` و`linkDownload`، فمش هيضيعوا لما تحفظ مشروع من اللوحة.
- ملف `vercel.json` فيه هيدرز لمجلد `downloads/` بس (النوع الصحيح للـAPK + تحميل مباشر)، ومفيش فيه أي حاجة تانية.
- للتأكد إن الـAPK منشور: افتح `/downloads/Pharmacy_Shelves.apk` على موقعك؛ لو التحميل بدأ يبقى تمام، ولو ظهرت 404 يبقى الملف مش داخل النشر الحالي.


## Version 35 — Glass UI
- Added reusable glass effect files: `css/glass.css` and `js/glass.js`.
- Removed pointer/finger-following light completely; the glass highlight is static.
- Added responsive sticky modal close button and optional Chromium refraction enhancement.
- See `GLASS-UI-GUIDE.md` for reuse instructions.


## v37 — Signature Liquid Navigation

- Added a fixed right-side liquid navigation rail to both `index.html` (Interactive) and `lite.html` (Smooth).
- Sections are mapped to the real page anchors: Hero, About, Skills, Projects and Contact.
- Supports normal-scroll synchronization, draggable droplet navigation, clickable section links, keyboard navigation, Arabic/English labels, mobile layout and reduced-motion preferences.
- Component files: `css/liquid-navigation.css` and `js/liquid-navigation.js`.
- The component reuses the existing Lenis instance through `window.portfolioLenis`; no additional animation library was added.
- Lenis now uses one animation clock (GSAP ticker when ScrollTrigger is active, standalone RAF otherwise) to avoid duplicate RAF updates.


---

## v39 — Reliability and Compact Liquid Navigation

- The section navigator is a narrow right-edge rail; labels appear contextually rather than reserving a wide sidebar.
- The rail uses physical `right` positioning so RTL layout does not mirror it to the left.
- Dragging is direct-manipulation (1:1 pointer tracking); spring interpolation is used only when the pointer is not held.
- Scroll synchronization reuses the page's existing Lenis instance when available and falls back to native scrolling.
- Essential content is visible by default. GSAP reveal effects are progressive enhancements and respect `prefers-reduced-motion`.
- Project-loading failures display an inline status instead of leaving an empty work section.
- `COPYRIGHT.md` documents original project ownership and distinguishes third-party materials.

### Validation

Run JavaScript syntax checks with `node --check` on files in `js/` and serve the project over HTTP (not `file://`) before browser testing. Confirm both `index.html` and `lite.html`, both language directions, project filters, modal media, chat, and the section navigator. A 60 FPS target must be confirmed with real-device/browser performance profiling; source code alone cannot certify a frame rate.

---
## v40-final — install, run, deploy
**Run locally:** no build step. `python3 -m http.server 8000` in this folder → http://localhost:8000 (use `?` nothing; set `localStorage.mode='pro'` to force the Interactive page).
**Deploy:** push this folder's contents to the **root** of the GitHub repo connected to the *test* Vercel project (`tagarub.vercel.app`) first. Verify, then promote. Do **not** push to the official project without approval.
**Env vars (Vercel):** see `دليل-تفعيل-لوحة-التحكم.md` and `api/*.js` (chat + CMS auth).
**Docs:** `QA-REPORT.md`, `CHANGELOG-v40-final.md`, `COPYRIGHT.md`, `docs/history/`.
