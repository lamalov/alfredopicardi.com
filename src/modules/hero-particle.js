import * as THREE from "three";
import { clamp01, smoothstep } from "./scroll-story.js?v=20260612c";

const DEFAULTS = {
  targetParticleCount: 85000,
  depthStrength: 1.15,
  xyScale: 3.0,
  pointSize: 2.45,
  backgroundCutoff: 0.08,
  depthGamma: 1.0,
  noiseStrength: 0.025,
  mouseStrength: 0.11,
  parallaxStrength: 0.18,
  exposure: 2.15,
  detailStrength: 1.45,
  vaporStrength: 1.45,
  vaporFeatureHold: 0.88,
  scrollYawMax: Math.PI / 6,
  settle: 0.08,
};

const VERTEX_SHADER = `
attribute vec3 color;
attribute vec3 scatter;
attribute float seed;
attribute float alpha;
attribute float feature;
attribute float detail;

uniform float uTime;
uniform float uPointSize;
uniform float uNoiseStrength;
uniform float uMouseStrength;
uniform float uParallaxStrength;
uniform float uExposure;
uniform float uDetailStrength;
uniform float uDissolve;
uniform float uIntroProgress;
uniform float uVaporStrength;
uniform float uVaporFeatureHold;
uniform vec2 uMouse;
uniform float uPixelRatio;

varying vec3 vColor;
varying float vAlpha;

void main() {
  vec3 p = position;

  float wave = sin((p.x * 5.7) + (p.y * 3.1) + (uTime * 0.65) + seed * 6.2831);
  float tremor = sin((p.y * 9.0) - (uTime * 1.1) + seed * 12.0);
  p.z += (wave * 0.65 + tremor * 0.35) * uNoiseStrength;

  float depthLayer = clamp((p.z + 0.8) / 1.6, 0.0, 1.0);
  p.xy += uMouse * uParallaxStrength * (depthLayer - 0.42);

  float globalBreath = sin(uTime * 0.55 + seed * 2.0) * uMouseStrength * 0.012;
  p.xy += vec2(globalBreath, -globalBreath * 0.65);
  p.z += sin(uTime * 0.42 + seed * 4.0) * uMouseStrength * 0.018;

  float featureProtection = 1.0 - feature * uVaporFeatureHold;
  float vapor = uDissolve * uVaporStrength * featureProtection;
  float vaporPulse = 0.78 + 0.22 * sin(uTime * 0.32 + seed * 18.0);
  p += scatter * vapor * vaporPulse;

  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = uPointSize * mix(0.28, 1.0, uIntroProgress) * uPixelRatio * (1.7 / max(0.35, -mvPosition.z));

  float detailLift = detail * uDetailStrength;
  float featureLift = feature * uDissolve * 0.32;
  vec3 formedColor = min(vec3(1.0), color * (uExposure * (0.55 + detailLift)) + vec3(0.02 + featureLift + detail * 0.05));
  vColor = mix(vec3(0.055), formedColor, uIntroProgress);
  vAlpha = alpha * mix(0.16, 1.0, uIntroProgress) * (0.28 + detail * 0.92) * mix(1.0, 0.34 + max(feature, detail) * 0.78, uDissolve);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

varying vec3 vColor;
varying float vAlpha;

void main() {
  vec2 uv = gl_PointCoord - vec2(0.5);
  float d = dot(uv, uv);
  if (d > 0.25) discard;
  float soft = smoothstep(0.25, 0.02, d);
  gl_FragColor = vec4(vColor, vAlpha * soft);
}
`;

