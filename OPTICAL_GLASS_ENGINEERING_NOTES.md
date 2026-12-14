# Optical Liquid Glass — V32 engineering notes

## What changed
- Replaced the old multi-mount controller with a lifecycle-safe controller.
- Reduced the number of WebGL contexts by grouping sibling glass targets under a shared root.
- Added generation guards so stale async initializations cannot overwrite newer renders.
- Added WebGL capability detection and a CSS fallback state.
- Waits for document fonts before capture.
- Re-initializes the projects glass only after the project grid's direct children change.
- Limits decorative glass groups on touch-first / low-memory devices.
- Removed nested chip-level WebGL contexts; chips use inexpensive CSS glass instead.
- Rebuilt the navigation/filter liquid indicator with a bounded spring animation.
- Preserved all portfolio content, project data, API endpoints, and core interaction scripts.

## Why the original implementation was fragile
1. It created many independent LiquidGlass instances, each owning a WebGL context.
2. It reinitialized the project grid from a MutationObserver without guarding concurrent async `init()` calls.
3. It mounted optical effects on generic anchors and many tiny chips where CSS glass is cheaper and clearer.
4. It applied `overflow: visible !important` and shadow canvases without a consistent clipping/stacking policy.
5. The old indicator retained detached spring/painter references and attached global observers/listeners without teardown.
6. Some groups were re-mounted through broad selectors, making it easy to initialize overlapping or unnecessary roots.

## LiquidGlass rules used
- Every target is a direct child of its `root`.
- The root itself is not part of the captured scene.
- Each root owns an independent WebGL context.
- `data-config` is set on each glass target before initialization.
- Dynamic project cards are re-captured by re-initializing the one projects root after card replacement.
- `data-dynamic` is intentionally not used for static portfolio content.

## Tuning presets
The strongest refraction is reserved for the navigation and modal. Cards use restrained chromatic aberration to avoid colour fringing around text. Contact and navigation controls receive stronger rim/specular lighting. This is intentional: maximum shader values on every surface reduce readability and increase GPU work.

## Validation still required
The archive has been statically inspected and the integration code has been reviewed against the repository API. A real browser/device pass is still required for visual QA, GPU memory, touch interactions, keyboard focus, and WebGL context loss. No claim of measured 60 FPS is made without profiling on the target device.
