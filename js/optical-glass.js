/**
 * Elshewihi Portfolio — Optical Liquid Glass controller
 * Uses one WebGL context per visual group, not one per card.
 * Glass targets MUST be direct children of their root (library contract).
 */
import { LiquidGlass } from "https://cdn.jsdelivr.net/npm/@ybouane/liquidglass/dist/index.js";

const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
const lowMemory = Number(navigator.deviceMemory || 8) < 4;
const instances = new Map();
const generations = new Map();
const observers = [];

const PRESETS = {
  navigation: {
    refraction: 0.78, blurAmount: 0.08, chromAberration: 0.012,
    edgeHighlight: 0.20, specular: 0.34, fresnel: 0.88,
    cornerRadius: 28, zRadius: 24, shadowOpacity: 0.22,
    shadowSpread: 10, tintStrength: 0.10, button: false
  },
  card: {
    refraction: 0.72, blurAmount: 0.10, chromAberration: 0.010,
    edgeHighlight: 0.17, specular: 0.25, fresnel: 0.78,
    cornerRadius: 24, zRadius: 22, shadowOpacity: 0.20,
    shadowSpread: 12, tintStrength: 0.07
  },
  panel: {
    refraction: 0.82, blurAmount: 0.08, chromAberration: 0.016,
    edgeHighlight: 0.23, specular: 0.30, fresnel: 0.92,
    cornerRadius: 30, zRadius: 28, shadowOpacity: 0.24,
    shadowSpread: 16, tintStrength: 0.10
  },
  modal: {
    refraction: 0.66, blurAmount: 0.16, chromAberration: 0.008,
    edgeHighlight: 0.16, specular: 0.22, fresnel: 0.82,
    cornerRadius: 28, zRadius: 24, shadowOpacity: 0.30,
    shadowSpread: 18, tintStrength: 0.06
  }
};

const clampConfig = (preset, element) => {
  const config = { ...PRESETS[preset] };
  if (motionQuery.matches) config.floating = false;
  if (element.matches("a,button,[role='button']")) config.button = true;
  element.dataset.config = JSON.stringify(config);
  element.classList.add("optical-glass");
};

const directChildren = (root, selector) =>
  root ? Array.from(root.children).filter(node => node.matches(selector)) : [];

async function mountGroup(key, root, selector, preset) {
  if (!root) return null;

  const elements = directChildren(root, selector);
  if (!elements.length) return null;

  const generation = (generations.get(key) || 0) + 1;
  generations.set(key, generation);

  const previous = instances.get(key);
  if (previous) {
    previous.destroy();
    instances.delete(key);
  }

  root.classList.add("optical-root");
  elements.forEach(element => clampConfig(preset, element));

  try {
    const instance = await LiquidGlass.init({
      root,
      glassElements: elements
    });

    // A newer render may have started while this async init was pending.
    if (generations.get(key) !== generation) {
      instance.destroy();
      return null;
    }

    instances.set(key, instance);
    root.dataset.opticalState = "ready";
    delete root.dataset.opticalError;
    return instance;
  } catch (error) {
    if (generations.get(key) === generation) {
      root.dataset.opticalState = "fallback";
      root.dataset.opticalError = error?.message || "WebGL initialization failed";
      console.warn(`[Optical Glass] ${key} fell back to CSS glass.`, error);
    }
    return null;
  }
}

function observeDynamicChildren(root, selector, key, preset) {
  if (!root) return;

  let frame = 0;
  const observer = new MutationObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const children = directChildren(root, selector);
      const needsMount = children.some(element => !element.classList.contains("optical-glass"));
      if (needsMount) mountGroup(key, root, selector, preset);
    });
  });

  observer.observe(root, { childList: true });
  observers.push(() => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  });
}

function supportsOpticalGlass() {
  if (!window.WebGLRenderingContext) return false;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl", { alpha: true, antialias: false })
    || canvas.getContext("experimental-webgl");
  if (!context) return false;
  const lose = context.getExtension("WEBGL_lose_context");
  lose?.loseContext();
  return true;
}

async function bootMain() {
  const jobs = [
    mountGroup("navigation", document.querySelector("#navbar"), ".nav-links,.nav-tools", "navigation"),
    mountGroup("bento", document.querySelector(".bento"), ".bento-card", "card"),
    mountGroup("skills", document.querySelector(".skill-groups"), ".skill-group", "card"),
    mountGroup("contact", document.querySelector(".contact-panel")?.parentElement, ".contact-panel", "panel"),
    mountGroup("modal", document.querySelector("#modalOverlay"), ".modal", "modal"),
    mountGroup("projects", document.querySelector("#projectsGrid"), ".proj-card", "card")
  ];

  // Keep the expensive decorative groups off low-memory / touch-first devices.
  if (coarsePointer || lowMemory) {
    jobs.splice(1, 2);
  }

  await Promise.all(jobs);
  observeDynamicChildren(
    document.querySelector("#projectsGrid"), ".proj-card", "projects", "card"
  );
}

async function bootLite() {
  const jobs = [
    mountGroup("lite-about", document.querySelector(".grid2"), ".box", "card"),
    mountGroup("lite-contact", document.querySelector(".contact")?.parentElement, ".contact", "panel"),
    mountGroup("lite-modal", document.querySelector("#ov"), ".modal", "modal")
  ];

  if (!coarsePointer && !lowMemory) {
    jobs.push(mountGroup("lite-nav", document.querySelector(".nav .wrap"), ".links,.pill", "navigation"));
    jobs.push(mountGroup("lite-skills", document.querySelector(".sk"), ".box", "card"));
  }

  await Promise.all(jobs);
}

async function boot() {
  if (!supportsOpticalGlass()) {
    document.documentElement.classList.add("no-webgl");
    return;
  }

  try {
    await document.fonts?.ready;
  } catch (_) {
    // Font readiness is best-effort; CSS fallback remains readable.
  }

  if (document.querySelector("#projectsGrid")) await bootMain();
  else await bootLite();
}

function destroyOpticalGlass() {
  observers.splice(0).forEach(dispose => dispose());
  generations.forEach((value, key) => generations.set(key, value + 1));
  instances.forEach(instance => instance.destroy());
  instances.clear();
  document.querySelectorAll(".optical-glass").forEach(element => {
    element.classList.remove("optical-glass");
    delete element.dataset.config;
  });
}

window.destroyOpticalGlass = destroyOpticalGlass;
window.addEventListener("pagehide", destroyOpticalGlass, { once: true });

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}
