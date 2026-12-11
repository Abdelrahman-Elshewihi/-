# Portfolio v36 — QA & Change Log

## Implemented
- Main interactive navigation remains fixed and visible while scrolling up or down; removed the previous hide-on-scroll behavior.
- Navigation gains a more legible floating-glass treatment after scrolling, with safe-area spacing and responsive sizing.
- Added a circular/classic pointer toggle to the interactive version. The choice is persisted in localStorage (`portfolio-cursor`).
- Added the same pointer preference control to the lightweight version, with a lightweight circular indicator on pointer-capable devices.
- Kept native pointer behavior on touch/coarse-pointer devices and hid the pointer toggle there.
- Added keyboard focus visibility to navigation controls and scroll offset so anchored sections are not hidden behind the floating bar.

## Verification performed
- JavaScript syntax checks passed for `main.js`, `glass.js`, `chat-widget.js`, and the three API handlers.
- HTML parser checks passed for `index.html` and `lite.html`.
- JSON parsing passed for `profile.json`, `projects.json`, and `vercel.json`.
- No duplicate HTML IDs found in either page.

## Review notes / items not changed
- The project still has two separately implemented page experiences (`index.html` and `lite.html`); changes affecting shared navigation behavior should continue to be tested in both.
- The project content and prices in `data/projects.json` are treated as owner-supplied content and were not silently rewritten.
- Syntax and static-structure checks are not a substitute for a live browser/device test. Verify the deployed build on iOS Safari, Android Chrome, desktop Chrome/Firefox, keyboard-only navigation, and reduced-motion settings.


## v37 — Liquid Navigation
- Added signature right-side liquid navigation to both site modes.
- Implemented drag-to-scroll, click-to-section, scroll synchronization, droplet velocity deformation, arrival ripple and responsive labels.
- Added keyboard operation, accessible anchors, reduced-motion handling and a native-scroll fallback.
- Reused Lenis/GSAP and removed duplicate Lenis RAF scheduling.

## v38 — Liquid Glass Navigation refinement
- Reworked the navigation visual language around translucent optical glass, layered specular highlights and a compact glass-fluid handle inspired by the supplied Liquid Glass references.
- Fixed physical placement: the rail is anchored to the viewport's RIGHT edge regardless of RTL/LTR document direction.
- Restored readable section labels on mobile instead of reducing the rail to unlabeled dots.
- Rebuilt the motion loop as a damped spring with velocity-aware stretch/squash, while keeping pointer tracking and scroll synchronization lightweight.
- Dragging, click-to-section, native scrolling, keyboard controls, reduced-motion behavior and the existing Lenis instance remain supported.
- Replaced the previous flat SVG droplet thumb with a layered CSS glass object; no additional animation dependency was introduced.

## v38 verification
- JavaScript syntax check passed for `js/liquid-navigation.js`.
- Both HTML documents contain one navigation component and all five target section IDs.
- Static checks confirm the navigation stylesheet and script are linked in both page variants.
- Browser-based visual/performance profiling could not be completed in this environment. 60 FPS remains a target to verify on real devices, not a measured claim.
