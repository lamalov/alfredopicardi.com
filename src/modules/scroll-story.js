export function createScrollStory({ heroElement }) {
  const state = {
    progress: 0,
  };

  function update() {
    if (!heroElement) return;
    const rect = heroElement.getBoundingClientRect();
    const range = Math.max(1, rect.height - window.innerHeight);
    state.progress = clamp01(-rect.top / range);

    const textProgress = smoothstep(0.28, 0.36, state.progress);
    const exitProgress = smoothstep(0.88, 0.99, state.progress);
    heroElement.style.setProperty("--text-progress", textProgress.toFixed(4));
    heroElement.style.setProperty("--exit-progress", exitProgress.toFixed(4));

    updateRevealText(heroElement, state.progress);
  }

  update();
  return {
    get progress() {
      return state.progress;
    },
    update,
  };
}

function updateRevealText(root, progress) {
  const blocks = [...root.querySelectorAll(".copy-block")];
  const timings = [
    { inStart: 0.30, inEnd: 0.43, outStart: 0.51, outEnd: 0.61 },
    { inStart: 0.55, inEnd: 0.68, outStart: 0.75, outEnd: 0.84 },
    { inStart: 0.79, inEnd: 0.88, outStart: 0.95, outEnd: 1.0 },
  ];

  blocks.forEach((block, blockIndex) => {
    const reveals = [...block.querySelectorAll(".reveal")];
    const timing = timings[blockIndex] || timings[timings.length - 1];
    const enter = smoothstep(timing.inStart, timing.inEnd, progress);
    const exit = smoothstep(timing.outStart, timing.outEnd, progress);
    const activeOpacity = enter * (1 - exit * 0.92);
    const rollY = (1 - enter) * 96 - exit * 210;
    const roll = block.querySelector(".copy-roll");

    block.style.opacity = String(activeOpacity);
    if (roll) {
      roll.style.transform = `translateY(${rollY}px)`;
    }

    reveals.forEach((element, itemIndex) => {
      const start = timing.inStart + itemIndex * 0.026;
      const end = start + 0.08;
      const p = smoothstep(start, end, progress);
      element.style.opacity = String(p);
      element.style.transform = `translateY(${(1 - p) * 38}px)`;
      element.style.clipPath = `inset(0 ${(1 - p) * 100}% 0 0)`;
    });
  });
}

export function smoothstep(edge0, edge1, value) {
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}
