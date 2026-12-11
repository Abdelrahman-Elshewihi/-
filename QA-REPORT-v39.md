# Elshewihi Portfolio v39 — QA Report

## Scope

This package is intended for the **test deployment** at `https://tagarub.vercel.app/`. The official portfolio URL remains `https://el-shewihi-eng.vercel.app/` in canonical metadata. No live deployment was performed by this build process.

## Changes in v39

- Replaced the oversized 166px/143px sidebar with a compact 50px desktop / 42px mobile right-edge navigation rail.
- Corrected physical positioning with `right`, so RTL direction does not mirror the rail to the left.
- Rebuilt the droplet as a lightweight SVG with layered highlights and gradients.
- Implemented direct 1:1 pointer tracking while dragging; spring interpolation is used only when the user is not holding the droplet.
- Added two-way scroll synchronization, section links, rail seeking, keyboard control, accessible labels, language synchronization, and reduced-motion behavior.
- Reused the existing Lenis instance through `window.portfolioLenis`; native scrolling remains the fallback.
- Restored content-first reveal behavior: essential text is visible by default and GSAP animations are progressive enhancement.
- Made the hero title visible when GSAP is unavailable and guarded localStorage access.
- Added a visible project-loading error state in the interactive version.
- Added a footer copyright notice and `COPYRIGHT.md`.
- Restored the Arabic admin guide filename after the previous archive's filename encoding issue.

## Automated / browser checks performed

- `node --check` passed for every JavaScript file in `js/`.
- CSS parsing completed with zero parser errors for `css/style.css`, `css/glass.css`, and `css/liquid-navigation.css`.
- Both page variants contain the five expected sections: `hero`, `about`, `skills`, `projects`, and `contact`.
- Both variants contain exactly one liquid navigation component with five section links.
- All local image paths referenced by `data/projects.json` exist in the package.
- The lightweight page was exercised in headless Chromium at 390×844 and 1365×900: seven project cards loaded, a project modal opened, and section navigation reached Contact with the active link synchronized.
- The navigation component was separately exercised at 390×844 and 1365×900: section-click navigation and pointer dragging both changed scroll position; the rail measured 42px on mobile and 50px on desktop.

## Not certified by this report

- A 60 FPS result is **not claimed**. A frame-rate target requires profiling on representative physical phones and desktop devices under real network and rendering conditions.
- The full interactive page has not been tested against the live Vercel deployment with its real CDN responses, environment variables, and production APIs.
- Chat API behavior still depends on the deployment's existing environment configuration. Existing API routes were preserved, not reconfigured.
- Third-party libraries, fonts, embeds, and portfolio media remain subject to their respective owners' licenses and terms; see `COPYRIGHT.md`.

## Release checklist

1. Deploy this package to the **tagarub test project**, not the official project.
2. Check the Interactive and Smooth variants on a physical Android phone and a desktop browser.
3. Confirm the project grid, filters, project details modal, language toggle, theme toggle, chat widget, and admin workflow.
4. Profile scroll and drag interactions in browser performance tools; tune expensive effects only after measurement.
5. Promote to the official deployment only after accepting the test build.
