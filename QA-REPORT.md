# QA REPORT — Elshewihi v40 final

Environment: Playwright 1.63 + headless Chromium (software rendering), local static server, **external CDNs blocked** (no network in the sandbox). Everything below was actually executed unless marked otherwise.

## PASSED (executed)
| Area | Result |
|---|---|
| JS parse (browser-script mode, not just `node --check`) | 4/4 files OK after the `main.js` fix |
| `index.html` + `lite.html` load, nav `is-ready` | Yes, both, 1440×900, 820×1180, 390×844 |
| Console / page errors (local assets) | 0 on both pages (only blocked CDNs + Vercel insights 404 on localhost, expected) |
| Click each of 5 rail links → section + active state | Pass on both pages and all 3 viewports |
| Normal scrolling moves lens / active section | Pass |
| Drag moves the page, lens stays on pointer | Pass (mouse pointer events, desktop + mobile viewport) |
| Keyboard Home/End on lens | Pass |
| Language switch (ar↔en): dir, rail labels, aria-label | Pass on both pages |
| Theme toggle (index) | Pass |
| Project filters (7 cards → 2 after filter) | Pass on both pages |
| Project modal open (+ Esc close) | Pass on index; lite opens, close check inconclusive (see below) |
| Horizontal overflow | None at 1440 / 820 / 390 |
| Reduced motion | Lens syncs instantly, no errors |
| Visual: lens refraction/magnification/chromatic rim, dark + light themes | Verified on screenshots |

## Frame timing (headless Chromium, software raster — NOT a GPU/phone result)
| Case | avg frame | p95 |
|---|---|---|
| Lite, scroll, nav on | 16.7 ms | 16.8 ms |
| Lite, scripted drag, nav on | 16.7 ms | 16.8 ms |
| Interactive, before orb fix | 71 ms | 133 ms |
| Interactive, after orb fix, nav on / off | 28 ms / 24 ms | 50 / 50 ms |
The lens itself costs ~4 ms/frame in software raster on the heavy page and nothing measurable on Lite. **60 FPS on real devices is not certified** — see below.

## NOT TESTED / UNVERIFIED
- Real Android Chrome / iOS Safari / Firefox, real touch gestures, real GPU frame pacing. Required before any 60 FPS claim.
- GSAP + Lenis path: the CDNs were unreachable in the sandbox, so Lenis/ScrollTrigger were not loaded. The code path was reviewed (single GSAP-ticker driver, `portfolioLenis` shared) but not executed in-browser. Test on the deployed preview.
- SVG `feDisplacementMap` on HTML elements in Safari/Firefox: expected to degrade to magnified-but-undistorted icon; not verified.
- Lite modal close behaviour, chat widget (`/api/chat` needs `GROQ` env vars), admin/CMS login (`/api/auth`, `/api/callback` need OAuth env vars), APK download header.
- Deployment: **not deployed** (no access). Nothing was pushed to `tagarub.vercel.app` or the official site.
- LinkedIn URL in the site is `…/in/eng-abdelrahman-elshewihi-4a058239b`; owner notes elsewhere give `…/in/abdelrahman-elshewihi-4a058239b`. Not changed — owner should confirm.
- Contact-section click lands at max scroll (section shorter than viewport) — expected.

## Known limitations
- The lens refracts the rail's own content (and lightly blurs the page behind it). Refracting arbitrary page pixels would need `backdrop-filter: url()` which is Chromium-only.
