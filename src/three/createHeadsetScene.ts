import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

export type HeadsetFinish = 'alabaster' | 'mineral-slate' | 'obsidian';
export type CameraPresetId = 'studio' | 'optics' | 'hygiene' | 'blueprint';

export interface HeadsetSceneOptions {
  transparentStage?: boolean;
  floatingMotion?: boolean;
  /** Starts in giant full-page front-3/4 hero close-up and zooms back smoothly via setHeroZoom(0..1) */
  doorwayHero?: boolean;
}

export interface HeadsetSceneController {
  setExplode: (amount: number) => void;
  setFinish: (finish: HeadsetFinish) => void;
  setCameraPreset: (preset: CameraPresetId) => void;
  setHeroZoom: (contentProgress: number) => void;
  triggerGateEntrance: (entered: boolean) => void;
  setAutoOrbit: (enabled: boolean) => void;
  setZoomEnabled: (enabled: boolean) => void;
  setStudioTheme: (backdropHex: number, floorHex: number) => void;
  resize: () => void;
  dispose: () => void;
}

interface FinishPalette {
  shell: number;
  frontPlate: number;
  strap: number;
  frameMetal: number;
  accent: number;
  cushion: number;
  brandText: number;
  roughness: number;
}

const FINISH_PALETTES: Record<HeadsetFinish, FinishPalette> = {
  alabaster: {
    shell: 0xf2f3f5,
    frontPlate: 0xf7f8fa,
    strap: 0xe6e8ec,
    frameMetal: 0xdce0e5,
    accent: 0x1f6a6e,
    cushion: 0x2b2d30,
    brandText: 0x0b0e0a,
    roughness: 0.34,
  },
  'mineral-slate': {
    shell: 0x7e827b,
    frontPlate: 0x898d86,
    strap: 0x5c6059,
    frameMetal: 0xb4b8b0,
    accent: 0xc5d0b1,
    cushion: 0x2a2c29,
    brandText: 0xf4f6f2,
    roughness: 0.32,
  },
  obsidian: {
    shell: 0x252724,
    frontPlate: 0x1e201e,
    strap: 0x1c1e1b,
    frameMetal: 0x565953,
    accent: 0xb7c4a2,
    cushion: 0x181917,
    brandText: 0xe8ede5,
    roughness: 0.3,
  },
};

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  studio: { pos: [2.85, 1.48, 3.15], target: [0, 0.88, -0.24] },
  optics: { pos: [0.52, 0.98, 2.58], target: [0, 0.9, 0.14] },
  hygiene: { pos: [-2.18, 1.24, -2.45], target: [0, 0.9, -0.34] },
  blueprint: { pos: [0.05, 4.05, 0.85], target: [0, 0.85, -0.32] },
};

// Shared ergonomic visor curvature parameters (real-world skull-wrap & nose bridge)
const VISOR_WRAP_K = 0.245; // horizontal wrap curvature z -= K * x^2
const VISOR_DOME_Y = 0.14; // vertical subtle glass curvature

// Pre-allocated scratch math helpers (Zero GC in animation loop)
const _scratchTargetPos = new THREE.Vector3();
const _scratchTargetLook = new THREE.Vector3();
const _scratchMatrix = new THREE.Matrix4();
const _scratchColor = new THREE.Color();
const _scratchScale = new THREE.Matrix4();

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/* ============================================================================
 * 1. PROCEDURAL PBR TEXTURE GENERATORS (ZERO EXTERNAL ASSET 404s)
 * ========================================================================== */

function createWarmTravertineTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  if (ctx && bCtx && rCtx) {
    ctx.fillStyle = '#47433B';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#C4C4C4';
    rCtx.fillRect(0, 0, size, size);

    // Organic travertine sedimentary strata
    for (let i = 0; i < 420; i++) {
      const y = (i * 1.43) % size;
      const h = 1 + (i % 4);
      const alpha = 0.04 + (i % 6) * 0.014;
      const light = i % 2 === 0;
      ctx.fillStyle = light
        ? `rgba(182, 172, 152, ${alpha})`
        : `rgba(38, 35, 30, ${alpha * 1.3})`;
      ctx.fillRect(0, y, size, h);

      bCtx.fillStyle = light
        ? `rgba(195, 195, 195, ${alpha * 1.6})`
        : `rgba(65, 65, 65, ${alpha * 1.8})`;
      bCtx.fillRect(0, y, size, h);

      rCtx.fillStyle = light
        ? `rgba(165, 165, 165, ${alpha * 1.8})`
        : `rgba(225, 225, 225, ${alpha * 1.5})`;
      rCtx.fillRect(0, y, size, h);
    }

    // Subtle limestone pores & mineral flecks
    for (let i = 0; i < 1600; i++) {
      const x = (i * 101.7) % size;
      const y = (i * 61.3) % size;
      const w = 1.4 + (i % 5) * 1.1;
      const h = 0.7 + (i % 2) * 0.6;
      const dark = i % 3 !== 0;
      ctx.fillStyle = dark
        ? 'rgba(26, 24, 20, 0.16)'
        : 'rgba(210, 200, 182, 0.09)';
      ctx.fillRect(x, y, w, h);

      bCtx.fillStyle = dark ? 'rgba(30, 30, 30, 0.28)' : 'rgba(215, 215, 215, 0.12)';
      bCtx.fillRect(x, y, w, h);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);
  bumpMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);
  roughnessMap.anisotropy = maxAnisotropy;

  return { map, bumpMap, roughnessMap };
}

function createRibbedKnitTextures(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  if (ctx && bCtx && rCtx) {
    ctx.fillStyle = '#E4E1DA';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#707070';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#DEDEDE';
    rCtx.fillRect(0, 0, size, size);

    // 3D-knitted rib channels (Vision Pro solo-knit tactile ribs)
    const ribs = 32;
    const ribWidth = size / ribs;
    for (let r = 0; r < ribs; r++) {
      const rx = r * ribWidth;
      const gradC = ctx.createLinearGradient(rx, 0, rx + ribWidth, 0);
      gradC.addColorStop(0.0, '#A8A49B');
      gradC.addColorStop(0.22, '#DFDCD4');
      gradC.addColorStop(0.5, '#F3F0EA');
      gradC.addColorStop(0.78, '#DFDCD4');
      gradC.addColorStop(1.0, '#A8A49B');
      ctx.fillStyle = gradC;
      ctx.fillRect(rx, 0, ribWidth, size);

      const gradB = bCtx.createLinearGradient(rx, 0, rx + ribWidth, 0);
      gradB.addColorStop(0.0, '#222222');
      gradB.addColorStop(0.25, '#BEBEBE');
      gradB.addColorStop(0.5, '#FFFFFF');
      gradB.addColorStop(0.75, '#BEBEBE');
      gradB.addColorStop(1.0, '#222222');
      bCtx.fillStyle = gradB;
      bCtx.fillRect(rx, 0, ribWidth, size);

      // Fine cross-stitch micro-loops inside every rib
      for (let y = 0; y < size; y += 6) {
        const stagger = (r % 2) * 3;
        ctx.fillStyle = 'rgba(72, 68, 60, 0.14)';
        ctx.fillRect(rx + 2, (y + stagger) % size, ribWidth - 4, 2);

        bCtx.fillStyle = 'rgba(40, 40, 40, 0.25)';
        bCtx.fillRect(rx + 2, (y + stagger) % size, ribWidth - 4, 2);
      }
    }

    // Fine textile yarn micro-noise
    for (let i = 0; i < 3600; i++) {
      const x = (i * 79.3) % size;
      const y = (i * 43.1) % size;
      const shade = 210 + ((i * 17) % 40) - 20;
      rCtx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
      rCtx.fillRect(x, y, 2, 2);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 1.5);
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 1.5);
  bumpMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3, 1.5);
  roughnessMap.anisotropy = maxAnisotropy;

  return { map, bumpMap, roughnessMap };
}