export async function mountParticleHero({ root, reducedMotion = false, getProgress }) {
  const container = root.querySelector(".portrait-canvas");
  const settings = { ...DEFAULTS };
  const state = {
    mouse: new THREE.Vector2(0, 0),
    mouseTarget: new THREE.Vector2(0, 0),
    visible: true,
  };

  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute("aria-hidden", "true");
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.01, 80);
  camera.position.set(0, 0, 5.3);

  const group = new THREE.Group();
  scene.add(group);

  const [colorImage, depthImage, detailImage] = await Promise.all([
    loadImage("./assets/particles/portrait_color.png"),
    loadImage("./assets/particles/portrait_depth.png"),
    loadImage("./assets/particles/portrait_detail_02.png"),
  ]);

  const portrait = buildParticleGeometry(colorImage, depthImage, detailImage, settings);
  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPointSize: { value: settings.pointSize },
      uNoiseStrength: { value: reducedMotion ? 0 : settings.noiseStrength },
      uMouseStrength: { value: reducedMotion ? 0 : settings.mouseStrength },
      uParallaxStrength: { value: reducedMotion ? 0 : settings.parallaxStrength },
      uExposure: { value: settings.exposure },
      uDetailStrength: { value: settings.detailStrength },
      uDissolve: { value: 0 },
      uIntroProgress: { value: 0 },
      uVaporStrength: { value: settings.vaporStrength },
      uVaporFeatureHold: { value: settings.vaporFeatureHold },
      uMouse: { value: state.mouse },
      uPixelRatio: { value: renderer.getPixelRatio() },
    },
  });

  const points = new THREE.Points(portrait.geometry, material);
  points.rotation.y = -0.08;
  group.position.x = portraitXOffset();
  group.add(points);

  const clock = new THREE.Clock();
  const observer = new IntersectionObserver(([entry]) => {
    state.visible = entry.isIntersecting;
  }, { threshold: 0.01 });

  function resize() {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function updateMouse(event) {
    if (reducedMotion) return;
    const rect = renderer.domElement.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    const aspect = rect.width / rect.height;
    state.mouseTarget.set(nx * settings.xyScale * 0.5 * aspect, ny * settings.xyScale * 0.5);
  }

  function leaveMouse() {
    state.mouseTarget.set(0, 0);
  }

  function update() {
    if (!state.visible) return;

    const progress = getProgress();
    state.mouse.lerp(state.mouseTarget, settings.settle);

    material.uniforms.uTime.value = reducedMotion ? 0 : clock.getElapsedTime();
    material.uniforms.uDissolve.value = scrollDissolve(progress);
    material.uniforms.uIntroProgress.value = scrollIntro(progress);

    const exit = smoothstep(0.78, 0.98, progress);
    group.rotation.y += (scrollYaw(progress, settings.scrollYawMax) - group.rotation.y) * 0.07;
    group.rotation.x += ((progress * -0.055) - group.rotation.x) * 0.055;
    group.position.x += (portraitXOffset() - group.position.x) * 0.06;
    group.position.z += ((exit * 0.82) - group.position.z) * 0.055;
    group.position.y += ((exit * 0.34) - group.position.y) * 0.055;

    renderer.render(scene, camera);
  }

  resize();
  window.addEventListener("resize", resize);
  renderer.domElement.addEventListener("pointermove", updateMouse);
  renderer.domElement.addEventListener("pointerleave", leaveMouse);
  observer.observe(container);

  if (document.body.dataset.devControls === "true") {
    mountDevPanel(root.querySelector(".dev-panel"), settings, material);
  }

  return {
    update,
    destroy() {
      observer.disconnect();
      window.removeEventListener("resize", resize);
      renderer.domElement.removeEventListener("pointermove", updateMouse);
      renderer.domElement.removeEventListener("pointerleave", leaveMouse);
      portrait.geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

function scrollYaw(progress, max) {
  if (progress < 0.28) return THREE.MathUtils.lerp(max, 0, smoothstep(0, 0.28, progress));
  if (progress < 0.78) return 0;
  if (progress < 0.96) return THREE.MathUtils.lerp(0, -max, smoothstep(0.78, 0.96, progress));
  return -max;
}

function portraitXOffset() {
  if (window.innerWidth < 700) return 0.16;
  if (window.innerWidth < 1000) return 0.38;
  return 0.86;
}

function scrollDissolve(progress) {
  if (progress < 0.30) return THREE.MathUtils.lerp(1.28, 0, smoothstep(0, 0.30, progress));
  if (progress < 0.78) return 0;
  if (progress < 0.98) return THREE.MathUtils.lerp(0, 1.42, smoothstep(0.78, 0.98, progress));
  return 1.42;
}

function scrollIntro(progress) {
  return 0.28 + 0.72 * smoothstep(0.04, 0.32, progress);
}

function mountDevPanel(panel, settings, material) {
  const controls = [
    ["pointSize", "point", 0.5, 5, 0.1, "uPointSize"],
    ["exposure", "exposure", 0.5, 5, 0.05, "uExposure"],
    ["detailStrength", "detail", 0, 3, 0.05, "uDetailStrength"],
    ["noiseStrength", "noise", 0, 0.12, 0.002, "uNoiseStrength"],
    ["mouseStrength", "breath", 0, 0.5, 0.01, "uMouseStrength"],
    ["parallaxStrength", "parallax", 0, 0.55, 0.01, "uParallaxStrength"],
    ["vaporStrength", "vapor", 0, 2.4, 0.05, "uVaporStrength"],
    ["vaporFeatureHold", "features", 0, 1, 0.02, "uVaporFeatureHold"],
  ];

  panel.innerHTML = `<h2>Particle portrait</h2>`;
  for (const [key, label, min, max, step, uniform] of controls) {
    const row = document.createElement("label");
    row.className = "dev-row";
    row.innerHTML = `
      <span>${label}</span>
      <input type="range" min="${min}" max="${max}" step="${step}" value="${settings[key]}">
      <output>${format(settings[key])}</output>
    `;
    const input = row.querySelector("input");
    const output = row.querySelector("output");
    input.addEventListener("input", () => {
      const value = Number(input.value);
      settings[key] = value;
      material.uniforms[uniform].value = value;
      output.textContent = format(value);
    });
    panel.append(row);
  }
}

function format(value) {
  return value < 1 ? value.toFixed(2) : value.toFixed(1);
}

function buildParticleGeometry(colorImage, depthImage, detailImage, settings) {
  const color = readPixels(colorImage);
  const depth = readPixels(depthImage);
  const detailMap = readPixels(detailImage);
  const width = Math.min(color.width, depth.width, detailMap.width);
  const height = Math.min(color.height, depth.height, detailMap.height);
  const step = Math.max(1, Math.floor(Math.sqrt((width * height) / settings.targetParticleCount)));
  const positions = [];
  const colors = [];
  const scatters = [];
  const seeds = [];
  const alphas = [];
  const features = [];
  const details = [];
  const aspect = width / height;

  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const i = (y * color.width + x) * 4;
      const di = (y * depth.width + x) * 4;
      const ti = (y * detailMap.width + x) * 4;
      const r = color.data[i] / 255;
      const g = color.data[i + 1] / 255;
      const b = color.data[i + 2] / 255;
      const lum = r * 0.2126 + g * 0.7152 + b * 0.0722;
      const detail = Math.pow(
        clamp01((detailMap.data[ti] * 0.2126 + detailMap.data[ti + 1] * 0.7152 + detailMap.data[ti + 2] * 0.0722) / 255),
        0.72,
      );
      let d = depth.data[di] / 255;

      if (d < settings.backgroundCutoff && lum < 0.09) continue;

      d = Math.pow(clamp01(d), settings.depthGamma);
      const px = ((x / (width - 1)) - 0.5) * settings.xyScale * aspect;
      const py = (0.5 - (y / (height - 1))) * settings.xyScale;
      const pz = (d - 0.48) * settings.depthStrength;
      const sx = (x / (width - 1)) - 0.5;
      const sy = 0.5 - (y / (height - 1));
      const feature = facialFeatureWeight(sx, sy, lum);
      const scatter = vaporScatter(px, py, pz, x, y, d, feature);
      const edgeFade = clamp01((d - settings.backgroundCutoff) / 0.18);
      const alpha = clamp01(0.25 + edgeFade * 0.72 + lum * 0.2);

      positions.push(px, py, pz);
      colors.push(r, g, b);
      scatters.push(scatter.x, scatter.y, scatter.z);
      seeds.push(hash2(x, y));
      alphas.push(alpha);
      features.push(feature);
      details.push(detail);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute("scatter", new THREE.Float32BufferAttribute(scatters, 3));
  geometry.setAttribute("seed", new THREE.Float32BufferAttribute(seeds, 1));
  geometry.setAttribute("alpha", new THREE.Float32BufferAttribute(alphas, 1));
  geometry.setAttribute("feature", new THREE.Float32BufferAttribute(features, 1));
  geometry.setAttribute("detail", new THREE.Float32BufferAttribute(details, 1));
  geometry.computeBoundingSphere();
  return { geometry, count: positions.length / 3 };
}

function readPixels(image) {
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth || image.width;
  canvas.height = image.naturalHeight || image.height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(image, 0, 0);
  return {
    data: context.getImageData(0, 0, canvas.width, canvas.height).data,
    width: canvas.width,
    height: canvas.height,
  };
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${url}`));
    image.src = url;
  });
}

function vaporScatter(px, py, pz, x, y, depth, feature) {
  const h1 = hash2(x, y);
  const h2 = hash2(x + 37, y - 19);
  const h3 = hash2(x - 11, y + 53);
  const outward = new THREE.Vector2(px * 1.12, py * 0.86);
  if (outward.lengthSq() < 0.0001) outward.set(h1 - 0.5, h2 - 0.5);
  outward.normalize();

  const base = 0.58 + Math.pow(1 - depth, 1.4) * 0.76 + h1 * 0.78;
  const radial = base * (1 - feature * 0.48);
  const swirl = new THREE.Vector2(-outward.y, outward.x).multiplyScalar((h2 - 0.5) * 0.62);
  const lift = (h3 - 0.5) * 0.72 + Math.abs(py) * 0.12;
  return new THREE.Vector3(outward.x * radial + swirl.x, outward.y * radial + swirl.y, pz * 0.16 + lift);
}

function facialFeatureWeight(x, y, lum) {
  const browEyes = gaussian2(x, y, 0, 0.075, 0.23, 0.052);
  const nose = gaussian2(x, y, 0, -0.035, 0.09, 0.17);
  const mouth = gaussian2(x, y, 0, -0.24, 0.16, 0.055);
  const faceCenter = gaussian2(x, y, 0, -0.045, 0.31, 0.39);
  const contrastBias = clamp01((0.42 - lum) * 1.7) * 0.35;
  return clamp01(Math.max(browEyes, nose * 0.92, mouth * 0.88, faceCenter * 0.68) + contrastBias);
}

function gaussian2(x, y, cx, cy, sx, sy) {
  const dx = (x - cx) / sx;
  const dy = (y - cy) / sy;
  return Math.exp(-0.5 * (dx * dx + dy * dy));
}

function hash2(x, y) {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
}
