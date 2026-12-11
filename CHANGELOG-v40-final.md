# CHANGELOG — v40 final

## Critical fixes
- **`js/main.js` failed to parse** (a top-level `return` left inside the custom-cursor block). Browsers rejected the whole file, so theme, language, projects, modal, filters, Lenis and GSAP animations were all dead on `index.html`. Fixed by guarding the block with `else if (ring && …)`.
- **`lite.html` was not migrated** to the v40 navigation (old `.liquid-nav__drop` markup → the nav was hidden by the controller guard). Both pages now use the identical markup block.
- Controller read `scrollHeight` on every animation frame (forced layout). Geometry is now cached in `measure()`; the frame loop performs no layout reads.

## Signature navigation (rewritten, `js/liquid-navigation.js` + `css/liquid-navigation.css`)
- Real optical simulation, not a styled circle: a synchronized, magnified (x1.42) "ghost" copy of the rail lives inside the lens and is bent by an SVG `feDisplacementMap` using a procedurally generated radial lens map. R/G/B are displaced at different strengths (x0.93 / x1 / x1.12) and recombined for genuine chromatic aberration at the rim.
- Layered glass: specular glint (drifts with velocity), conic rim light, inner coloured edge shadows, theme-aware (dark + light).
- Physics: 1:1 pointer drag (no smoothing); stiff critically-damped spring only for autonomous motion (scroll follow, click navigation, release); velocity squash/stretch; arrival pulse when the page settles on a new section.
- Compact vertical rail on the right (54px desktop / 48px mobile); five real sections in document order (Home, About, Skills, Work, Contact).
- Accessibility: slider role with live `aria-valuetext`, keyboard (Arrows/PageUp/PageDown/Home/End), ghost copy is `inert` + `aria-hidden`, labels follow language, `prefers-reduced-motion` = no spring/pulse/animation, forced-colors fallback.
- Cleanup: one `AbortController` for every listener; ResizeObserver/MutationObserver disconnected on `pagehide`; single on-demand rAF loop that idles when settled. Reuses `window.portfolioLenis` (never creates its own).

## Performance
- Removed the redundant `filter: blur(70px)` on `.bg-orb` (the radial-gradients already fade to transparent). Measured in headless software rendering: Interactive page average frame time 71 ms → 28 ms during scripted scroll.

## IP / docs
- `COPYRIGHT.md` extended (nav implementation, third-party licences for GSAP/Lenis, design-inspiration note).
- Old handoff/QA documents moved to `docs/history/`. New: `QA-REPORT.md`, `README.md` install + deploy sections.

## Independent audit fixes — 2026-12-11
- Replaced the always-running GSAP mouse-drift ticker callback with event-driven `pointermove` updates using `gsap.quickSetter`; added listener cleanup on `pagehide`.
- Added a safe fallback when a 2D canvas context is unavailable while constructing the SVG displacement map.
- Clear the public `refreshLiquidNavigation` hook during teardown when owned by this controller.
- Added `AUDIT-REPORT-AR.md` to distinguish verified static checks from browser/device tests that could not be run in this environment.
