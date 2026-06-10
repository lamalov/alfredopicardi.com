export function createScrollStory({ heroElement }) {
  const state = {
    progress: 0,
  };

  function update() {
    if (!heroElement) return;
    const rect = heroElement.getBoundingClientRect();
    const range = Math.max(1, rect.height - window.innerHeight);
    state.progress = clamp01(-rect.top / range);

    const textProgress = smoothstep(0.24, 0.42, state.progress);
    const exitProgress = smoothstep(0.78, 0.98, state.progress);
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

  blocks.forEach((block, blockIndex) => {
    const reveals = [...block.querySelectorAll(".reveal")];
    let blockOpacity = 0;

    reveals.forEach((element, itemIndex) => {
      const start = 0.34 + blockIndex * 0.125 + itemIndex * 0.024;
      const end = start + 0.115;
      const p = smoothstep(start, end, progress);
      blockOpacity = Math.max(blockOpacity, p);
      element.style.opacity = String(p);
      element.style.transform = `translateY(${(1 - p) * 58}px)`;
      element.style.clipPath = `inset(0 ${(1 - p) * 100}% 0 0)`;
    });

    block.style.opacity = String(blockOpacity);
  });
}

export function smoothstep(edge0, edge1, value) {
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}
