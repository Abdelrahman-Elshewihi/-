# Elshewihi v40 — Developer Handoff (INCOMPLETE / NOT FOR PRODUCTION)

## Project URLs and intent
- Official reference: https://el-shewihi-eng.vercel.app/
- Test deployment: https://tagarub.vercel.app/
- Work from this source snapshot only in the test project. Do not overwrite the official site without explicit approval.
- Product direction: a narrow fixed vertical navigation rail on the right, with a transparent circular refractive glass lens (NOT a blue water-drop illustration). The lens magnifies/distorts its local navigation item; normal scroll, drag, and section clicks stay synchronized.

## What has actually been changed in this v40 working copy

### 1. `js/main.js`
- Replaced the previous Lenis setup with one Lenis instance exposed as `window.portfolioLenis`.
- Removed the duplicate animation-clock pattern: when GSAP ticker exists, GSAP ticker is the sole driver of `lenis.raf()`; otherwise a single requestAnimationFrame loop is used.
- Added teardown on `pagehide` to remove the ticker callback/cancel RAF, destroy Lenis, and clear the shared reference.
- Lenis is disabled when `prefers-reduced-motion: reduce` is active.

### 2. `index.html`
- Replaced the previous illustrated drop navigation markup with a new v40 structure: five section links (Hero, About, Skills, Projects, Contact), circular lens container, magnified scene, glint/rim layers, and an SVG displacement filter definition.
- The stylesheet `css/liquid-navigation.css` is linked.
- The navigation script `js/liquid-navigation.js` is loaded with `defer`.

### 3. `css/liquid-navigation.css`
- Contains the narrow glass rail, circular transparent lens, subtle border/reflection/highlight layers, active labels, mobile sizing, light-theme treatment, and reduced-motion overrides.
- This is a CSS glass approximation with an SVG displacement enhancement, not full physical WebGL refraction.

### 4. `js/liquid-navigation.js`
- New navigation controller expects `.liquid-nav__lens`, `.liquid-nav__lens-scene`, and related v40 elements.
- Maps document section anchor positions to positions on the rail and vice versa.
- Supports scroll synchronization, click-to-section, pointer drag, keyboard slider interaction, language labels, reduced motion, and ResizeObserver-based measurements.
- Reuses `window.portfolioLenis` if present; otherwise uses native scrolling.
- The lens scene clones the currently active navigation item's icon/label into the lens.

### 5. Existing site assets and features
- Existing portfolio sections, project JSON, profile JSON, project modal, admin, chat widget, APIs, images, and other assets were retained in the working copy.
- `COPYRIGHT.md` exists in the project snapshot.

## IMPORTANT: known blocking defect discovered during handoff inspection

`lite.html` was NOT fully migrated to the v40 markup. It still contains the old compact navigation and the old `.liquid-nav__drop` SVG water-drop markup. However, it loads the new `js/liquid-navigation.js`, whose initialization requires `.liquid-nav__lens` and `.liquid-nav__lens-scene`. The script's guard hides the navigation root if those elements are missing. Therefore the Smooth/Lite version's navigation will be hidden/nonfunctional until `lite.html` is migrated to the exact v40 markup structure (or a separate compatible controller is implemented).

This also means an earlier QA note claiming both HTML pages contain the new v40 navigation is incorrect. Re-test after fixing this.

## Other items NOT yet verified / not to be claimed as complete
- No successful full Playwright browser test was completed for this v40 build.
- No live deployment was performed.
- No real-device Android/iOS test was completed.
- 60 FPS has NOT been measured or certified.
- No full visual regression comparison against the official website was completed.
- Verify the actual behavior of `js/liquid-navigation.js` end-to-end, including drag, click, keyboard, language switch, resize, and scroll interruption.
- Inspect whether CSS labels/links and touch hit targets are usable at narrow widths; the rail is intentionally narrow and must not cover content.
- Test `index.html` and `lite.html` independently, including project loading and all existing site interactions.
- Confirm reduced-motion behavior and Safari fallback for SVG filter/backdrop-filter.
- Validate all Vercel environment variables/API routes before production.

## Required next steps for receiving developer

1. Review the full project before modifying it. Preserve all existing content and features.
2. Fix `lite.html`: replace its old `.liquid-nav__drop` markup with the same v40 nav DOM structure used in `index.html`, including `.liquid-nav__lens`, `.liquid-nav__lens-scene`, `.liquid-nav__lens-glint`, `.liquid-nav__lens-rim`, and the SVG filter definition. Ensure the CSS and JS are loaded once.
3. Inspect `js/liquid-navigation.js` completely. Confirm the keyboard handling, event cleanup, ResizeObserver, and pointer capture logic; fix any runtime issues.
4. Run syntax validation for every JS file and JSON validation for both data files.
5. Run browser automation on both page modes at desktop and mobile viewports; collect console errors, failed requests, screenshots, and interaction results.
6. Test on a real Android Chrome device. Measure frame pacing during sustained drag/scroll; do not state 60 FPS without measurement.
7. Verify every section ID, project filter/modal, language/theme toggle, chat, admin, API route, and external link.
8. Deploy only to `tagarub.vercel.app` first. Compare with `el-shewihi-eng.vercel.app` and obtain approval before production promotion.
9. Update `QA-REPORT-v40.md` to reflect actual test results, not intended behavior.

## Quick validation already run in this environment
- `node --check` passed for `js/liquid-navigation.js` and `js/main.js`.
- `data/profile.json` and `data/projects.json` parsed as valid JSON.
- These are static checks only; they do not establish runtime or visual correctness.

## Key files
- `index.html` — interactive/pro page and migrated v40 navigation markup.
- `lite.html` — smooth/lite page; currently has the old drop markup and is a blocking migration task.
- `css/liquid-navigation.css` — new glass rail/lens styling.
- `js/liquid-navigation.js` — new nav interaction controller.
- `js/main.js` — shared Lenis scroll engine setup.
- `data/projects.json`, `data/profile.json` — content data.
- `COPYRIGHT.md` — ownership/third-party attribution notes.
- `QA-REPORT-v40.md` — existing report; must be corrected after completing the missing Lite migration and tests.
