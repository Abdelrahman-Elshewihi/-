/*
 * Elshewihi Portfolio — Optical Liquid Glass integration.
 * Actual refraction is rendered by @ybouane/liquidglass (WebGL + GLSL).
 * Each capture group obeys the library's direct-child root requirement.
 */
import { LiquidGlass } from "https://cdn.jsdelivr.net/npm/@ybouane/liquidglass/dist/index.js";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const instances = new Map();

const CONFIGS = [
  [".proj-card", { refraction:.76, blurAmount:.10, chromAberration:.022, edgeHighlight:.16, specular:.24, fresnel:.82, cornerRadius:24, zRadius:28, shadowOpacity:.24, shadowSpread:12 }],
  [".bento-card,.skill-group,.box", { refraction:.62, blurAmount:.13, chromAberration:.014, edgeHighlight:.13, specular:.20, fresnel:.72, cornerRadius:22, zRadius:24, shadowOpacity:.20 }],
  [".filter-bar,.contact-panel,.modal,.avatar-tag,.nav-cta,.nav-btn,.chat-fab,.chat-panel,.filters,.contact", { refraction:.84, blurAmount:.07, chromAberration:.028, edgeHighlight:.22, specular:.30, fresnel:.92, cornerRadius:30, zRadius:34, shadowOpacity:.26 }],
  [".chip,.pill,.tag,.links,.chips,.nav-links a", { refraction:.48, blurAmount:.06, chromAberration:.008, edgeHighlight:.10, specular:.14, fresnel:.62, cornerRadius:99, zRadius:18, shadowOpacity:.12 }],
  ["a", { refraction:.42, blurAmount:.04, chromAberration:.006, edgeHighlight:.08, specular:.12, fresnel:.55, cornerRadius:18, zRadius:14, shadowOpacity:.10 }]
];

function configFor(el) {
  const entry = CONFIGS.find(([selector]) => el.matches(selector));
  const config = entry ? { ...entry[1] } : {};
  if (reducedMotion) config.floating = false;
  return config;
}

function directChildren(root, selector) {
  if (!root || !selector) return [];
  return [...root.children].filter(child => child.matches(selector));
}

async function mount(root, selector, key) {
  if (!root) return;
  const elements = directChildren(root, selector);
  if (!elements.length) return;

  const old = instances.get(key);
  if (old) {
    old.destroy();
    instances.delete(key);
  }

  root.classList.add("optical-root");
  elements.forEach(el => {
    el.classList.add("optical-glass");
    el.dataset.config = JSON.stringify(configFor(el));
  });

  try {
    const instance = await LiquidGlass.init({ root, glassElements: elements });
    instances.set(key, instance);
    root.dataset.opticalReady = "true";
  } catch (error) {
    console.warn("[Optical Glass] WebGL initialization failed:", key, error);
    root.dataset.opticalFallback = "true";
  }
}

function mountFromParent(selector, key) {
  const target = document.querySelector(selector);
  return target ? mount(target.parentElement, selector, key) : Promise.resolve();
}

async function bootMainPortfolio() {
  await Promise.all([
    mount(document.querySelector("#projectsGrid"), ".proj-card", "project-cards"),
    mount(document.querySelector(".skill-groups"), ".skill-group", "skill-groups"),
    mount(document.querySelector(".bento"), ".bento-card", "bento-cards"),
    mount(document.querySelector(".nav-links"), "a", "nav-links"),
    ...[...document.querySelectorAll(".chip-cloud")].map((root, index) => mount(root, ".chip", `skill-chips-${index}`)),
    mountFromParent("#filterBar", "project-filter"),
    mountFromParent(".contact-panel", "contact-panel"),
    mountFromParent(".avatar-tag", "avatar-tag"),
    mount(document.querySelector(".nav-tools"), ".nav-cta,.nav-btn", "nav-controls"),
    mount(document.querySelector("#modalOverlay"), ".modal", "project-modal")
  ]);

  // Cards are fetched asynchronously; observe only direct child replacements.
  const grid = document.querySelector("#projectsGrid");
  if (grid) {
    let queued = false;
    const observer = new MutationObserver(() => {
      const needsRefresh = directChildren(grid, ".proj-card").some(card => !card.classList.contains("optical-glass"));
      if (!needsRefresh || queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        mount(grid, ".proj-card", "project-cards");
      });
    });
    observer.observe(grid, { childList: true });
  }
}

async function bootLitePortfolio() {
  await Promise.all([
    mount(document.querySelector(".grid2"), ".box", "lite-about-boxes"),
    mountFromParent(".filters", "lite-filters"),
    mountFromParent(".contact", "lite-contact"),
    mount(document.querySelector(".nav .wrap"), ".links,.pill", "lite-nav"),
    mount(document.querySelector("#ov"), ".modal", "lite-modal")
  ]);

  // Each skill box owns a chip row; initialize rows separately to keep capture roots shallow.
  document.querySelectorAll(".box").forEach((box, index) => {
    mount(box, ".chips", `lite-chips-${index}`);
  });
}

async function boot() {
  if (document.querySelector("#projectsGrid")) await bootMainPortfolio();
  else await bootLitePortfolio();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}

window.destroyOpticalGlass = () => {
  for (const instance of instances.values()) instance.destroy();
  instances.clear();
};