function createBreathableCushionTextures(maxAnisotropy: number): {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 256;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  if (bCtx && rCtx) {
    bCtx.fillStyle = '#8A8A8A';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#D8D8D8';
    rCtx.fillRect(0, 0, size, size);

    // Subtle micro-perforated medical mesh dimples
    const step = 8;
    for (let y = 0; y < size; y += step) {
      const offset = ((y / step) % 2) * (step / 2);
      for (let x = 0; x < size; x += step) {
        bCtx.fillStyle = '#4A4A4A';
        bCtx.beginPath();
        bCtx.arc(x + offset, y, 1.6, 0, Math.PI * 2);
        bCtx.fill();

        rCtx.fillStyle = '#F2F2F2';
        rCtx.beginPath();
        rCtx.arc(x + offset, y, 1.6, 0, Math.PI * 2);
        rCtx.fill();
      }
    }
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(14, 5);
  bumpMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(14, 5);
  roughnessMap.anisotropy = maxAnisotropy;

  return { bumpMap, roughnessMap };
}

function createBrushedMetalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#888888';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y++) {
      const v = 122 + ((y * 37) % 28) - 14;
      ctx.fillStyle = `rgb(${v}, ${v}, ${v})`;
      ctx.fillRect(0, y, size, 1);
    }
    for (let i = 0; i < 650; i++) {
      const y = (i * 19.7) % size;
      const x = (i * 53.3) % size;
      const len = 30 + (i % 70);
      const v = i % 2 === 0 ? 158 : 102;
      ctx.fillStyle = `rgba(${v}, ${v}, ${v}, 0.35)`;
      ctx.fillRect(x, y, len, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createMicroBeadRoughnessTexture(
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#A8A8A8';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 3200; i++) {
      const x = (i * 73.1) % size;
      const y = (i * 41.7) % size;
      const shade = 156 + ((i * 23) % 36) - 18;
      ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createPancakeLensTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.5);
    grad.addColorStop(0, '#222a2e');
    grad.addColorStop(0.45, '#192926');
    grad.addColorStop(0.75, '#251e31');
    grad.addColorStop(1, '#101413');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle concentric optical coating micro-rings
    for (let r = 14; r < size * 0.48; r += 6) {
      ctx.strokeStyle =
        r % 12 === 0 ? 'rgba(130, 210, 185, 0.08)' : 'rgba(155, 120, 220, 0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.06,
      size / 2,
      size / 2,
      size * 0.5
    );
    grad.addColorStop(0, 'rgba(10, 11, 9, 0.85)');
    grad.addColorStop(0.45, 'rgba(10, 11, 9, 0.42)');
    grad.addColorStop(1, 'rgba(10, 11, 9, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ============================================================================
 * 2. CUSTOM STUDIO SOFTBOX LIGHT-TENT ENVIRONMENT (FOR PHOTOREALISTIC GLASS)
 * ========================================================================== */

function createStudioEnvironmentTexture(
  renderer: THREE.WebGLRenderer
): THREE.WebGLRenderTarget {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x10282a);

  const envGeos: THREE.BufferGeometry[] = [];
  const envMats: THREE.Material[] = [];

  const addPanel = (
    w: number,
    h: number,
    color: number,
    pos: [number, number, number],
    lookAt: [number, number, number]
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.lookAt(...lookAt);
    envScene.add(mesh);
    envGeos.push(geo);
    envMats.push(mat);
  };

  // Large curved-feel studio overhead hero softbox (paints crisp highlight ribbon across curved visor glass)
  addPanel(14, 3.6, 0xfffaf0, [0, 7.5, 4.2], [0, 0, 0]);
  addPanel(12, 2.2, 0xf2f5ee, [0, 6.2, -5.5], [0, 0, 0]);

  // Left warm key strip softbox
  addPanel(2.8, 8.5, 0xffe9cf, [-8.5, 2.8, 5.2], [0, 0.5, 0]);
  // Right cool-sage studio fill strip
  addPanel(3.4, 7.5, 0xd8e6d4, [8.8, 2.5, 4.4], [0, 0.5, 0]);

  // Subtle front lower horizon bounce card for glass bevel definition
  addPanel(11, 1.4, 0x8e8b80, [0, -2.5, 8.5], [0, 0.8, 0]);
  // Rear rim kicker strip
  addPanel(9, 1.8, 0xe8efe0, [0, 4.5, -8.2], [0, 0.5, 0]);

  // Warm matte studio floor bounce
  addPanel(26, 26, 0x262822, [0, -6, 0], [0, 0, 0]);

  const target = pmremGenerator.fromScene(envScene, 0.032);
  envGeos.forEach((g) => g.dispose());
  envMats.forEach((m) => m.dispose());
  pmremGenerator.dispose();

  return target;
}

/* ============================================================================
 * 3. ERGONOMIC PARAMETRIC VR HARDWARE GEOMETRY BUILDERS
 * ========================================================================== */

/**
 * Evaluates a real-world ski-goggle / Vision-Pro visor silhouette at angle theta.
 * Includes authentic ergonomic nose-bridge arch along the lower center.
 */
function sampleErgonomicVisorPoint(
  theta: number,
  halfW: number,
  halfH: number,
  noseLift: number,
  noseSpread: number
): [number, number] {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  // Superellipse exponent ~3.3 yields crisp industrial rounded corners without boxy corners
  const exp = 0.62;
  const sx = Math.sign(c) * Math.pow(Math.abs(c), exp);
  const sy = Math.sign(s) * Math.pow(Math.abs(s), exp);

  // Subtle anatomical taper: slightly narrower at lower cheeks than upper brow
  const cheekTaper = sy < 0 ? 1 + sy * 0.045 : 1 + sy * 0.015;
  const x = sx * halfW * cheekTaper;
  let y = sy * halfH;

  // Subtle organic brow arch on upper rim
  if (sy > 0) {
    y += Math.pow(sy, 1.2) * 0.022 * Math.exp(-Math.pow(x / (halfW * 0.62), 2));
  }

  // Authentic ergonomic nasal bridge cutout on lower center edge
  if (sy < 0 && noseLift > 0) {
    const bottomWeight = Math.pow(-sy, 1.35);
    const noseBell = Math.exp(-Math.pow(x / noseSpread, 2));
    y += noseLift * bottomWeight * noseBell;
  }

  return [x, y];
}

/**
 * Computes front surface Z coordinate for the compound-curved laminated visor glass.
 */
function visorFrontZ(x: number, y: number, baseZ: number): number {
  return baseZ - VISOR_WRAP_K * x * x - VISOR_DOME_Y * y * y;
}

/**
 * Computes surface normal on the curved visor front surface for flush sensor alignment.
 */
function visorFrontNormal(x: number, y: number): THREE.Vector3 {
  // Surface z = f(x,y) => normal proportional to (-df/dx, -df/dy, 1)
  return new THREE.Vector3(
    2 * VISOR_WRAP_K * x,
    2 * VISOR_DOME_Y * y,
    1
  ).normalize();
}

/**
 * Builds a seamless compound-domed laminated glass visor using polar-ring topology
 * over the ergonomic goggle contour. Guarantees smooth, artifact-free studio reflections.
 */
function createCurvedVisorDomeGeometry(
  halfW: number,
  halfH: number,
  noseLift: number,
  noseSpread: number,
  baseZ: number,
  edgeLipDepth: number,
  angularSegs = 96,
  radialSegs = 22
): THREE.BufferGeometry {
  const ringCount = radialSegs + 1;
  const cols = angularSegs + 1;
  const vertCount = ringCount * cols;

  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  for (let r = 0; r < ringCount; r++) {
    const t = r / radialSegs; // 0 = center, 0.84 = outer face, 1.0 = rolled glass lip
    const radialScale = t <= 0.86 ? t / 0.86 : 1.0;
    const lipT = t > 0.86 ? (t - 0.86) / 0.14 : 0;
    // Smooth cosine quarter-round glass edge bevel
    const bevelScale =
      lipT > 0 ? 1.0 + Math.sin(lipT * Math.PI * 0.5) * 0.018 : 1.0;
    const lipRecess =
      lipT > 0 ? (1 - Math.cos(lipT * Math.PI * 0.5)) * edgeLipDepth : 0;

    for (let a = 0; a < cols; a++) {
      const u = a / angularSegs;
      const theta = u * Math.PI * 2;
      const [bx, by] = sampleErgonomicVisorPoint(
        theta,
        halfW,
        halfH,
        noseLift,
        noseSpread
      );

      // Center point sits slightly above y=0 so nasal arch curves cleanly underneath
      const cy = 0.02;
      const x = bx * radialScale * bevelScale;
      const y = cy + (by - cy) * radialScale * bevelScale;
      const z = visorFrontZ(x, y, baseZ) - lipRecess;

      const idx = r * cols + a;
      positions[idx * 3] = x;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = z;

      uvs[idx * 2] = x / (halfW * 2) + 0.5;
      uvs[idx * 2 + 1] = y / (halfH * 2) + 0.5;
    }
  }

  for (let r = 0; r < radialSegs; r++) {
    for (let a = 0; a < angularSegs; a++) {
      const i00 = r * cols + a;
      const i01 = r * cols + a + 1;
      const i10 = (r + 1) * cols + a;
      const i11 = (r + 1) * cols + a + 1;
      indices.push(i00, i10, i11);
      indices.push(i00, i11, i01);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a lofted curved tubular shell (used for CNC aluminum frame band, sculpted
 * ceramic rear housing, and contoured breathable ergonomic face gasket).
 */
interface LoftStation {
  scaleX: number;
  scaleY: number;
  zLocal: number; // local Z offset before skull-wrap bending
  wrapStrength?: number; // multiplier on VISOR_WRAP_K (default 1.0)
  noseScale?: number; // multiplier on noseLift (default 1.0)
}

function createErgonomicLoftGeometry(
  halfW: number,
  halfH: number,
  noseLift: number,
  noseSpread: number,
  stations: LoftStation[],
  angularSegs = 96,
  flipWinding = false
): THREE.BufferGeometry {
  const rows = stations.length;
  const cols = angularSegs + 1;
  const positions = new Float32Array(rows * cols * 3);
  const uvs = new Float32Array(rows * cols * 2);
  const indices: number[] = [];

  for (let r = 0; r < rows; r++) {
    const st = stations[r];
    const v = r / (rows - 1);
    const wrapMult = st.wrapStrength ?? 1.0;
    const noseMult = st.noseScale ?? 1.0;

    for (let a = 0; a < cols; a++) {
      const u = a / angularSegs;
      const theta = u * Math.PI * 2;
      const [x, y] = sampleErgonomicVisorPoint(
        theta,
        halfW * st.scaleX,
        halfH * st.scaleY,
        noseLift * noseMult,
        noseSpread
      );

      // Horizontal skull wrap + gentle subtle vertical contour
      const z =
        st.zLocal - VISOR_WRAP_K * wrapMult * x * x - 0.04 * y * y * wrapMult;

      const idx = r * cols + a;
      positions[idx * 3] = x;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = z;

      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;
    }
  }

  for (let r = 0; r < rows - 1; r++) {
    for (let a = 0; a < angularSegs; a++) {
      const i00 = r * cols + a;
      const i01 = r * cols + a + 1;
      const i10 = (r + 1) * cols + a;
      const i11 = (r + 1) * cols + a + 1;
      if (flipWinding) {
        indices.push(i00, i11, i10);
        indices.push(i00, i01, i11);
      } else {
        indices.push(i00, i10, i11);
        indices.push(i00, i11, i01);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sweeps a sculpted rounded-stadium / ergonomic airfoil ribbon along a 3D curve.
 * Eliminates the "cylindrical pipe" look and gives authentic industrial strap arms & knit bands.
 */
function createLoftedRibbonGeometry(
  curve: THREE.CatmullRomCurve3,
  widthFn: (t: number) => number,
  thicknessFn: (t: number) => number,
  upAxis: THREE.Vector3,
  lengthSegs = 48,
  crossSegs = 20,
  capEnds = true
): THREE.BufferGeometry {
  const frames = lengthSegs + 1;
  const cols = crossSegs + 1;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const tangent = new THREE.Vector3();
  const binormal = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const pt = new THREE.Vector3();

  for (let i = 0; i <= lengthSegs; i++) {
    const t = i / lengthSegs;
    curve.getPointAt(t, pt);
    curve.getTangentAt(t, tangent).normalize();

    // Stable twist-free Frenet-like frame aligned to desired upAxis
    binormal.crossVectors(tangent, upAxis);
    if (binormal.lengthSq() < 1e-5) {
      binormal.set(1, 0, 0);
    } else {
      binormal.normalize();
    }
    normal.crossVectors(binormal, tangent).normalize();

    const halfW = widthFn(t) * 0.5;
    const halfT = thicknessFn(t) * 0.5;

    for (let j = 0; j <= crossSegs; j++) {
      const s = j / crossSegs;
      const phi = s * Math.PI * 2;
      const cp = Math.cos(phi);
      const sp = Math.sin(phi);
      // Rounded stadium superellipse profile
      const lx = Math.sign(cp) * Math.pow(Math.abs(cp), 0.72) * halfT;
      const ly = Math.sign(sp) * Math.pow(Math.abs(sp), 0.65) * halfW;

      const vx = pt.x + binormal.x * lx + normal.x * ly;
      const vy = pt.y + binormal.y * lx + normal.y * ly;
      const vz = pt.z + binormal.z * lx + normal.z * ly;

      positions.push(vx, vy, vz);
      uvs.push(t * 2.5, s);
    }
  }

  for (let i = 0; i < lengthSegs; i++) {
    for (let j = 0; j < crossSegs; j++) {
      const i00 = i * cols + j;
      const i01 = i * cols + j + 1;
      const i10 = (i + 1) * cols + j;
      const i11 = (i + 1) * cols + j + 1;
      // Outward normal is T x N = +B at phi=0
      indices.push(i00, i10, i11);
      indices.push(i00, i11, i01);
    }
  }

  if (capEnds) {
    // Start cap (outward normal -T = B x N)
    const startCenterIdx = frames * cols;
    const p0 = curve.getPointAt(0);
    positions.push(p0.x, p0.y, p0.z);
    uvs.push(0, 0.5);
    for (let j = 0; j < crossSegs; j++) {
      indices.push(startCenterIdx, j, j + 1);
    }

    // End cap (outward normal +T = N x B)
    const endCenterIdx = startCenterIdx + 1;
    const p1 = curve.getPointAt(1);
    positions.push(p1.x, p1.y, p1.z);
    uvs.push(1, 0.5);
    const lastRing = lengthSegs * cols;
    for (let j = 0; j < crossSegs; j++) {
      indices.push(endCenterIdx, lastRing + j + 1, lastRing + j);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Helper for pill-shaped flush optical camera housing cutouts.
 * Supports both horizontal (width >= height) and vertical (height > width) pills
 * with exact arc-to-edge tangency and zero self-intersection.
 */
function createPillShape(width: number, height: number): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = width * 0.5;
  const hh = height * 0.5;

  if (height > width) {
    // Vertical capsule: semicircles centered on top and bottom
    const r = hw;
    const straightHalf = Math.max(0.0001, hh - r);
    shape.moveTo(r, -straightHalf);
    shape.lineTo(r, straightHalf);
    shape.absarc(0, straightHalf, r, 0, Math.PI, false);
    shape.lineTo(-r, -straightHalf);
    shape.absarc(0, -straightHalf, r, Math.PI, Math.PI * 2, false);
  } else {
    // Horizontal capsule: semicircles centered on left and right
    const r = hh;
    const straightHalf = Math.max(0.0001, hw - r);
    shape.moveTo(-straightHalf, -r);
    shape.lineTo(straightHalf, -r);
    shape.absarc(straightHalf, 0, r, -Math.PI / 2, Math.PI / 2, false);
    shape.lineTo(-straightHalf, r);
    shape.absarc(-straightHalf, 0, r, Math.PI / 2, (Math.PI * 3) / 2, false);
  }

  return shape;
}

/**
 * Generates a razor-sharp high-DPI transparent wordmark texture for "SattvikMinds"
 * rendered in pure white so the PBR material color can tint it cleanly per hardware finish.
 */
function createFrontBrandLogoTexture(
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 2048;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const drawLogo = () => {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#FFFFFF';

    const cy = h * 0.5;
    const label = 'SattvikMinds';
    const letterSpacing = 5.5;
    ctx.font =
      '700 162px "Manrope", "Inter", system-ui, -apple-system, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    let textWidth = 0;
    for (let i = 0; i < label.length; i++) {
      textWidth +=
        ctx.measureText(label[i]).width +
        (i < label.length - 1 ? letterSpacing : 0);
    }

    const iconHalfW = 58;
    const iconGap = 48;
    const totalLockupW = iconHalfW * 2 + iconGap + textWidth;
    const startX = (w - totalLockupW) * 0.5;

    // Crisp minimalist lotus-mind emblem to the left of the wordmark
    const cx = startX + iconHalfW;
    ctx.lineWidth = 10.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Center petal
    ctx.beginPath();
    ctx.moveTo(cx, cy - 56);
    ctx.quadraticCurveTo(cx + 34, cy - 8, cx, cy + 44);
    ctx.quadraticCurveTo(cx - 34, cy - 8, cx, cy - 56);
    ctx.stroke();

    // Left & right serene petals
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(cx + dir * 8, cy + 38);
      ctx.quadraticCurveTo(cx + dir * 60, cy + 22, cx + dir * 56, cy - 30);
      ctx.quadraticCurveTo(cx + dir * 22, cy - 14, cx + dir * 8, cy + 38);
      ctx.stroke();
    });

    // Ultra-crisp precision-kerned hardware wordmark: "SattvikMinds"
    let cursorX = startX + iconHalfW * 2 + iconGap;
    ctx.lineWidth = 2.2;
    for (let i = 0; i < label.length; i++) {
      const ch = label[i];
      ctx.fillText(ch, cursorX, cy + 5);
      ctx.strokeText(ch, cursorX, cy + 5);
      cursorX += ctx.measureText(ch).width + letterSpacing;
    }
  };

  drawLogo();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;

  // Re-render once webfont finishes loading so hardware lettering uses exact Manrope glyphs
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      drawLogo();
      tex.needsUpdate = true;
    });
  }

  return tex;
}

/**
 * Creates a smooth compound-curved surface patch conforming strictly to the outer
 * curvature of the front visor faceplate so branding wraps naturally with zero clipping.
 */
function createCurvedBrandPatchGeometry(
  patchWidth: number,
  patchHeight: number,
  centerY: number,
  baseZ: number,
  segX = 36,
  segY = 10
): THREE.BufferGeometry {
  const cols = segX + 1;
  const rows = segY + 1;
  const positions = new Float32Array(cols * rows * 3);
  const uvs = new Float32Array(cols * rows * 2);
  const indices: number[] = [];

  for (let r = 0; r < rows; r++) {
    const v = r / segY;
    const y = centerY + (v - 0.5) * patchHeight;
    for (let c = 0; c < cols; c++) {
      const u = c / segX;
      const x = (u - 0.5) * patchWidth;
      const z = visorFrontZ(x, y, baseZ) + 0.0038;

      const idx = r * cols + c;
      positions[idx * 3] = x;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = z;

      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;
    }
  }

  for (let r = 0; r < segY; r++) {
    for (let c = 0; c < segX; c++) {
      const i00 = r * cols + c;
      const i01 = r * cols + c + 1;
      const i10 = (r + 1) * cols + c;
      const i11 = (r + 1) * cols + c + 1;
      indices.push(i00, i01, i11);
      indices.push(i00, i11, i10);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/* ============================================================================
 * 4. MAIN INTERACTIVE 3D HARDWARE STUDIO SCENE
 * ========================================================================== */

export function createHeadsetScene(
  container: HTMLDivElement,
  onContextLost?: () => void,
  options?: HeadsetSceneOptions
): HeadsetSceneController {
  const transparentStage = Boolean(options?.transparentStage);
  const floatingMotion = Boolean(options?.floatingMotion);
  const doorwayHero = Boolean(options?.doorwayHero);
  const isSoftwareGl = detectSoftwareWebGL();
  const isMobileGpu =
    typeof window !== 'undefined' &&
    (window.innerWidth < 768 ||
      Boolean(window.matchMedia?.('(pointer: coarse)').matches));
  const useLightProfile = isSoftwareGl || isMobileGpu;
  const disposables: Array<{ dispose: () => void }> = [];

  const scene = new THREE.Scene();
  if (!transparentStage) {
    // Deep Clinical Navy studio (#16324F)
    scene.background = new THREE.Color(0x16324f);
    scene.fog = new THREE.FogExp2(0x16324f, 0.068);
  }

  const width = container.clientWidth || 800;
  const height = container.clientHeight || 520;
  const getFramedFov = (aspect: number) =>
    transparentStage && aspect < 1.18
      ? Math.min(47, 29 * (1.18 / Math.max(aspect, 0.65)))
      : transparentStage
        ? 29
        : aspect < 1.0
          ? 34
          : 30;

  const camera = new THREE.PerspectiveCamera(
    getFramedFov(width / height),
    width / height,
    0.1,
    45
  );
  if (doorwayHero) {
    // Iconic elevated front-right 3/4 pose matching reference screenshot, framed cleanly between Sattvik & Minds
    camera.position.set(3.05, 2.38, 2.9);
  } else if (transparentStage) {
    camera.position.set(3.05, 2.38, 2.9);
  } else {
    camera.position.set(...CAMERA_PRESETS.studio.pos);
  }

  const renderer = new THREE.WebGLRenderer({
    alpha: transparentStage,
    antialias: !useLightProfile,
    powerPreference: isMobileGpu ? 'default' : 'high-performance',
  });
  if (transparentStage) {
    renderer.setClearColor(0x000000, 0);
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = transparentStage ? 1.12 : 1.18;
  renderer.setPixelRatio(
    isSoftwareGl
      ? 1
      : Math.min(window.devicePixelRatio || 1, isMobileGpu ? 1.25 : 2)
  );
  let lastWidth = width;
  let lastHeight = height;
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = !useLightProfile && !transparentStage;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  container.appendChild(renderer.domElement);

  const handleContextLost = (e: Event) => {
    e.preventDefault();
    onContextLost?.();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

  // Custom Photographic Softbox Studio Environment Map
  const envTarget = createStudioEnvironmentTexture(renderer);
  scene.environment = envTarget.texture;
  disposables.push(envTarget);

  // Studio 3-Point + Softbox Lighting Rig
  const hemiLight = new THREE.HemisphereLight(0xf6f2e8, 0x24261f, 0.72);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff4e4, 2.35);
  keyLight.position.set(4.1, 5.8, 4.6);
  keyLight.castShadow = !useLightProfile && !transparentStage;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 16;
  keyLight.shadow.camera.left = -2.8;
  keyLight.shadow.camera.right = 2.8;
  keyLight.shadow.camera.top = 2.8;
  keyLight.shadow.camera.bottom = -2.8;
  keyLight.shadow.bias = -0.0003;
  keyLight.shadow.normalBias = 0.018;
  scene.add(keyLight);

  // Soft botanical sage-alabaster rim light to sculpt the curved silhouette & knit strap
  const rimLight = new THREE.DirectionalLight(0xd4e4dc, 1.55);
  rimLight.position.set(-4.4, 3.2, -3.5);
  scene.add(rimLight);

  // Subtle warm oat under-fill so nasal arch & pancake lenses stay warmly articulated
  const fillLight = new THREE.DirectionalLight(0xf2efe6, 0.68);
  fillLight.position.set(-2.6, 1.1, 3.4);
  scene.add(fillLight);

  if (!useLightProfile) {
    RectAreaLightUniformsLib.init();
    // Overhead hero softbox streak across curved laminated front visor
    const overheadSoftbox = new THREE.RectAreaLight(0xfdfbf7, 4.2, 4.0, 1.1);
    overheadSoftbox.position.set(0.3, 3.6, 1.9);
    overheadSoftbox.lookAt(0, 0.9, 0.15);
    scene.add(overheadSoftbox);

    // Side edge specular kicker for brushed CNC aluminum rim
    const sideSoftbox = new THREE.RectAreaLight(0xe6eee8, 2.6, 1.4, 3.2);
    sideSoftbox.position.set(-3.4, 1.5, 1.4);
    sideSoftbox.lookAt(0, 0.9, -0.1);
    scene.add(sideSoftbox);
  }

  // Procedural Surface Textures
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const travertine = createWarmTravertineTextures(maxAniso);
  const ribbedKnit = createRibbedKnitTextures(maxAniso);
  const cushionTex = createBreathableCushionTextures(maxAniso);
  const brushedMetalTex = createBrushedMetalTexture(maxAniso);
  const microBeadTex = createMicroBeadRoughnessTexture(maxAniso);
  const pancakeLensTex = createPancakeLensTexture(maxAniso);
  const brandLogoTex = createFrontBrandLogoTexture(maxAniso);
  const shadowTex = createContactShadowTexture();

  disposables.push(
    travertine.map,
    travertine.bumpMap,
    travertine.roughnessMap,
    ribbedKnit.map,
    ribbedKnit.bumpMap,
    ribbedKnit.roughnessMap,
    cushionTex.bumpMap,
    cushionTex.roughnessMap,
    brushedMetalTex,
    microBeadTex,
    pancakeLensTex,
    brandLogoTex,
    shadowTex
  );

  // =========================================================================
  // STUDIO FLOOR & ARCHITECTURAL WARM TRAVERTINE PLINTH (y = 0)
  // =========================================================================
  const studioFloorGeo = new THREE.PlaneGeometry(40, 40);
  const studioFloorMat = new THREE.MeshStandardMaterial({
    color: 0x0f2223,
    roughness: 0.94,
    metalness: 0.02,
  });
  const studioFloor = new THREE.Mesh(studioFloorGeo, studioFloorMat);
  studioFloor.rotation.x = -Math.PI / 2;
  studioFloor.position.y = 0;
  studioFloor.receiveShadow = true;
  studioFloor.visible = !transparentStage;
  scene.add(studioFloor);
  disposables.push(studioFloorGeo, studioFloorMat);

  // Honed Warm Limestone Display Pedestal (LatheGeometry grounded at y = 0)
  const plinthPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(1.52, 0.0),
    new THREE.Vector2(1.52, 0.055),
    new THREE.Vector2(1.36, 0.085),
    new THREE.Vector2(1.36, 0.195),
    new THREE.Vector2(1.3, 0.235),
    new THREE.Vector2(0.0, 0.235),
  ];
  const plinthGeo = new THREE.LatheGeometry(plinthPoints, 72);
  const plinthMat = new THREE.MeshStandardMaterial({
    map: travertine.map,
    bumpMap: travertine.bumpMap,
    bumpScale: 0.012,
    roughnessMap: travertine.roughnessMap,
    roughness: 0.82,
    metalness: 0.04,
  });
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.position.y = 0.005;
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  plinth.visible = !transparentStage;
  scene.add(plinth);
  disposables.push(plinthGeo, plinthMat);

  // Subtle recessed brushed champagne-brass inlay ring on pedestal top
  const inlayGeo = new THREE.TorusGeometry(1.19, 0.006, 12, 96);
  const inlayMat = new THREE.MeshStandardMaterial({
    color: 0xb7b29c,
    metalness: 0.88,
    roughness: 0.24,
  });
  const inlayRing = new THREE.Mesh(inlayGeo, inlayMat);
  inlayRing.rotation.x = Math.PI / 2;
  inlayRing.position.y = 0.242;
  inlayRing.visible = !transparentStage;
  scene.add(inlayRing);
  disposables.push(inlayGeo, inlayMat);

  // Instanced Precision Index Ticks around Pedestal Perimeter (48 fine marks)
  const tickGeo = new THREE.BoxGeometry(0.01, 0.005, 0.048);
  const tickMat = new THREE.MeshStandardMaterial({
    color: 0xa3cfd2,
    metalness: 0.82,
    roughness: 0.28,
  });
  const tickCount = 48;
  const tickRing = new THREE.InstancedMesh(tickGeo, tickMat, tickCount);
  for (let i = 0; i < tickCount; i++) {
    const angle = (i / tickCount) * Math.PI * 2;
    const radius = 1.12;
    const isMajor = i % 4 === 0;
    _scratchMatrix.makeRotationY(-angle);
    _scratchMatrix.setPosition(
      Math.cos(angle) * radius,
      0.244,
      Math.sin(angle) * radius
    );
    _scratchScale.makeScale(1, 1, isMajor ? 1.5 : 0.75);
    _scratchMatrix.multiply(_scratchScale);
    tickRing.setMatrixAt(i, _scratchMatrix);
    _scratchColor.setHex(isMajor ? 0xd8d2c0 : 0x6f7364);
    tickRing.setColorAt(i, _scratchColor);
  }
  tickRing.instanceMatrix.needsUpdate = true;
  if (tickRing.instanceColor) tickRing.instanceColor.needsUpdate = true;
  tickRing.computeBoundingSphere();
  tickRing.visible = !transparentStage;
  scene.add(tickRing);
  disposables.push(tickGeo, tickMat);

  // Soft Radial Contact Shadow directly on top of Pedestal under the Stand
  const contactGeo = new THREE.PlaneGeometry(2.15, 2.15);
  const contactMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.56,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const contactShadow = new THREE.Mesh(contactGeo, contactMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(0, 0.243, -0.22);
  contactShadow.visible = !transparentStage;
  scene.add(contactShadow);
  disposables.push(contactGeo, contactMat);

  // =========================================================================
  // PHYSICAL PBR HARDWARE MATERIALS
  // =========================================================================
  const initPal = FINISH_PALETTES.alabaster;

  // 1. Bead-blasted Matte Ceramic / Polymer Visor Enclosure
  const shellMat = new THREE.MeshPhysicalMaterial({
    color: initPal.shell,
    roughness: initPal.roughness,
    roughnessMap: microBeadTex,
    metalness: 0.04,
    clearcoat: 0.16,
    clearcoatRoughness: 0.45,
    envMapIntensity: 1.05,
  });

  // 2. CNC-Machined Brushed Anodized Aluminum / Titanium Chassis Frame
  const frameMetalMat = new THREE.MeshPhysicalMaterial({
    color: initPal.frameMetal,
    metalness: 0.94,
    roughness: 0.2,
    roughnessMap: brushedMetalTex,
    bumpMap: brushedMetalTex,
    bumpScale: 0.0025,
    anisotropy: 0.85,
    envMapIntensity: 1.35,
  });

  // 3. Meta Quest-Inspired Solid Satin-White Compound-Curved Front Faceplate
  const frontFaceplateMat = new THREE.MeshPhysicalMaterial({
    color: initPal.frontPlate,
    roughness: 0.3,
    roughnessMap: microBeadTex,
    metalness: 0.02,
    clearcoat: 0.28,
    clearcoatRoughness: 0.28,
    envMapIntensity: 1.1,
  });

  // 4. Glossy Optical Black Camera Pill Cover (contrasts crisply against white faceplate)
  const pillGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a0c0e,
    roughness: 0.04,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    ior: 1.52,
    envMapIntensity: 2.1,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
  });

  // 4b. Precision Matte Silkscreened Front "SattvikMinds" Wordmark (Zero Specular Washout)
  const brandDecalMat = new THREE.MeshStandardMaterial({
    color: initPal.brandText,
    map: brandLogoTex,
    transparent: true,
    roughness: 0.88,
    metalness: 0.0,
    envMapIntensity: 0.12,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });

  // 5. Matte Anodized Dark Cavity, Parting Seam & Vent Louvers
  const darkHousingMat = new THREE.MeshStandardMaterial({
    color: 0x151715,
    roughness: 0.68,
    metalness: 0.14,
  });

  // 5b. Clean Matte Anodized Sensor Pill Outer Bevel (eliminates harsh edge shimmer)
  const sensorBevelMat = new THREE.MeshStandardMaterial({
    color: 0x2a2d2b,
    roughness: 0.56,
    metalness: 0.32,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // 5c. Deep Matte Optical Recess Backing with Polygon Offset
  const sensorRecessMat = new THREE.MeshStandardMaterial({
    color: 0x111314,
    roughness: 0.82,
    metalness: 0.06,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  // 6. Camera Pod Gunmetal Micro-Rings
  const gunmetalMat = new THREE.MeshStandardMaterial({
    color: 0x3b3e3a,
    metalness: 0.72,
    roughness: 0.34,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  // 7. Multi-Element Sapphire Camera Lenses (with realistic AR blue-emerald glint & polygonOffset)
  const cameraLensMat = new THREE.MeshPhysicalMaterial({
    color: 0x05090a,
    roughness: 0.03,
    metalness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    iridescence: 0.88,
    iridescenceIOR: 1.38,
    iridescenceThicknessRange: [180, 380],
    envMapIntensity: 2.2,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });

  // 8. Signature Anodized Accent Metal (Knurled Crown / Lens Trim / Dial Accent)
  const accentMetalMat = new THREE.MeshStandardMaterial({
    color: initPal.accent,
    metalness: 0.78,
    roughness: 0.24,
  });

  // 9. Breathable Ergonomic Light-Seal Facial Cushion (Soft Fabric Sheen + Micro-Perforation)
  const cushionMat = new THREE.MeshPhysicalMaterial({
    color: initPal.cushion,
    roughness: 0.88,
    roughnessMap: cushionTex.roughnessMap,
    bumpMap: cushionTex.bumpMap,
    bumpScale: 0.008,
    metalness: 0.0,
    sheen: 0.65,
    sheenRoughness: 0.62,
    sheenColor: new THREE.Color(0x7c7a72),
  });

  // 10. Soft Matte-Black Silicone Nose Light-Blocker Baffle
  const siliconeBaffleMat = new THREE.MeshStandardMaterial({
    color: 0x181917,
    roughness: 0.76,
    metalness: 0.0,
  });

  // 11. 3D-Knitted Ribbed Rear Headband Textile
  const knitBandMat = new THREE.MeshPhysicalMaterial({
    color: initPal.strap,
    map: ribbedKnit.map,
    bumpMap: ribbedKnit.bumpMap,
    bumpScale: 0.018,
    roughnessMap: ribbedKnit.roughnessMap,
    roughness: 0.92,
    metalness: 0.0,
    sheen: 0.72,
    sheenRoughness: 0.7,
    sheenColor: new THREE.Color(0xf2efe8),
  });

  // 12. Multi-Coated Interior Pancake Optical Lenses (Dichroic Iridescent AR Coating)
  const pancakeLensMat = new THREE.MeshPhysicalMaterial({
    color: 0x1b2b27,
    map: pancakeLensTex,
    roughness: 0.03,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    iridescence: 0.95,
    iridescenceIOR: 1.36,
    iridescenceThicknessRange: [190, 440],
    envMapIntensity: 2.3,
  });

  // 13. Subtle Warm-White Static Status LED Jewel
  const ledJewelMat = new THREE.MeshStandardMaterial({
    color: 0xf4f0e4,
    emissive: 0xe6e1cc,
    emissiveIntensity: 0.95,
    roughness: 0.15,
  });

  // 14. Matte Bead-Blasted Stand Titanium
  const standMat = new THREE.MeshStandardMaterial({
    color: 0x3b3e38,
    metalness: 0.78,
    roughness: 0.34,
  });

  disposables.push(
    shellMat,
    frameMetalMat,
    frontFaceplateMat,
    pillGlassMat,
    brandDecalMat,
    darkHousingMat,
    sensorBevelMat,
    sensorRecessMat,
    gunmetalMat,
    cameraLensMat,
    accentMetalMat,
    cushionMat,
    siliconeBaffleMat,
    knitBandMat,
    pancakeLensMat,
    ledJewelMat,
    standMat
  );

  // =========================================================================
  // REAL-WORLD ERGONOMIC STANDALONE VR HEADSET ASSEMBLY
  // =========================================================================
  const headsetRoot = new THREE.Group();
  // Grounded naturally onto the sculpted display cradle (no disconnected hovering)
  headsetRoot.position.set(0, 0.94, 0.16);
  if (doorwayHero) {
    // Poised near-level front-3/4 angle so "SattvikMinds" is crystal clear right through the exit gate
    headsetRoot.rotation.set(-0.07, 0.02, -0.05);
  } else if (transparentStage) {
    // Refined sculptural 3/4 tilt keeping "SattvikMinds" crisp and legible
    headsetRoot.rotation.set(-0.14, 0.04, -0.11);
  } else {
    // Subtle confident industrial presentation tilt (nose slightly lifted ~4 deg)
    headsetRoot.rotation.x = -0.065;
  }
  scene.add(headsetRoot);

  // 5 Explodable Sub-Assemblies (preserves full interactive Exploded View slider)
  const frontFasciaGroup = new THREE.Group();
  const visorCoreGroup = new THREE.Group();
  const pancakeOpticsGroup = new THREE.Group();
  const hygieneCushionGroup = new THREE.Group();
  const strapAssemblyGroup = new THREE.Group();

  headsetRoot.add(
    frontFasciaGroup,
    visorCoreGroup,
    pancakeOpticsGroup,
    hygieneCushionGroup,
    strapAssemblyGroup
  );

  // Shared Visor Dimensions (authentic real-world VR goggle aspect ratio ~2.05:1)
  const HALF_W = 0.78;
  const HALF_H = 0.375;
  const NOSE_LIFT = 0.115;
  const NOSE_SPREAD = 0.21;

  // -------------------------------------------------------------------------
  // A. FRONT FASCIA GROUP: Pure Meta Quest White Curved Faceplate + Flush
  //    Glossy-Black Triple Sensor Pills + Curved "SattvikMinds" Branding
  // -------------------------------------------------------------------------
  // 1. Solid Compound-Curved Meta Quest White Front Faceplate
  const frontFaceplateGeo = createCurvedVisorDomeGeometry(
    HALF_W * 0.985,
    HALF_H * 0.975,
    NOSE_LIFT * 0.96,
    NOSE_SPREAD,
    0.278,
    0.056,
    96,
    24
  );
  const frontFaceplateMesh = new THREE.Mesh(
    frontFaceplateGeo,
    frontFaceplateMat
  );
  frontFaceplateMesh.castShadow = true;
  frontFaceplateMesh.receiveShadow = true;
  frontFasciaGroup.add(frontFaceplateMesh);
  disposables.push(frontFaceplateGeo);

  // 2. Hairline Precision Parting Groove around Front Faceplate Perimeter
  const partingSeamGeo = createErgonomicLoftGeometry(
    HALF_W,
    HALF_H,
    NOSE_LIFT,
    NOSE_SPREAD,
    [
      { scaleX: 0.992, scaleY: 0.984, zLocal: 0.228, noseScale: 0.96 },
      { scaleX: 0.994, scaleY: 0.986, zLocal: 0.218, noseScale: 0.97 },
    ],
    96,
    false
  );
  const partingSeamMesh = new THREE.Mesh(partingSeamGeo, darkHousingMat);
  frontFasciaGroup.add(partingSeamMesh);
  disposables.push(partingSeamGeo);

  // 3. Curved Front "SattvikMinds" High-DPI Wordmark generously proportioned across upper visor brow
  const brandPatchGeo = createCurvedBrandPatchGeometry(
    0.84,
    0.18,
    0.228,
    0.278,
    44,
    12
  );
  const brandPatchMesh = new THREE.Mesh(brandPatchGeo, brandDecalMat);
  brandPatchMesh.renderOrder = 2;
  frontFasciaGroup.add(brandPatchMesh);
  disposables.push(brandPatchGeo);

  // 4. Iconic Meta Quest 3 Style Flush Matte-Bevel Triple Sensor Pills
  // Exact vertical pill shapes + monotonic Z separation (+0.008 lens disc offset) + polygonOffset
  const pillOuterShape = createPillShape(0.126, 0.226);
  const pillInnerShape = createPillShape(0.112, 0.212);

  const pillFrameGeo = new THREE.ExtrudeGeometry(pillOuterShape, {
    depth: 0.01,
    bevelEnabled: true,
    bevelThickness: 0.0022,
    bevelSize: 0.002,
    bevelSegments: 3,
    curveSegments: 28,
  });
  pillFrameGeo.center();

  const pillBackingGeo = new THREE.ExtrudeGeometry(pillInnerShape, {
    depth: 0.005,
    bevelEnabled: true,
    bevelThickness: 0.0012,
    bevelSize: 0.001,
    bevelSegments: 2,
    curveSegments: 28,
  });
  pillBackingGeo.center();

  const pillCoverGeo = new THREE.ExtrudeGeometry(pillInnerShape, {
    depth: 0.0018,
    bevelEnabled: true,
    bevelThickness: 0.001,
    bevelSize: 0.0008,
    bevelSegments: 2,
    curveSegments: 28,
  });
  pillCoverGeo.center();

  const camRingProfile = [
    new THREE.Vector2(0.024, 0.0),
    new THREE.Vector2(0.035, 0.0),
    new THREE.Vector2(0.035, 0.006),
    new THREE.Vector2(0.03, 0.0085),
    new THREE.Vector2(0.024, 0.006),
  ];
  const camRingGeo = new THREE.LatheGeometry(camRingProfile, 32);
  const camGlassGeo = new THREE.CylinderGeometry(0.023, 0.023, 0.004, 28);
  const microSensorGeo = new THREE.CylinderGeometry(0.016, 0.018, 0.008, 24);
  const microGlassGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.0036, 24);

  disposables.push(
    pillFrameGeo,
    pillBackingGeo,
    pillCoverGeo,
    camRingGeo,
    camGlassGeo,
    microSensorGeo,
    microGlassGeo
  );

  // Helper to mount sensor pills cleanly proud of the curved white faceplate
  const mountSensorOnFront = (
    x: number,
    y: number,
    zExtra: number,
    pod: THREE.Object3D
  ) => {
    const zSurf = visorFrontZ(x, y, 0.278) + zExtra;
    const n = visorFrontNormal(x, y);
    pod.position.set(x, y, zSurf);
    pod.lookAt(x + n.x, y + n.y, zSurf + n.z);
    frontFasciaGroup.add(pod);
  };

  // Twin Left & Right Vertical Matte-Bevel Dual-Camera Pills (RGB Passthrough + SLAM)
  [-0.34, 0.34].forEach((sx) => {
    const pod = new THREE.Group();

    const ringOutline = new THREE.Mesh(pillFrameGeo, sensorBevelMat);
    ringOutline.position.z = 0;
    pod.add(ringOutline);

    const backing = new THREE.Mesh(pillBackingGeo, sensorRecessMat);
    backing.position.z = 0.0055;
    pod.add(backing);

    [0.048, -0.048].forEach((ly, idx) => {
      const barrel = new THREE.Mesh(camRingGeo, gunmetalMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(0, ly, 0.0095);
      if (idx === 1) barrel.scale.set(0.84, 1, 0.84);
      pod.add(barrel);

      // Clean +0.008 forward Z separation for optical lens disc to eliminate z-fighting
      const glass = new THREE.Mesh(camGlassGeo, cameraLensMat);
      glass.rotation.x = Math.PI / 2;
      glass.scale.set(idx === 1 ? 0.82 : 1, 1, idx === 1 ? 0.82 : 1);
      glass.position.set(0, ly, 0.0175);
      pod.add(glass);
    });

    const pillCover = new THREE.Mesh(pillCoverGeo, pillGlassMat);
    pillCover.position.z = 0.0235;
    pillCover.renderOrder = 3;
    pod.add(pillCover);

    mountSensorOnFront(sx, -0.025, 0.008, pod);
  });

  // Center Vertical Matte-Bevel Depth / ToF Sensor Pill
  {
    const centerPod = new THREE.Group();

    const ringOutline = new THREE.Mesh(pillFrameGeo, sensorBevelMat);
    ringOutline.scale.set(0.92, 0.86, 1);
    ringOutline.position.z = 0;
    centerPod.add(ringOutline);

    const backing = new THREE.Mesh(pillBackingGeo, sensorRecessMat);
    backing.scale.set(0.92, 0.86, 1);
    backing.position.z = 0.0055;
    centerPod.add(backing);

    const tofEmitter = new THREE.Mesh(microSensorGeo, gunmetalMat);
    tofEmitter.rotation.x = Math.PI / 2;
    tofEmitter.position.set(0, 0.04, 0.0105);
    centerPod.add(tofEmitter);

    // Clean +0.008 forward Z separation for ToF optical lens disc
    const tofGlass = new THREE.Mesh(microGlassGeo, cameraLensMat);
    tofGlass.rotation.x = Math.PI / 2;
    tofGlass.position.set(0, 0.04, 0.0185);
    centerPod.add(tofGlass);

    const irDot = new THREE.Mesh(microGlassGeo, cameraLensMat);
    irDot.rotation.x = Math.PI / 2;
    irDot.scale.set(0.76, 1, 0.76);
    irDot.position.set(0, -0.036, 0.0175);
    centerPod.add(irDot);

    const pillCover = new THREE.Mesh(pillCoverGeo, pillGlassMat);
    pillCover.scale.set(0.92, 0.86, 1);
    pillCover.position.z = 0.023;
    pillCover.renderOrder = 3;
    centerPod.add(pillCover);

    mountSensorOnFront(0, -0.025, 0.008, centerPod);
  }

  // Two Subtle Lower-Outer Corner 6-DOF Hand-Tracking Micro-Cameras
  [-0.59, 0.59].forEach((cx) => {
    const cornerCam = new THREE.Group();
    const bezel = new THREE.Mesh(microSensorGeo, sensorBevelMat);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.z = 0.002;
    cornerCam.add(bezel);

    const glass = new THREE.Mesh(microGlassGeo, cameraLensMat);
    glass.rotation.x = Math.PI / 2;
    glass.scale.set(0.88, 1, 0.88);
    glass.position.z = 0.01;
    cornerCam.add(glass);

    mountSensorOnFront(cx, -0.155, 0.008, cornerCam);
  });

  // -------------------------------------------------------------------------
  // B. VISOR CORE GROUP: CNC Brushed Aluminum Perimeter Frame + Sculpted
  //    Ceramic Rear Shell + Thermal Micro-Vents + Tactile Controls & Ports
  // -------------------------------------------------------------------------
  // 1. CNC-Machined Brushed Aluminum Mid-Frame Ring (sits flush around glass lip)
  const cncFrameGeo = createErgonomicLoftGeometry(
    HALF_W,
    HALF_H,
    NOSE_LIFT,
    NOSE_SPREAD,
    [
      { scaleX: 0.985, scaleY: 0.975, zLocal: 0.228, noseScale: 0.96 },
      { scaleX: 1.015, scaleY: 1.012, zLocal: 0.214, noseScale: 0.98 },
      { scaleX: 1.022, scaleY: 1.02, zLocal: 0.168, noseScale: 1.0 },
      { scaleX: 1.014, scaleY: 1.012, zLocal: 0.142, noseScale: 1.0 },
    ],
    96,
    false
  );
  const cncFrameMesh = new THREE.Mesh(cncFrameGeo, frameMetalMat);
  cncFrameMesh.castShadow = true;
  cncFrameMesh.receiveShadow = true;
  visorCoreGroup.add(cncFrameMesh);
  disposables.push(cncFrameGeo);

  // 2. Sculpted Matte Ceramic Rear Visor Enclosure (tapers ergonomically back)
  const rearShellGeo = createErgonomicLoftGeometry(
    HALF_W,
    HALF_H,
    NOSE_LIFT,
    NOSE_SPREAD,
    [
      { scaleX: 1.014, scaleY: 1.012, zLocal: 0.145, noseScale: 1.0 },
      { scaleX: 1.018, scaleY: 1.016, zLocal: 0.08, noseScale: 1.0 },
      { scaleX: 1.006, scaleY: 1.0, zLocal: -0.02, noseScale: 1.0 },
      { scaleX: 0.985, scaleY: 0.978, zLocal: -0.125, noseScale: 1.0 },
      { scaleX: 0.952, scaleY: 0.945, zLocal: -0.185, noseScale: 1.0 },
      // Inner recessed optical shroud lip (gives authentic hollow rear cavity)
      { scaleX: 0.875, scaleY: 0.855, zLocal: -0.185, noseScale: 0.95 },
      { scaleX: 0.855, scaleY: 0.82, zLocal: -0.06, noseScale: 0.88 },
    ],
    96,
    false
  );
  const rearShellMesh = new THREE.Mesh(rearShellGeo, shellMat);
  rearShellMesh.castShadow = true;
  rearShellMesh.receiveShadow = true;
  visorCoreGroup.add(rearShellMesh);
  disposables.push(rearShellGeo);

  // 3. Dark Recessed Interior Optical Bulkhead Plate (closes rear optical chamber)
  const bulkheadGeo = createCurvedVisorDomeGeometry(
    HALF_W * 0.86,
    HALF_H * 0.83,
    NOSE_LIFT * 0.86,
    NOSE_SPREAD,
    -0.058,
    0.015,
    64,
    10
  );
  // Flip normal direction so it faces toward the user (-Z)
  bulkheadGeo.scale(1, 1, 1);
  const bulkheadMat = darkHousingMat.clone();
  bulkheadMat.side = THREE.DoubleSide;
  const bulkheadMesh = new THREE.Mesh(bulkheadGeo, bulkheadMat);
  visorCoreGroup.add(bulkheadMesh);
  disposables.push(bulkheadGeo, bulkheadMat);

  // 4. Instanced Thermal Micro-Vent Slots along Top Brow & Bottom Rim (28 vents)
  const ventGeo = new THREE.BoxGeometry(0.026, 0.008, 0.048);
  const ventCount = 28;
  const ventMesh = new THREE.InstancedMesh(ventGeo, darkHousingMat, ventCount);
  let vIdx = 0;
  // 16 top cooling vents along forehead curve
  for (let i = 0; i < 16; i++) {
    const frac = (i / 15) * 2 - 1; // -1 to 1
    const vx = frac * 0.44;
    const vy = HALF_H * 1.015 + 0.018 * Math.exp(-Math.pow(vx / 0.48, 2));
    const vz = 0.165 - VISOR_WRAP_K * vx * vx;
    const yaw = Math.atan(2 * VISOR_WRAP_K * vx);
    _scratchMatrix.makeRotationY(-yaw);
    _scratchMatrix.setPosition(vx, vy, vz);
    ventMesh.setMatrixAt(vIdx++, _scratchMatrix);
  }
  // 12 bottom intake vents split left & right of nasal arch
  for (let side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const vx = side * (0.24 + i * 0.056);
      const vy = -HALF_H * 0.99;
      const vz = 0.14 - VISOR_WRAP_K * vx * vx;
      const yaw = Math.atan(2 * VISOR_WRAP_K * vx);
      _scratchMatrix.makeRotationY(-yaw);
      _scratchMatrix.setPosition(vx, vy, vz);
      ventMesh.setMatrixAt(vIdx++, _scratchMatrix);
    }
  }
  ventMesh.instanceMatrix.needsUpdate = true;
  visorCoreGroup.add(ventMesh);
  disposables.push(ventGeo);

  // 5. Real-World Hardware Controls: Top-Right Immersion Crown + Top-Left Capture Button + Volume Rocker
  // Top-Right Precision Knurled Immersion Dial (Vision Pro style)
  {
    const crownGroup = new THREE.Group();
    const cx = 0.56;
    const cy = HALF_H * 0.965;
    const cz = 0.12 - VISOR_WRAP_K * cx * cx;
    crownGroup.position.set(cx, cy, cz);
    crownGroup.rotation.z = -0.26;

    const collarGeo = new THREE.CylinderGeometry(0.056, 0.062, 0.022, 32);
    const dialGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.036, 32);
    const capGeo = new THREE.CylinderGeometry(0.038, 0.038, 0.008, 28);
    disposables.push(collarGeo, dialGeo, capGeo);

    crownGroup.add(new THREE.Mesh(collarGeo, darkHousingMat));
    const dial = new THREE.Mesh(dialGeo, frameMetalMat);
    dial.position.y = 0.018;
    crownGroup.add(dial);

    const cap = new THREE.Mesh(capGeo, accentMetalMat);
    cap.position.y = 0.036;
    crownGroup.add(cap);

    visorCoreGroup.add(crownGroup);
  }

  // Top-Left Flush Concave Action / Power Button
  {
    const btnGroup = new THREE.Group();
    const bx = -0.55;
    const by = HALF_H * 0.965;
    const bz = 0.12 - VISOR_WRAP_K * bx * bx;
    btnGroup.position.set(bx, by, bz);
    btnGroup.rotation.z = 0.25;

    const pillBtnGeo = new THREE.CapsuleGeometry(0.022, 0.052, 8, 16);
    pillBtnGeo.rotateZ(Math.PI / 2);
    const btnMesh = new THREE.Mesh(pillBtnGeo, frameMetalMat);
    btnMesh.scale.set(1, 0.55, 0.85);
    btnGroup.add(btnMesh);
    visorCoreGroup.add(btnGroup);
    disposables.push(pillBtnGeo);
  }

  // Bottom-Right Tactile Volume Rocker
  {
    const rockerGeo = new THREE.CapsuleGeometry(0.013, 0.11, 6, 12);
    rockerGeo.rotateZ(Math.PI / 2);
    const rocker = new THREE.Mesh(rockerGeo, frameMetalMat);
    const rx = 0.44;
    rocker.position.set(rx, -HALF_H * 0.99, 0.01 - VISOR_WRAP_K * rx * rx);
    rocker.rotation.y = -0.22;
    visorCoreGroup.add(rocker);
    disposables.push(rockerGeo);
  }

  // -------------------------------------------------------------------------
  // C. PANCAKE OPTICS GROUP: Dual Recessed Multi-Coated Pancake Lenses +
  //    Anodized Focus Rings + Center IR Proximity Sensor & IPD Track
  // -------------------------------------------------------------------------
  const lensBarrelProfile = [
    new THREE.Vector2(0.168, 0.0),
    new THREE.Vector2(0.215, 0.0),
    new THREE.Vector2(0.218, 0.055),
    new THREE.Vector2(0.205, 0.072),
    new THREE.Vector2(0.184, 0.072),
    new THREE.Vector2(0.175, 0.048),
  ];
  const lensBarrelGeo = new THREE.LatheGeometry(lensBarrelProfile, 44);
  const lensTrimGeo = new THREE.TorusGeometry(0.194, 0.0085, 14, 48);
  const pancakeGlassGeo = new THREE.SphereGeometry(
    0.26,
    36,
    20,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.24
  );
  disposables.push(lensBarrelGeo, lensTrimGeo, pancakeGlassGeo);

  [-0.295, 0.295].forEach((lx) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(lx, 0.015, -0.145);
    // Subtle optical toe-in matching real binocular convergence
    eyeGroup.rotation.y = lx > 0 ? -0.06 : 0.06;

    const barrel = new THREE.Mesh(lensBarrelGeo, darkHousingMat);
    barrel.rotation.x = -Math.PI / 2;
    eyeGroup.add(barrel);

    const trim = new THREE.Mesh(lensTrimGeo, accentMetalMat);
    trim.position.z = -0.066;
    eyeGroup.add(trim);

    const glass = new THREE.Mesh(pancakeGlassGeo, pancakeLensMat);
    glass.rotation.x = -Math.PI / 2;
    glass.position.z = 0.195;
    eyeGroup.add(glass);

    pancakeOpticsGroup.add(eyeGroup);
  });

  // Center IR Proximity Sensor & Subtle IPD Adjustment Track between the Lenses
  const ipdTrackGeo = new THREE.BoxGeometry(0.15, 0.022, 0.016);
  const ipdTrack = new THREE.Mesh(ipdTrackGeo, gunmetalMat);
  ipdTrack.position.set(0, 0.125, -0.115);
  pancakeOpticsGroup.add(ipdTrack);

  const proxGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.018, 22);
  proxGeo.rotateX(Math.PI / 2);
  const proxSensor = new THREE.Mesh(proxGeo, cameraLensMat);
  proxSensor.position.set(0, 0.125, -0.122);
  pancakeOpticsGroup.add(proxSensor);
  disposables.push(ipdTrackGeo, proxGeo);

  // -------------------------------------------------------------------------
  // D. ERGONOMIC FACIAL INTERFACE GROUP: Contoured Breathable Light-Seal
  //    Gasket + Soft Black Silicone Nose Light-Blocker Baffles
  // -------------------------------------------------------------------------
  // Sculpted hollow contoured light-seal cushion wrapping smoothly around skull & nose
  const cushionGeo = createErgonomicLoftGeometry(
    HALF_W,
    HALF_H,
    NOSE_LIFT,
    NOSE_SPREAD,
    [
      // Magnetic docking collar (meets visor cleanly)
      { scaleX: 0.94, scaleY: 0.93, zLocal: -0.175, wrapStrength: 1.0, noseScale: 1.0 },
      // Outer light-seal flared fabric skirt
      { scaleX: 0.965, scaleY: 0.955, zLocal: -0.255, wrapStrength: 1.12, noseScale: 1.04 },
      { scaleX: 0.955, scaleY: 0.945, zLocal: -0.345, wrapStrength: 1.28, noseScale: 1.08 },
      // Plush rounded face-contact rim
      { scaleX: 0.92, scaleY: 0.895, zLocal: -0.395, wrapStrength: 1.36, noseScale: 1.1 },
      { scaleX: 0.865, scaleY: 0.815, zLocal: -0.405, wrapStrength: 1.35, noseScale: 1.08 },
      { scaleX: 0.815, scaleY: 0.745, zLocal: -0.365, wrapStrength: 1.24, noseScale: 1.02 },
      // Inner soft return wall back into optical bay
      { scaleX: 0.825, scaleY: 0.76, zLocal: -0.24, wrapStrength: 1.05, noseScale: 0.94 },
      { scaleX: 0.87, scaleY: 0.84, zLocal: -0.175, wrapStrength: 1.0, noseScale: 0.94 },
    ],
    96,
    false
  );
  const cushionMesh = new THREE.Mesh(cushionGeo, cushionMat);
  cushionMesh.castShadow = true;
  cushionMesh.receiveShadow = true;
  hygieneCushionGroup.add(cushionMesh);
  disposables.push(cushionGeo);

  // Subtle magnetic clip-in perimeter trim ring between visor & cushion
  const magnetRingGeo = createErgonomicLoftGeometry(
    HALF_W,
    HALF_H,
    NOSE_LIFT,
    NOSE_SPREAD,
    [
      { scaleX: 0.952, scaleY: 0.942, zLocal: -0.172, noseScale: 1.0 },
      { scaleX: 0.956, scaleY: 0.946, zLocal: -0.194, noseScale: 1.0 },
    ],
    84,
    false
  );
  const magnetRingMesh = new THREE.Mesh(magnetRingGeo, darkHousingMat);
  hygieneCushionGroup.add(magnetRingMesh);
  disposables.push(magnetRingGeo);

  // Twin Soft Black Silicone Nose Light-Blocker Flaps (authentic real-world VR detail)
  const noseFlapGeo = new THREE.PlaneGeometry(0.115, 0.085, 8, 6);
  const nfPos = noseFlapGeo.attributes.position;
  for (let i = 0; i < nfPos.count; i++) {
    const x = nfPos.getX(i);
    const y = nfPos.getY(i);
    // Gentle organic cup curve
    nfPos.setZ(i, -0.022 * Math.cos((x / 0.06) * 1.2) - 0.012 * y);
  }
  noseFlapGeo.computeVertexNormals();
  const flapMat = siliconeBaffleMat.clone();
  flapMat.side = THREE.DoubleSide;

  [-1, 1].forEach((side) => {
    const flap = new THREE.Mesh(noseFlapGeo, flapMat);
    flap.position.set(side * 0.072, -0.235, -0.275);
    flap.rotation.set(0.32, side * -0.42, side * 0.28);
    hygieneCushionGroup.add(flap);
  });
  disposables.push(noseFlapGeo, flapMat);

  // -------------------------------------------------------------------------
  // E. SCULPTED ARTICULATED SIDE ARMS + 3D-KNITTED RIBBED HEADBAND + KNURLED DIAL
  // -------------------------------------------------------------------------
  const worldUp = new THREE.Vector3(0, 1, 0);

  // 1. Flush CNC Aluminum Temple Pivot Mounts & Sculpted Flat-Ribbon Audio Arms
  const pivotGeo = new THREE.CylinderGeometry(0.062, 0.068, 0.052, 28);
  const speakerDotGeo = new THREE.CylinderGeometry(0.0042, 0.0042, 0.006, 8);
  const usbcOuterGeo = new THREE.CapsuleGeometry(0.011, 0.032, 6, 12);
  usbcOuterGeo.rotateX(Math.PI / 2);
  const ledGeo = new THREE.SphereGeometry(0.0085, 14, 10);
  disposables.push(pivotGeo, speakerDotGeo, usbcOuterGeo, ledGeo);

  [-1, 1].forEach((side) => {
    const pivotZ = -0.055 - VISOR_WRAP_K * HALF_W * HALF_W;

    // Anodized CNC pivot housing flush on visor temple
    const pivot = new THREE.Mesh(pivotGeo, frameMetalMat);
    pivot.rotation.z = Math.PI / 2;
    pivot.position.set(side * (HALF_W + 0.012), 0.02, pivotZ);
    visorCoreGroup.add(pivot);

    // Sculpted flat-ribbon rigid audio temple arm (sweeps back past ears)
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * (HALF_W + 0.02), 0.02, pivotZ - 0.01),
      new THREE.Vector3(side * (HALF_W + 0.065), 0.032, -0.44),
      new THREE.Vector3(side * (HALF_W + 0.052), 0.045, -0.78),
      new THREE.Vector3(side * (HALF_W - 0.015), 0.06, -1.02),
    ]);

    const armGeo = createLoftedRibbonGeometry(
      armCurve,
      // Tapered ergonomic industrial profile: fuller around audio chamber, sleek at hinge
      (t) => 0.135 + Math.sin(t * Math.PI) * 0.045,
      (t) => 0.046 + Math.sin(t * Math.PI * 0.85) * 0.014,
      worldUp,
      36,
      18,
      true
    );
    const armMesh = new THREE.Mesh(armGeo, shellMat);
    armMesh.castShadow = true;
    armMesh.receiveShadow = true;
    strapAssemblyGroup.add(armMesh);
    disposables.push(armGeo);

    // Brushed titanium strap-connector clasp at rear tip of rigid arm
    const claspCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * (HALF_W - 0.005), 0.058, -0.96),
      new THREE.Vector3(side * (HALF_W - 0.045), 0.064, -1.08),
    ]);
    const claspGeo = createLoftedRibbonGeometry(
      claspCurve,
      () => 0.155,
      () => 0.052,
      worldUp,
      10,
      16,
      true
    );
    const claspMesh = new THREE.Mesh(claspGeo, frameMetalMat);
    claspMesh.castShadow = true;
    strapAssemblyGroup.add(claspMesh);
    disposables.push(claspGeo);

    // Spatial Audio Acoustic Speaker Micro-Perforation Grille on outer-lower arm
    const grilleGroup = new THREE.Group();
    grilleGroup.position.set(side * (HALF_W + 0.088), 0.025, -0.58);
    grilleGroup.rotation.y = side * -0.05;
    const dotCount = 12;
    const dots = new THREE.InstancedMesh(speakerDotGeo, darkHousingMat, dotCount);
    let dIdx = 0;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 6; col++) {
        _scratchMatrix.makeRotationZ(Math.PI / 2);
        _scratchMatrix.setPosition(
          0,
          (row - 0.5) * 0.018,
          (col - 2.5) * 0.017
        );
        dots.setMatrixAt(dIdx++, _scratchMatrix);
      }
    }
    dots.instanceMatrix.needsUpdate = true;
    grilleGroup.add(dots);
    strapAssemblyGroup.add(grilleGroup);

    // Left Arm Real-World USB-C Charging Port Recess & Subtle Status LED Jewel
    if (side === -1) {
      const usbc = new THREE.Mesh(usbcOuterGeo, darkHousingMat);
      usbc.position.set(-HALF_W - 0.072, 0.02, -0.34);
      strapAssemblyGroup.add(usbc);

      const led = new THREE.Mesh(ledGeo, ledJewelMat);
      led.position.set(-HALF_W - 0.066, 0.022, -0.265);
      strapAssemblyGroup.add(led);
    }
  });

  // 2. Wide 3D-Knitted Ribbed Solo Rear Headband (continuous ergonomic wrap behind skull)
  const knitBandCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-(HALF_W - 0.03), 0.062, -1.04),
    new THREE.Vector3(-0.68, 0.085, -1.36),
    new THREE.Vector3(-0.38, 0.115, -1.59),
    new THREE.Vector3(0.0, 0.125, -1.66),
    new THREE.Vector3(0.38, 0.115, -1.59),
    new THREE.Vector3(0.68, 0.085, -1.36),
    new THREE.Vector3(HALF_W - 0.03, 0.062, -1.04),
  ]);

  const knitBandGeo = createLoftedRibbonGeometry(
    knitBandCurve,
    // Gracefully flares wider at rear occiput for weight distribution (like Vision Pro Solo Knit)
    (t) => {
      const centerWeight = Math.sin(t * Math.PI);
      return 0.145 + Math.pow(centerWeight, 1.4) * 0.215;
    },
    (t) => 0.044 + Math.sin(t * Math.PI) * 0.022,
    worldUp,
    64,
    22,
    true
  );
  const knitBandMesh = new THREE.Mesh(knitBandGeo, knitBandMat);
  knitBandMesh.castShadow = true;
  knitBandMesh.receiveShadow = true;
  strapAssemblyGroup.add(knitBandMesh);
  disposables.push(knitBandGeo);

  // 3. Soft Inner Occipital Comfort Pad on rear interior of knit band
  const occiputCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.36, 0.115, -1.55),
    new THREE.Vector3(0, 0.125, -1.615),
    new THREE.Vector3(0.36, 0.115, -1.55),
  ]);
  const occiputGeo = createLoftedRibbonGeometry(
    occiputCurve,
    (t) => 0.22 + Math.sin(t * Math.PI) * 0.08,
    (t) => 0.034 + Math.sin(t * Math.PI) * 0.012,
    worldUp,
    24,
    16,
    true
  );
  const occiputMesh = new THREE.Mesh(occiputGeo, cushionMat);
  strapAssemblyGroup.add(occiputMesh);
  disposables.push(occiputGeo);

  // 4. Precision Knurled Rear Tension Fit Dial (with 32 instanced machined knurl teeth!)
  {
    const dialGroup = new THREE.Group();
    dialGroup.position.set(0, 0.125, -1.7);

    const dialBaseGeo = new THREE.CylinderGeometry(0.115, 0.128, 0.042, 40);
    dialBaseGeo.rotateX(Math.PI / 2);
    const dialBase = new THREE.Mesh(dialBaseGeo, frameMetalMat);
    dialGroup.add(dialBase);

    const dialCapGeo = new THREE.CylinderGeometry(0.088, 0.094, 0.052, 36);
    dialCapGeo.rotateX(Math.PI / 2);
    const dialCap = new THREE.Mesh(dialCapGeo, darkHousingMat);
    dialCap.position.z = -0.008;
    dialGroup.add(dialCap);

    const accentRingGeo = new THREE.TorusGeometry(0.082, 0.007, 12, 40);
    const accentRing = new THREE.Mesh(accentRingGeo, accentMetalMat);
    accentRing.position.z = -0.034;
    dialGroup.add(accentRing);

    // 32 precision CNC knurl ridges around the perimeter of the fit dial
    const knurlGeo = new THREE.BoxGeometry(0.006, 0.009, 0.034);
    const knurlCount = 32;
    const knurls = new THREE.InstancedMesh(knurlGeo, frameMetalMat, knurlCount);
    for (let i = 0; i < knurlCount; i++) {
      const a = (i / knurlCount) * Math.PI * 2;
      const r = 0.118;
      _scratchMatrix.makeRotationZ(a);
      _scratchMatrix.setPosition(Math.cos(a) * r, Math.sin(a) * r, -0.002);
      knurls.setMatrixAt(i, _scratchMatrix);
    }
    knurls.instanceMatrix.needsUpdate = true;
    dialGroup.add(knurls);

    strapAssemblyGroup.add(dialGroup);
    disposables.push(dialBaseGeo, dialCapGeo, accentRingGeo, knurlGeo);
  }

  // 5. Woven Flat-Profile Top Crown Stabilization Strap (proper flat ribbon, zero tube look)
  const topStrapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, HALF_H * 0.96, 0.04),
    new THREE.Vector3(0, 0.62, -0.34),
    new THREE.Vector3(0, 0.65, -0.88),
    new THREE.Vector3(0, 0.48, -1.35),
    new THREE.Vector3(0, 0.24, -1.62),
  ]);
  const topStrapGeo = createLoftedRibbonGeometry(
    topStrapCurve,
    (t) => 0.022 + Math.sin(t * Math.PI) * 0.005, // thickness along up-normal
    (t) => 0.16 + Math.sin(t * Math.PI) * 0.06, // strap width along X
    new THREE.Vector3(1, 0, 0),
    44,
    18,
    true
  );
  const topStrapMesh = new THREE.Mesh(topStrapGeo, knitBandMat);
  topStrapMesh.castShadow = true;
  topStrapMesh.receiveShadow = true;
  strapAssemblyGroup.add(topStrapMesh);
  disposables.push(topStrapGeo);

  // Subtle Top Visor Anchor Loop (metallic slot where top strap docks into visor)
  const topAnchorGeo = new THREE.BoxGeometry(0.185, 0.018, 0.055);
  const topAnchor = new THREE.Mesh(topAnchorGeo, frameMetalMat);
  topAnchor.position.set(0, HALF_H * 0.995, 0.045);
  visorCoreGroup.add(topAnchor);
  disposables.push(topAnchorGeo);

  // =========================================================================
  // F. BESPOKE ARCHITECTURAL DISPLAY STAND (SOLIDLY GROUNDS HEADSET TO PLINTH)
  // =========================================================================
  const standGroup = new THREE.Group();
  standGroup.visible = !transparentStage;
  scene.add(standGroup);

  // Weighted chamfered base plate resting flush on travertine top (y = 0.24)
  const baseDiscProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.46, 0.0),
    new THREE.Vector2(0.46, 0.018),
    new THREE.Vector2(0.42, 0.032),
    new THREE.Vector2(0.0, 0.032),
  ];
  const baseDiscGeo = new THREE.LatheGeometry(baseDiscProfile, 48);
  const baseDisc = new THREE.Mesh(baseDiscGeo, standMat);
  baseDisc.position.set(0, 0.24, -0.22);
  baseDisc.receiveShadow = true;
  baseDisc.castShadow = true;
  standGroup.add(baseDisc);
  disposables.push(baseDiscGeo);

  // Swept flat-bar anodized architectural stand neck curving cleanly up to visor underside
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.265, -0.26),
    new THREE.Vector3(0, 0.45, -0.34),
    new THREE.Vector3(0, 0.61, -0.18),
    new THREE.Vector3(0, 0.672, 0.08),
  ]);
  const neckGeo = createLoftedRibbonGeometry(
    neckCurve,
    (t) => 0.032 - t * 0.008,
    (t) => 0.14 - t * 0.03,
    new THREE.Vector3(1, 0, 0),
    28,
    16,
    true
  );
  const neckMesh = new THREE.Mesh(neckGeo, standMat);
  neckMesh.castShadow = true;
  standGroup.add(neckMesh);
  disposables.push(neckGeo);

  // Soft rubberized cradle pad kissing the underside of the visor core cleanly
  const cradlePadGeo = new THREE.CylinderGeometry(0.11, 0.08, 0.026, 28);
  const cradlePad = new THREE.Mesh(cradlePadGeo, siliconeBaffleMat);
  cradlePad.scale.set(1.45, 1, 0.72);
  cradlePad.position.set(0, 0.678, 0.095);
  cradlePad.rotation.x = -0.065;
  standGroup.add(cradlePad);
  disposables.push(cradlePadGeo);

  // =========================================================================
  // ORBIT CONTROLS & RENDER LOOP
  // =========================================================================
  const controls = new OrbitControls(camera, renderer.domElement);
  if (doorwayHero || transparentStage) {
    controls.target.set(0, 0.88, -0.24);
  } else {
    controls.target.set(...CAMERA_PRESETS.studio.target);
  }
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.055;
  controls.minDistance = transparentStage ? 1.85 : 1.95;
  controls.maxDistance = 9.0;
  controls.minPolarAngle = transparentStage ? 0.18 : 0.22;
  controls.maxPolarAngle = transparentStage ? Math.PI * 0.78 : Math.PI * 0.49;
  controls.autoRotate = transparentStage ? false : !isSoftwareGl;
  controls.autoRotateSpeed = transparentStage ? 2.8 : 0.58;
  controls.update();
  // Ensure vertical page scrolling never stalls over the 3D canvas
  renderer.domElement.style.touchAction = 'pan-y';

  let targetExplode = 0.4;
  let currentExplode = 0.4;
  frontFasciaGroup.position.z = currentExplode * 0.56;
  pancakeOpticsGroup.position.z = -currentExplode * 0.32;
  hygieneCushionGroup.position.z = -currentExplode * 0.68;
  strapAssemblyGroup.position.z = -currentExplode * 1.02;
  let cameraTransitionActive = false;

  // Native 3D hero-zoom & delayed interactive post-gate entrance for doorwayStage
  let targetHeroZoom = doorwayHero ? 0 : 1;
  let currentHeroZoom = doorwayHero ? 0 : 1;
  let heroUserOverridden = false;

  // Post-gate delayed dynamic headset reveal: waits ~220ms after passing gate, then rises, turns & snaps together
  let gateEntranceTriggered = !doorwayHero;
  let gateEntranceStartMs = 0;
  let gateEntranceDone = !doorwayHero;
  const GATE_ENTRANCE_DELAY_MS = 220;
  const GATE_ENTRANCE_DURATION_MS = 920;

  if (doorwayHero) {
    // Keep hidden until user actually steps through the exit gate (never static sitting early!)
    headsetRoot.visible = false;
    headsetRoot.scale.setScalar(0.58);
  }

  // Interactive cursor tilt so the headset subtly tracks pointer movement when not dragging 360°
  let isUserDragging = false;
  let targetHoverX = 0;
  let targetHoverY = 0;
  let smoothHoverX = 0;
  let smoothHoverY = 0;

  const onStagePointerMove = (e: PointerEvent) => {
    if (isUserDragging) return;
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    targetHoverX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    targetHoverY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  };
  const onStagePointerLeave = () => {
    targetHoverX = 0;
    targetHoverY = 0;
  };
  if (transparentStage) {
    container.addEventListener('pointermove', onStagePointerMove, {
      passive: true,
    });
    container.addEventListener('pointerleave', onStagePointerLeave, {
      passive: true,
    });
  }

  const HERO_CLOSE_POS = new THREE.Vector3(3.05, 2.38, 2.9);
  const HERO_CLOSE_LOOK = new THREE.Vector3(0, 0.88, -0.24);
  const HERO_SETTLED_POS = new THREE.Vector3(3.25, 2.46, 3.08);
  const HERO_SETTLED_LOOK = new THREE.Vector3(0, 0.88, -0.24);

  controls.addEventListener('start', () => {
    isUserDragging = true;
    cameraTransitionActive = false;
    if (doorwayHero) {
      heroUserOverridden = true;
    }
  });
  controls.addEventListener('end', () => {
    isUserDragging = false;
  });

  if (!useLightProfile && !transparentStage) {
    renderer.compile(scene, camera);
  }

  let frameId = 0;
  let disposed = false;
  let isVisible = true;
  let isLoopActive = false;
  let lastTime = performance.now();

  const visibilityObserver =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(
          (entries) => {
            const visibleNow = entries[0]?.isIntersecting ?? true;
            if (visibleNow && !isVisible && !disposed) {
              isVisible = true;
              if (!isLoopActive) {
                lastTime = performance.now();
                tick();
              }
            } else if (!visibleNow) {
              isVisible = false;
              isLoopActive = false;
              cancelAnimationFrame(frameId);
              clearTimeout(frameId);
            }
          },
          { rootMargin: '120px 0px' }
        )
      : null;

  visibilityObserver?.observe(container);

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed || !isVisible) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (disposed || !isVisible) {
      isLoopActive = false;
      return;
    }
    isLoopActive = true;

    const now = performance.now();
    const delta = Math.min((now - lastTime) / 1000, 0.08);
    lastTime = now;

    // Frame-rate independent exponential damping for exploded hardware layers
    currentExplode = THREE.MathUtils.damp(
      currentExplode,
      targetExplode,
      6.5,
      delta
    );
    frontFasciaGroup.position.z = currentExplode * 0.56;
    pancakeOpticsGroup.position.z = -currentExplode * 0.32;
    hygieneCushionGroup.position.z = -currentExplode * 0.68;
    strapAssemblyGroup.position.z = -currentExplode * 1.02;

    // Native 3D hero-zoom damping for doorwayStage (100% full-resolution Retina crispness, zero CSS scaling)
    if (doorwayHero) {
      currentHeroZoom = THREE.MathUtils.damp(
        currentHeroZoom,
        targetHeroZoom,
        8.0,
        delta
      );
      if (!heroUserOverridden && !cameraTransitionActive) {
        camera.position.lerpVectors(
          HERO_CLOSE_POS,
          HERO_SETTLED_POS,
          currentHeroZoom
        );
        controls.target.lerpVectors(
          HERO_CLOSE_LOOK,
          HERO_SETTLED_LOOK,
          currentHeroZoom
        );
      }
    }

    // Smooth cursor parallax damping
    smoothHoverX = THREE.MathUtils.damp(
      smoothHoverX,
      isUserDragging ? 0 : targetHoverX,
      4.8,
      delta
    );
    smoothHoverY = THREE.MathUtils.damp(
      smoothHoverY,
      isUserDragging ? 0 : targetHoverY,
      4.8,
      delta
    );

    // Delayed dynamic post-gate headset entrance (rise + smooth 3/4 turntable sweep + subtle scale bloom)
    let entranceEase = 1;
    if (doorwayHero) {
      if (!gateEntranceTriggered) {
        headsetRoot.visible = false;
        entranceEase = 0;
      } else {
        const elapsed = now - gateEntranceStartMs;
        if (elapsed < 0) {
          // Poised beat right after crossing gate ("thoda late hoke")
          headsetRoot.visible = false;
          entranceEase = 0;
        } else {
          headsetRoot.visible = true;
          const rawT = THREE.MathUtils.clamp(
            elapsed / GATE_ENTRANCE_DURATION_MS,
            0,
            1
          );
          // Smooth exponential-feel cubic ease-out
          entranceEase = 1 - Math.pow(1 - rawT, 3);
          headsetRoot.scale.setScalar(
            THREE.MathUtils.lerp(0.62, 1.0, entranceEase)
          );
          if (rawT >= 1 && !gateEntranceDone) {
            gateEntranceDone = true;
            headsetRoot.scale.setScalar(1.0);
          }
        }
      }
    }

    // Gentle weightless in-place float + interactive cursor response + post-gate arrival arc
    if (floatingMotion && !isSoftwareGl) {
      const floatY = Math.sin(now * 0.00145) * 0.026 * entranceEase;
      const enterLiftY = doorwayHero ? (1 - entranceEase) * -0.52 : 0;
      const enterYaw = doorwayHero ? (1 - entranceEase) * 0.68 : 0;
      const enterPitch = doorwayHero ? (1 - entranceEase) * -0.18 : 0;

      headsetRoot.position.y = 0.94 + floatY + enterLiftY;
      const baseTiltX = doorwayHero || transparentStage ? -0.07 : -0.065;
      const baseYawY = doorwayHero || transparentStage ? 0.02 : 0;
      const baseTiltZ = doorwayHero || transparentStage ? -0.05 : 0;

      const hoverYaw = transparentStage ? smoothHoverX * 0.16 * entranceEase : 0;
      const hoverPitch = transparentStage ? smoothHoverY * 0.09 * entranceEase : 0;

      headsetRoot.rotation.x = baseTiltX + enterPitch + hoverPitch;
      headsetRoot.rotation.y =
        baseYawY + enterYaw + hoverYaw + Math.sin(now * 0.0011) * 0.02 * entranceEase;
      headsetRoot.rotation.z =
        baseTiltZ + Math.sin(now * 0.00095) * 0.011 * entranceEase;
    }

    // Smooth camera preset damping
    if (cameraTransitionActive) {
      const alpha = 1 - Math.exp(-5.5 * delta);
      camera.position.lerp(_scratchTargetPos, alpha);
      controls.target.lerp(_scratchTargetLook, alpha);
      if (
        camera.position.distanceTo(_scratchTargetPos) < 0.012 &&
        controls.target.distanceTo(_scratchTargetLook) < 0.012
      ) {
        camera.position.copy(_scratchTargetPos);
        controls.target.copy(_scratchTargetLook);
        cameraTransitionActive = false;
      }
    }

    controls.update();
    renderer.render(scene, camera);

    // Pause idle background loop while hidden behind the hallway gate so hallway scrolling stays 100% fluid
    if (doorwayHero && !gateEntranceTriggered) {
      isLoopActive = false;
      return;
    }

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  tick();

  return {
    setExplode(amount: number) {
      targetExplode = THREE.MathUtils.clamp(amount, 0, 1);
    },
    setFinish(finish: HeadsetFinish) {
      const pal = FINISH_PALETTES[finish];
      shellMat.color.setHex(pal.shell);
      shellMat.roughness = pal.roughness;
      frontFaceplateMat.color.setHex(pal.frontPlate);
      knitBandMat.color.setHex(pal.strap);
      frameMetalMat.color.setHex(pal.frameMetal);
      accentMetalMat.color.setHex(pal.accent);
      cushionMat.color.setHex(pal.cushion);
      brandDecalMat.color.setHex(pal.brandText);
    },
    setHeroZoom(contentProgress: number) {
      targetHeroZoom = THREE.MathUtils.clamp(contentProgress, 0, 1);
    },
    triggerGateEntrance(entered: boolean) {
      if (!doorwayHero) return;
      if (entered) {
        if (!gateEntranceTriggered) {
          gateEntranceTriggered = true;
          gateEntranceDone = false;
          heroUserOverridden = false;
          gateEntranceStartMs = performance.now() + GATE_ENTRANCE_DELAY_MS;
          // Brief subtle magnetic assembly as headset arrives in frame
          currentExplode = 0.24;
          targetExplode = 0.02;
          camera.position.copy(HERO_CLOSE_POS);
          controls.target.copy(HERO_CLOSE_LOOK);
          if (isVisible && !isLoopActive && !disposed) {
            lastTime = performance.now();
            tick();
          }
        }
      } else {
        gateEntranceTriggered = false;
        gateEntranceDone = false;
        heroUserOverridden = false;
        headsetRoot.visible = false;
        headsetRoot.scale.setScalar(0.62);
        renderer.render(scene, camera);
      }
    },
    setCameraPreset(preset: CameraPresetId) {
      if (doorwayHero && preset === 'studio') {
        heroUserOverridden = false;
        _scratchTargetPos.lerpVectors(
          HERO_CLOSE_POS,
          HERO_SETTLED_POS,
          targetHeroZoom
        );
        _scratchTargetLook.lerpVectors(
          HERO_CLOSE_LOOK,
          HERO_SETTLED_LOOK,
          targetHeroZoom
        );
      } else if (transparentStage && preset === 'studio') {
        _scratchTargetPos.set(3.05, 2.38, 2.9);
        _scratchTargetLook.set(0, 0.88, -0.24);
      } else {
        const cfg = CAMERA_PRESETS[preset];
        _scratchTargetPos.set(...cfg.pos);
        _scratchTargetLook.set(...cfg.target);
      }
      cameraTransitionActive = true;
    },
    setAutoOrbit(enabled: boolean) {
      controls.autoRotate = isSoftwareGl ? false : enabled;
    },
    setZoomEnabled(enabled: boolean) {
      controls.enableZoom = enabled;
    },
    setStudioTheme(backdropHex: number, floorHex: number) {
      if (transparentStage) return;
      if (scene.background instanceof THREE.Color) {
        scene.background.setHex(backdropHex);
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(backdropHex);
      }
      studioFloorMat.color.setHex(floorHex);
    },
    resize() {
      if (disposed) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      if (w === lastWidth && h === lastHeight) return;
      lastWidth = w;
      lastHeight = h;
      const nextAspect = w / h;
      camera.fov = getFramedFov(nextAspect);
      camera.aspect = nextAspect;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    },
    dispose() {
      disposed = true;
      visibilityObserver?.disconnect();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      if (transparentStage) {
        container.removeEventListener('pointermove', onStagePointerMove);
        container.removeEventListener('pointerleave', onStagePointerLeave);
      }
      controls.dispose();
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        handleContextLost
      );
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
