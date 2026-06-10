import Lenis from "lenis";
import { sections } from "../content/sections.js";
import { mountParticleHero } from "./modules/hero-particle.js";
import { renderSection } from "./modules/section-registry.js";
import { createScrollStory } from "./modules/scroll-story.js";

const root = document.querySelector("#story");
const enabledSections = sections.filter((section) => section.enabled);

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
