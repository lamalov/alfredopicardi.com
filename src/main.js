import Lenis from "lenis";
import { sections } from "../content/sections.js?v=20260612c";
import { mountParticleHero } from "./modules/hero-particle.js?v=20260612c";
import { renderSection } from "./modules/section-registry.js?v=20260612c";
import { createScrollStory } from "./modules/scroll-story.js?v=20260612c";

const root = document.querySelector("#story");
const enabledSections = sections.filter((section) => section.enabled);
const captureMode = new URLSearchParams(window.location.search).get("capture");

if (captureMode) {
  document.body.dataset.capture = captureMode;
}

for (const section of enabledSections) {
  root.append(renderSection(section));
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const lenis = reducedMotion
  ? null
  : new Lenis({
      lerp: 0.055,
      wheelMultiplier: 0.82,
      touchMultiplier: 1.15,
      smoothWheel: true,
      syncTouch: true,
    });

const heroElement = document.querySelector("[data-section-id='hero']");
const story = createScrollStory({ heroElement });

const hero = await mountParticleHero({
  root: heroElement,
  reducedMotion,
  getProgress: () => story.progress,
});

function frame(time) {
  lenis?.raf(time);
  story.update();
  hero.update();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

if (captureMode === "face") {
  window.setTimeout(() => {
    const max = Math.max(1, heroElement.getBoundingClientRect().height - window.innerHeight);
    window.scrollTo(0, Math.round(max * 0.31));
  }, 500);
}
