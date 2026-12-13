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


## Optical Liquid Glass (V32 Optical Edition)

The portfolio now uses the real WebGL/GLSL renderer from `@ybouane/liquidglass`
for selected interface surfaces. The integration is loaded from jsDelivr in
`js/optical-glass.js`; no build step is required.

- `css/optical-glass.css`: layout, canvas layering, legibility and fallback styling.
- `js/optical-glass.js`: creates separate capture roots for project cards, skill
  groups, bento cards, filters, contact panel, avatar tag, navigation controls, skill chips,
  and modal. The lightweight page gets its own smaller set of capture roots.
- `js/glass.js`: retains the existing spring indicator for navigation and filters;
  the previous CSS-only faux-glass overlays have been removed to avoid stacking
  them over the WebGL result.

The library requires WebGL 1.0, Canvas 2D and SVG `foreignObject`. If WebGL is
unavailable, the page keeps the CSS surface fallback and the rest of the site
remains usable. The live dependency is MIT-licensed; see
https://github.com/ybouane/liquidglass for its source and API documentation.

Performance note: glass elements are grouped into shallow roots rather than
creating a WebGL instance per card. Project cards are reinitialized only when
the filtered card set is replaced. Avoid adding `data-dynamic` unless content
actually changes every frame.
