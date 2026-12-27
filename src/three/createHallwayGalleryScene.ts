import * as THREE from 'three';
import type { ClinicalEnvironment } from '../data/sattvikData';

export interface HallwaySceneCallbacks {
  onActiveIndexChange?: (index: number, atDoorway: boolean) => void;
  onHoverIndexChange?: (index: number | null) => void;
  onSelectIndex?: (index: number) => void;
  /** Fires 0..1 as camera approaches and passes physically through the last gate */
  onGatePassChange?: (gateProgress: number) => void;
}

export interface HallwayGalleryController {
  setScrollProgress: (progress: number) => void;
  setTouchPan: (nx: number, ny: number) => void;
  setVisible: (visible: boolean) => void;
  triggerEntranceDrop: () => void;
  getWorldProgress: (index: number) => number;
  getDoorwayProgress: () => number;
  resize: () => void;
  dispose: () => void;
}

// Compact architectural exhibition gallery calibrated for poised portrait viewing & subtle Left-High / Right-Low cadence
const ROOM_WIDTH = 10.4;
const ROOM_HEIGHT = 5.5;
const HALF_W = ROOM_WIDTH / 2;
const FIRST_CARD_Z = -3.55;
const CARD_SPACING = 3.4;
const CAMERA_START_Z = 1.35;
const CAMERA_EYE_Y = 2.08;

// Thick realistic sunlit doorway at end of warm limestone exhibition hall
const DOOR_WIDTH = 2.6;
const DOOR_HEIGHT = 3.3;
const GATE_DEPTH = 1.25;

const _raycaster = new THREE.Raycaster();
const _pointerNdc = new THREE.Vector2();
const _lookTarget = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Photorealistic dark architectural hall shader matching hallway.framer.website:
 * - Pitch-dark velvet obsidian/espresso walls & ceiling (#080807 -> #26231F near doorway)
 * - Glossy dark large-format stone floor tiles with dramatic fan-shaped daylight spill from the open gate
 * - Thick luminous white-to-gray recessed doorway jambs with crisp mitered corner gradients
 */
function createDarkHallwayMaterial(
  surfaceType: 'wall' | 'floor' | 'ceiling' | 'endwall' | 'jamb',
  endWallFrontZ: number
): THREE.ShaderMaterial {
  const typeIndex =
    surfaceType === 'floor'
      ? 1.0
      : surfaceType === 'ceiling'
        ? 2.0
        : surfaceType === 'endwall'
          ? 3.0
          : surfaceType === 'jamb'
            ? 4.0
            : 0.0;

  return new THREE.ShaderMaterial({
    uniforms: {
      uEndWallFrontZ: { value: endWallFrontZ },
      uGateDepth: { value: GATE_DEPTH },
      uHalfW: { value: HALF_W },
      uHeight: { value: ROOM_HEIGHT },
      uDoorHalfW: { value: DOOR_WIDTH / 2 },
      uDoorHeight: { value: DOOR_HEIGHT },
      uSurfaceType: { value: typeIndex },
      uCamZ: { value: CAMERA_START_Z },
      uDoorLightColor: { value: new THREE.Color(0xffffff) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uEndWallFrontZ;
      uniform float uGateDepth;
      uniform float uHalfW;
      uniform float uHeight;
      uniform float uDoorHalfW;
      uniform float uDoorHeight;
      uniform float uSurfaceType;
      uniform float uCamZ;
      uniform vec3 uDoorLightColor;

      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      varying vec2 vUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 34.5);
        return fract(p.x * p.y);
      }

      void main() {
        float distFromGate = max(0.0, vWorldPos.z - uEndWallFrontZ);
        float microGrain = (hash21(floor(vWorldPos.xz * 44.0 + vWorldPos.yy * 44.0)) - 0.5) * 0.006;

        // Pure gallery white architectural hallway palette (Mind-Bloom white aesthetic)
        vec3 warmStoneBase = vec3(0.996, 0.998, 1.0);       // Pure bright white (#FEFFFF)
        vec3 softStoneShadow = vec3(0.941, 0.957, 0.976);   // Clean cool architectural corner shadow
        vec3 sunlitAlabaster = vec3(1.0, 1.0, 1.0);         // Crisp pure daylight white
        vec3 pureDaylight = vec3(1.0, 1.0, 1.0);

        // Exhibition bay rhythm aligned cleanly to each 3.4m gallery spacing
        float bayPhase = fract((vWorldPos.z + 2.7) / 3.4);
        float bayCenterDist = abs(bayPhase - 0.5) * 2.0; // 0 at bay center, 1 at bay seam
        float baySoftLight = pow(max(0.0, 1.0 - bayCenterDist), 1.8);

        vec3 col = warmStoneBase;

        if (uSurfaceType < 0.5) {
          // EXHIBITION SIDE WALLS: calm limestone panels with hairline vertical joints,
          // subtle recessed shadow-gap baseboard, and soft overhead gallery wash per bay
          float doorBounce = exp(-distFromGate * 0.075);
          float vertGrad = 1.0 - abs((vWorldPos.y / uHeight) - 0.52) * 0.34;
          float cornerFloorAO = smoothstep(0.0, 0.90, vWorldPos.y);
          float cornerCeilAO = smoothstep(0.0, 0.85, uHeight - vWorldPos.y);
          float backCornerAO = smoothstep(0.0, 1.4, distFromGate);

          // Ultra-subtle hairline architectural limestone panel seam every 5.5m
          float panelJoint = smoothstep(0.984, 0.998, bayCenterDist) * smoothstep(0.14, 0.22, vWorldPos.y);
          // Crisp minimalist recessed baseboard shadow-gap reveal near the floor
          float baseboardGap = smoothstep(0.075, 0.095, vWorldPos.y) * (1.0 - smoothstep(0.115, 0.135, vWorldPos.y));
          // Subtle gallery wall-wash cone descending from ceiling light slots
          float topWash = smoothstep(0.35, 1.0, vWorldPos.y / uHeight) * baySoftLight * 0.055;

          col = mix(softStoneShadow, warmStoneBase, 0.56 + vertGrad * 0.44);
          col += sunlitAlabaster * topWash;
          col = mix(col, sunlitAlabaster, doorBounce * 0.62);
          col *= mix(0.91, 1.0, cornerFloorAO * cornerCeilAO);
          col *= mix(0.93, 1.0, backCornerAO);
          col *= (1.0 - panelJoint * 0.085);
          col *= (1.0 - baseboardGap * 0.16);
        } else if (uSurfaceType < 1.5) {
          // SEAMLESS SILKY WARM LIMESTONE FLOOR — ZERO GRID LINES, ZERO FLOOR BOXES!
          // Soft luminous daylight spill from doorway + whisper-soft gallery pools under each exhibition bay
          float dx = abs(vWorldPos.x);

          float spreadHalfW = uDoorHalfW * (0.98 + distFromGate * 0.175);
          float lateralMask = 1.0 - smoothstep(spreadHalfW * 0.25, spreadHalfW * 1.55, dx);
          float forwardFalloff = exp(-distFromGate * 0.115);

          float sillBloom = exp(-distFromGate * 0.45) *
                            (1.0 - smoothstep(uDoorHalfW * 0.65, uDoorHalfW * 1.4, dx));

          float centerGlowPool = (1.0 - smoothstep(0.15, uDoorHalfW * (1.45 + distFromGate * 0.18), dx)) *
                                 exp(-distFromGate * 0.05);

          // Whisper-soft exhibition overhead pool along center aisle
          float aislePool = (1.0 - smoothstep(0.3, uHalfW * 0.72, dx)) * baySoftLight * 0.045;
          float sideSoftShade = smoothstep(0.0, 2.2, uHalfW - dx);

          col = mix(softStoneShadow * 0.97, warmStoneBase * 0.98, 0.45 + 0.55 * sideSoftShade);
          col += sunlitAlabaster * aislePool;
          col = mix(col, pureDaylight, clamp(centerGlowPool * 0.38 + lateralMask * forwardFalloff * 0.52 + sillBloom * 0.42, 0.0, 0.92));
        } else if (uSurfaceType < 2.5) {
          // EXHIBITION CEILING: soft alabaster-limestone with minimalist recessed architectural light coves
          float dx = abs(vWorldPos.x);
          float centerGrad = 1.0 - smoothstep(0.4, uHalfW * 1.05, dx);
          float doorBounce = exp(-distFromGate * 0.085) * centerGrad;

          // Subtle recessed transverse exhibition light slot centered in each 5.5m bay
          float slotWidthMask = 1.0 - smoothstep(1.85, 2.05, dx);
          float slotLengthMask = 1.0 - smoothstep(0.055, 0.095, bayCenterDist);
          float lightSlot = slotWidthMask * slotLengthMask * smoothstep(2.0, 5.0, distFromGate);
          float slotHalo = (1.0 - smoothstep(1.6, 2.9, dx)) * (1.0 - smoothstep(0.08, 0.42, bayCenterDist)) * smoothstep(2.0, 5.0, distFromGate);

          // Two ultra-slim architectural recessed suspension tracks along left & right card lanes (x ≈ ±2.0)
          float trackLine = 1.0 - smoothstep(0.025, 0.055, abs(dx - 2.0));

          col = mix(softStoneShadow * 0.98, warmStoneBase * 1.02, 0.45 + 0.55 * centerGrad);
          col = mix(col, sunlitAlabaster, doorBounce * 0.58 + slotHalo * 0.28);
          col = mix(col, pureDaylight, lightSlot * 0.92);
          col *= (1.0 - trackLine * 0.14);
        } else if (uSurfaceType < 3.5) {
          // SCULPTURAL WARM LIMESTONE END WALL FRAMING THE LUMINOUS WHITE GATE
          float dx = max(0.0, abs(vWorldPos.x) - uDoorHalfW);
          float dy = max(0.0, vWorldPos.y - uDoorHeight);
          float distPortal = length(vec2(dx, dy));
          float rimBounce = exp(-distPortal * 1.6) * 0.12;
          float sideGrad = 1.0 - smoothstep(uDoorHalfW, uHalfW, abs(vWorldPos.x));
          // Subtle architectural baseboard reveal continuing across end wall
          float baseboardGap = smoothstep(0.075, 0.095, vWorldPos.y) * (1.0 - smoothstep(0.115, 0.135, vWorldPos.y));
          col = mix(vec3(0.93, 0.95, 0.975), vec3(0.988, 0.992, 0.998), sideGrad * 0.65) + pureDaylight * rimBounce;
          col *= (1.0 - baseboardGap * 0.14);
        } else {
          // THICK LUMINOUS RECESSED DOORWAY JAMBS, LINTEL & THRESHOLD
          float tDepth = clamp((uEndWallFrontZ - vWorldPos.z) / uGateDepth, 0.0, 1.0);
          float depthCurve = pow(tDepth, 0.55);

          float cornerDist = 1.0;
          if (abs(vWorldNormal.x) > 0.5) {
            float topSeam = smoothstep(0.0, 0.24, uDoorHeight - vWorldPos.y);
            float botSeam = smoothstep(0.0, 0.18, vWorldPos.y);
            cornerDist = mix(0.86, 1.0, topSeam * botSeam);
          } else {
            float sideSeam = smoothstep(0.0, 0.24, uDoorHalfW - abs(vWorldPos.x));
            cornerDist = mix(0.86, 1.0, sideSeam);
          }

          vec3 frontLipTone = vec3(0.94, 0.96, 0.98);
          vec3 midRevealTone = vec3(0.985, 0.992, 0.998);
          vec3 backDaylightTone = vec3(1.0, 1.0, 1.0);

          col = mix(frontLipTone, midRevealTone, smoothstep(0.0, 0.48, depthCurve));
          col = mix(col, backDaylightTone, smoothstep(0.42, 1.0, depthCurve));
          if (vWorldNormal.y < -0.5) {
            col *= 0.95;
          } else if (vWorldNormal.y > 0.5) {
            col *= 0.97;
          }
          col *= cornerDist;
        }

        gl_FragColor = vec4(clamp(col + microGrain, 0.0, 1.0), 1.0);
      }
    `,
    side: THREE.FrontSide,
  });
}

/**
 * Floating Forward-Facing Optical-DOF Card Shader matching hallway.framer.website:
 * - True SDF soft rounded corners
 * - Strong, creamy optical camera bokeh blur when distant or out-of-focus
 * - Snaps into crystal-sharp photographic clarity when entering the foreground focal plane
 * - Smooth fade-out as a passed card exits behind the camera shoulder
 */
function createFloatingCardMaterial(
  initialMap: THREE.Texture,
  aspect: number
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    uniforms: {
      uMap: { value: initialMap },
      uUvRepeat: { value: new THREE.Vector2(1, 1) },
      uUvOffset: { value: new THREE.Vector2(0, 0) },
      uAspect: { value: aspect },
      uRadius: { value: 0.055 },
      uBlur: { value: 0.0 },
      uFocus: { value: 0.0 },
      uHover: { value: 0.0 },
      uDim: { value: 1.0 },
      uOpacity: { value: 1.0 },
      uTime: { value: 0.0 },
      uPhase: { value: 0.0 },
      uParallax: { value: new THREE.Vector2(0, 0) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform vec2 uUvRepeat;
      uniform vec2 uUvOffset;
      uniform float uAspect;
      uniform float uRadius;
      uniform float uBlur;
      uniform float uFocus;
      uniform float uHover;
      uniform float uDim;
      uniform float uOpacity;
      uniform float uTime;
      uniform float uPhase;
      uniform vec2 uParallax;

      varying vec2 vUv;

      float sdRoundedBox(vec2 p, vec2 b, float r) {
        vec2 q = abs(p) - b + r;
        return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
      }

      // Live Ken Burns breathing + 3D window-parallax UV warp inside the gallery frame
      vec2 portalUv(vec2 uv) {
        float breath = 1.032 + 0.018 * sin(uTime * 0.42 + uPhase) + uHover * 0.025 + uFocus * 0.014;
        vec2 centered = (uv - 0.5) / breath + 0.5;
        centered += uParallax * (0.022 + uHover * 0.014);
        return clamp(centered, 0.004, 0.996);
      }

      vec3 sampleCover(vec2 uv) {
        vec2 cuv = portalUv(uv) * uUvRepeat + uUvOffset;
        return texture2D(uMap, cuv).rgb;
      }

      void main() {
        if (uOpacity < 0.01) discard;

        vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
        vec2 halfBox = vec2(uAspect * 0.5, 0.5);
        float d = sdRoundedBox(p, halfBox, uRadius);
        float alpha = (1.0 - smoothstep(-0.0035, 0.0035, d)) * uOpacity;
        if (alpha < 0.01) discard;

        // Pure crystal-clear HD sample without blur, dim, glare sweep, or color scrim
        vec3 col = sampleCover(vUv);

        // Clean hairline card border sheen
        float edge = 1.0 - smoothstep(0.0, 0.012, abs(d));
        col = mix(col, vec3(0.98, 0.99, 1.0), edge * (0.14 + uFocus * 0.16 + uHover * 0.24));

        gl_FragColor = vec4(clamp(col, 0.0, 1.0), alpha);
      }
    `,
  });
}

/** Inverted Soft-Blurred Glossy Floor Reflection Shader directly underneath each floating card */
function createFloorReflectionMaterial(
  initialMap: THREE.Texture
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uMap: { value: initialMap },
      uUvRepeat: { value: new THREE.Vector2(1, 1) },
      uUvOffset: { value: new THREE.Vector2(0, 0) },
      uOpacity: { value: 0.2 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform vec2 uUvRepeat;
      uniform vec2 uUvOffset;
      uniform float uOpacity;
      varying vec2 vUv;

      vec3 sampleFlip(vec2 uv) {
        vec2 flipped = vec2(uv.x, 1.0 - uv.y);
        vec2 cuv = clamp(flipped, 0.01, 0.99) * uUvRepeat + uUvOffset;
        return texture2D(uMap, cuv).rgb;
      }

      void main() {
        if (uOpacity < 0.005) discard;
        // Soft vertical & horizontal glossy reflection blur
        vec3 col = sampleFlip(vUv) * 0.36;
        col += sampleFlip(vUv + vec2(0.025, 0.04)) * 0.16;
        col += sampleFlip(vUv + vec2(-0.025, 0.04)) * 0.16;
        col += sampleFlip(vUv + vec2(0.025, -0.04)) * 0.16;
        col += sampleFlip(vUv + vec2(-0.025, -0.04)) * 0.16;

        // Fade naturally away from the bottom edge of the floating card (strictly ordered smoothstep)
        float vFade = smoothstep(0.08, 0.95, vUv.y);
        float hFade = smoothstep(0.0, 0.14, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x));
        float a = vFade * hFade * uOpacity;
        gl_FragColor = vec4(col * 0.85, a);
      }
    `,
  });
}

function createPlaceholderPlateTexture(
  env: ClinicalEnvironment,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 640);
    grad.addColorStop(0, '#16324F');
    grad.addColorStop(0.55, '#1E4266');
    grad.addColorStop(1, '#15803D');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 640);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/** Crisp bottom-left white bold module title styled directly after "Tours France" in the reference card */
function createFloatingCaptionTexture(
  env: ClinicalEnvironment,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 176;
  const ctx = canvas.getContext('2d');

  const drawCaption = () => {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    const extCtx = ctx as CanvasRenderingContext2D & {
      letterSpacing?: string;
    };
    if ('letterSpacing' in extCtx) {
      extCtx.letterSpacing = '-0.025em';
    }

    // Crisp tightly tracked ExtraBold white headline ("Tours France" aesthetic) scaled cleanly to fit on one line
    let fontSize = 86;
    const padX = 14;
    const maxTextWidth = canvas.width - padX * 2;
    do {
      ctx.font = `800 ${fontSize}px "Manrope", -apple-system, BlinkMacSystemFont, sans-serif`;
      if (ctx.measureText(env.condition).width <= maxTextWidth || fontSize <= 42) {
        break;
      }
      fontSize -= 2;
    } while (fontSize > 42);

    const cy = canvas.height * 0.56;

    // Subtle crisp drop shadow so pure white letters stand cleanly off the gradient scrim
    ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 2;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(env.condition, padX, cy);
  };

  drawCaption();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => {
      drawCaption();
      tex.needsUpdate = true;
    });
  }

  return tex;
}

interface FloatingCardEntry {
  index: number;
  side: -1 | 1;
  baseX: number;
  baseY: number;
  z: number;
  baseRotY: number;
  floatPhase: number;
  group: THREE.Group;
  cardMat: THREE.ShaderMaterial;
  captionMat: THREE.MeshBasicMaterial;
  reflMat: THREE.ShaderMaterial;
  wireMat: THREE.MeshBasicMaterial;
  hitMesh: THREE.Mesh;
  hoverLift: number;
  focusLift: number;
}

export function createHallwayGalleryScene(
  container: HTMLElement,
  environments: ClinicalEnvironment[],
  callbacks: HallwaySceneCallbacks = {}
): HallwayGalleryController {
  const isSoftwareGl = detectSoftwareWebGL();
  const isMobileGpu =
    typeof window !== 'undefined' &&
    (window.innerWidth < 768 ||
      Boolean(window.matchMedia?.('(pointer: coarse)').matches));
  const useLightProfile = isSoftwareGl || isMobileGpu;
  const count = environments.length;
  const lastCardZ = FIRST_CARD_Z - Math.max(0, count - 1) * CARD_SPACING;
  const endWallFrontZ = lastCardZ - 4.8;
  // Camera passes PHYSICALLY THROUGH the thick bright doorway into the live Headset Showcase!
  const cameraPassThroughZ = endWallFrontZ - GATE_DEPTH - 0.55;
  const corridorFrontZ = 9.0;
  const corridorLength = corridorFrontZ - endWallFrontZ;
  const corridorCenterZ = (corridorFrontZ + endWallFrontZ) / 2;

  const scene = new THREE.Scene();
  // Transparent clear so the LIVE Standalone VR Headset Showcase shines directly through the open doorway!
  scene.background = null;

  const initialW = Math.max(container.clientWidth, 320);
  const initialH = Math.max(container.clientHeight, 320);
  let currentAspect = initialW / initialH;
  const getFovForViewport = (w: number, h: number) => {
    const aspect = w / Math.max(h, 1);
    if (aspect < 0.78) return 66;
    if (w < 640) return 60;
    if (w < 1024) return 52;
    return 45;
  };

  const camera = new THREE.PerspectiveCamera(
    getFovForViewport(initialW, initialH),
    currentAspect,
    0.08,
    150
  );
  camera.position.set(0, CAMERA_EYE_Y, CAMERA_START_Z);

  const renderer = new THREE.WebGLRenderer({
    antialias: !useLightProfile,
    powerPreference: isMobileGpu ? 'default' : 'high-performance',
    alpha: true,
    premultipliedAlpha: true,
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(
    isSoftwareGl
      ? 1
      : Math.min(window.devicePixelRatio || 1, isMobileGpu ? 1.25 : 1.5)
  );
  renderer.setSize(initialW, initialH, false);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.touchAction = 'pan-y';
  container.appendChild(renderer.domElement);

  const maxAnisotropy = Math.min(
    renderer.capabilities.getMaxAnisotropy(),
    isMobileGpu ? 4 : 8
  );

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // =========================================================================
  // 1. DARK ARCHITECTURAL HALLWAY SHELL + GLOSSY TILED FLOOR
  // =========================================================================
  const wallMat = track(createDarkHallwayMaterial('wall', endWallFrontZ));
  const floorMat = track(createDarkHallwayMaterial('floor', endWallFrontZ));
  const ceilingMat = track(createDarkHallwayMaterial('ceiling', endWallFrontZ));
  const endWallMat = track(createDarkHallwayMaterial('endwall', endWallFrontZ));
  const jambMat = track(createDarkHallwayMaterial('jamb', endWallFrontZ));
  const roomMats = [wallMat, floorMat, ceilingMat, endWallMat, jambMat];

  // Floor
  const floorGeo = track(new THREE.PlaneGeometry(ROOM_WIDTH, corridorLength));
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set(0, 0, corridorCenterZ);
  scene.add(floorMesh);

  // Ceiling
  const ceilingGeo = track(new THREE.PlaneGeometry(ROOM_WIDTH, corridorLength));
  const ceilingMesh = new THREE.Mesh(ceilingGeo, ceilingMat);
  ceilingMesh.rotation.x = Math.PI / 2;
  ceilingMesh.position.set(0, ROOM_HEIGHT, corridorCenterZ);
  scene.add(ceilingMesh);

  // Left & Right Dark Walls
  const wallGeo = track(new THREE.PlaneGeometry(corridorLength, ROOM_HEIGHT));
  const leftWall = new THREE.Mesh(wallGeo, wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-HALF_W, ROOM_HEIGHT / 2, corridorCenterZ);
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(wallGeo, wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(HALF_W, ROOM_HEIGHT / 2, corridorCenterZ);
  scene.add(rightWall);

  // =========================================================================
  // 2. REALISTIC THICK RECESSED EXIT GATE (Screenshots 3, 4 & 5!)
  //    Dark velvety end wall framing a glowing thick white-to-gray open doorway!
  // =========================================================================
  const sidePillarW = (ROOM_WIDTH - DOOR_WIDTH) / 2;
  const headerH = ROOM_HEIGHT - DOOR_HEIGHT;

  const endSideGeo = track(new THREE.PlaneGeometry(sidePillarW, ROOM_HEIGHT));
  const endLeft = new THREE.Mesh(endSideGeo, endWallMat);
  endLeft.position.set(-HALF_W + sidePillarW / 2, ROOM_HEIGHT / 2, endWallFrontZ);
  scene.add(endLeft);

  const endRight = new THREE.Mesh(endSideGeo, endWallMat);
  endRight.position.set(HALF_W - sidePillarW / 2, ROOM_HEIGHT / 2, endWallFrontZ);
  scene.add(endRight);

  const endHeaderGeo = track(new THREE.PlaneGeometry(DOOR_WIDTH, headerH));
  const endHeader = new THREE.Mesh(endHeaderGeo, endWallMat);
  endHeader.position.set(0, DOOR_HEIGHT + headerH / 2, endWallFrontZ);
  scene.add(endHeader);

  // Luminous Thick Inner Doorway Jambs, Overhead Lintel & Floor Threshold (1.25m deep!)
  const jambCenterZ = endWallFrontZ - GATE_DEPTH * 0.5;
  const sideJambGeo = track(new THREE.PlaneGeometry(GATE_DEPTH, DOOR_HEIGHT));

  const leftJamb = new THREE.Mesh(sideJambGeo, jambMat);
  leftJamb.rotation.y = Math.PI / 2;
  leftJamb.position.set(-DOOR_WIDTH / 2, DOOR_HEIGHT / 2, jambCenterZ);
  scene.add(leftJamb);

  const rightJamb = new THREE.Mesh(sideJambGeo, jambMat);
  rightJamb.rotation.y = -Math.PI / 2;
  rightJamb.position.set(DOOR_WIDTH / 2, DOOR_HEIGHT / 2, jambCenterZ);
  scene.add(rightJamb);

  const lintelGeo = track(new THREE.PlaneGeometry(DOOR_WIDTH, GATE_DEPTH));
  const topLintel = new THREE.Mesh(lintelGeo, jambMat);
  topLintel.rotation.x = Math.PI / 2;
  topLintel.position.set(0, DOOR_HEIGHT, jambCenterZ);
  scene.add(topLintel);

  const bottomThreshold = new THREE.Mesh(lintelGeo, jambMat);
  bottomThreshold.rotation.x = -Math.PI / 2;
  bottomThreshold.position.set(0, 0.005, jambCenterZ);
  scene.add(bottomThreshold);

  // =========================================================================
  // 3. 11 BALANCED TALL STRAIGHT CARDS — SUBTLE RIGHT-LOW / LEFT-HIGH RHYTHM
  // =========================================================================
  const cardW = 1.26;
  const cardH = 1.76; // Sleek, refined vertical portrait scale without feeling oversized
  const cardAspect = cardW / cardH;

  const cardGeo = track(new THREE.PlaneGeometry(cardW, cardH));
  const captionGeo = track(new THREE.PlaneGeometry(cardW * 0.84, 0.21));
  const reflGeo = track(new THREE.PlaneGeometry(cardW, cardH * 0.50));
  const wireGeo = track(new THREE.BoxGeometry(0.007, 4.6, 0.007));
  const hitProxyGeo = track(new THREE.BoxGeometry(cardW + 0.24, cardH + 0.56, 0.22));

  const sharedHitMat = track(new THREE.MeshBasicMaterial({ visible: false }));
  const textureLoader = new THREE.TextureLoader();

  const cards: FloatingCardEntry[] = [];
  const hitMeshes: THREE.Mesh[] = [];

  environments.forEach((env, idx) => {
    // Card 01 = Right-Low (+1), Card 02 = Left-High (-1), balanced subtle vertical stagger (0.30m)
    const side: -1 | 1 = idx % 2 === 0 ? 1 : -1;
    const z = FIRST_CARD_Z - idx * CARD_SPACING;
    const baseX = side > 0 ? 1.46 : -1.50;
    const baseY = side > 0 ? 1.92 : 2.22;
    // Straight forward-facing museum plates with subtle natural alignment
    const baseRotY = -side * 0.04;

    const group = new THREE.Group();
    group.position.set(baseX, baseY, z);
    group.rotation.y = baseRotY;

    // 1. Frameless Floating Rounded Optical-DOF Living Glass Portal Card
    const placeholderTex = track(createPlaceholderPlateTexture(env, maxAnisotropy));
    const cardMat = track(createFloatingCardMaterial(placeholderTex, cardAspect));
    cardMat.uniforms.uPhase.value = idx * 1.17;
    const cardMesh = new THREE.Mesh(cardGeo, cardMat);
    cardMesh.renderOrder = 4;
    group.add(cardMesh);

    // 2. Bottom-Left Crisp Bold White Module Name ("Tours France" card style)
    const captionTex = track(createFloatingCaptionTexture(env, maxAnisotropy));
    const captionMat = track(
      new THREE.MeshBasicMaterial({
        map: captionTex,
        transparent: true,
        depthWrite: false,
        opacity: 1,
      })
    );
    const captionMesh = new THREE.Mesh(captionGeo, captionMat);
    captionMesh.position.set(0, -cardH / 2 + 0.17, 0.014);
    captionMesh.renderOrder = 5;
    group.add(captionMesh);

    // 3. Minimalist Navy Suspension Filaments up to Ceiling Track
    const wireMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x16324f,
        transparent: true,
        depthWrite: false,
        opacity: 0.16,
      })
    );
    const wireLeft = new THREE.Mesh(wireGeo, wireMat);
    wireLeft.position.set(-cardW * 0.36, cardH / 2 + 2.28, -0.012);
    wireLeft.renderOrder = 3;
    group.add(wireLeft);

    const wireRight = new THREE.Mesh(wireGeo, wireMat);
    wireRight.position.set(cardW * 0.36, cardH / 2 + 2.28, -0.012);
    wireRight.renderOrder = 3;
    group.add(wireRight);

    // 4. Soft Blurred Glossy Floor Reflection Directly Below the Floating Card
    const reflMat = track(createFloorReflectionMaterial(placeholderTex));
    const reflMesh = new THREE.Mesh(reflGeo, reflMat);
    reflMesh.position.set(0, -baseY + 0.02, 0.38);
    reflMesh.rotation.x = -Math.PI / 2;
    reflMesh.renderOrder = 2;
    group.add(reflMesh);

    // Load actual high-res VR world photograph asynchronously
    if (env.image) {
      textureLoader.load(
        env.image,
        (loadedTex) => {
          if (disposed) {
            loadedTex.dispose();
            return;
          }
          loadedTex.colorSpace = THREE.SRGBColorSpace;
          loadedTex.anisotropy = maxAnisotropy;
          loadedTex.minFilter = THREE.LinearMipmapLinearFilter;
          loadedTex.magFilter = THREE.LinearFilter;
          loadedTex.generateMipmaps = true;

          const img = loadedTex.image as HTMLImageElement | undefined;
          let rx = 1;
          let ry = 1;
          let ox = 0;
          let oy = 0;
          if (img && img.width && img.height) {
            const imgAspect = img.width / img.height;
            if (imgAspect > cardAspect) {
              rx = cardAspect / imgAspect;
              ox = (1 - rx) / 2;
            } else {
              ry = imgAspect / cardAspect;
              oy = (1 - ry) / 2;
            }
          }
          cardMat.uniforms.uMap.value = loadedTex;
          cardMat.uniforms.uUvRepeat.value.set(rx, ry);
          cardMat.uniforms.uUvOffset.value.set(ox, oy);

          reflMat.uniforms.uMap.value = loadedTex;
          reflMat.uniforms.uUvRepeat.value.set(rx, ry);
          reflMat.uniforms.uUvOffset.value.set(ox, oy);

          track(loadedTex);
          markDirty();
        },
        undefined,
        () => {
          // Retain clean gradient placeholder if texture load fails
        }
      );
    }

    // 5. Dedicated Layer-1 Raycast Proxy
    const hitMesh = new THREE.Mesh(hitProxyGeo, sharedHitMat);
    hitMesh.position.set(0, -0.1, 0.02);
    hitMesh.layers.set(1);
    hitMesh.userData = { envIndex: idx };
    group.add(hitMesh);
    hitMeshes.push(hitMesh);

    scene.add(group);
    cards.push({
      index: idx,
      side,
      baseX,
      baseY,
      z,
      baseRotY,
      floatPhase: idx * 1.17,
      group,
      cardMat,
      captionMat,
      reflMat,
      wireMat,
      hitMesh,
      hoverLift: 0,
      focusLift: idx === 0 ? 1 : 0,
    });
  });

  // =========================================================================
  // 4. SCROLL CHOREOGRAPHY, CONTINUOUS SUBTLE AIR FLOAT & GATE PASS-THROUGH
  // =========================================================================
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  let disposed = false;
  let isVisible = true;
  let targetScroll = 0;
  let currentScroll = 0;
  let smoothScrollVel = 0;
  let pointerTargetX = 0;
  let pointerTargetY = 0;
  let pointerCurrentX = 0;
  let pointerCurrentY = 0;
  let touchTargetX = 0;
  let touchTargetY = 0;
  let touchCurrentX = 0;
  let touchCurrentY = 0;
  let hoveredIndex: number | null = null;
  let lastReportedActive = -1;
  let lastReportedDoorway = false;
  let lastReportedGateProgress = -1;
  let lastRaycastAt = 0;
  let pointerDownX = 0;
  let pointerDownY = 0;

  let frameId = 0;
  let isTicking = false;
  let lastTimestamp = performance.now();
  let elapsed = 0;
  // Staggered top-down exhibition drop-in state (triggered when Section 04 enters viewport)
  let entranceTriggered = false;
  let entranceElapsed = 0;

  // Continuous smooth scroll timeline across the compact exhibition hallway:
  // 0.00 -> 0.64 : Smoothly glide through all 11 close-up tall cards to the gate threshold
  // 0.64 -> 0.82 : Center onto the glowing doorway & pass physically RIGHT THROUGH it!
  // 0.82 -> 1.00 : Full Headset Showcase before releasing cleanly to Section 05!
  const GALLERY_END_SCROLL = 0.64;
  const GATE_EXIT_SCROLL = 0.82;
  // Balanced foreground close-up distance (~3.55m ahead so Card 01 stands crisp without towering)
  const cardFocalOffset = 3.55;
  const lastViewCamZ = lastCardZ + cardFocalOffset;

  function scrollToCameraZ(s: number): number {
    if (s <= GALLERY_END_SCROLL) {
      const u = THREE.MathUtils.clamp(s / GALLERY_END_SCROLL, 0, 1);
      return THREE.MathUtils.lerp(CAMERA_START_Z, lastViewCamZ, u);
    }
    const g = THREE.MathUtils.clamp(
      (s - GALLERY_END_SCROLL) / (GATE_EXIT_SCROLL - GALLERY_END_SCROLL),
      0,
      1
    );
    const easedG = g * g * (3 - 2 * g);
    return THREE.MathUtils.lerp(lastViewCamZ, cameraPassThroughZ, easedG);
  }

  function getWorldProgress(index: number): number {
    const clampedIdx = Math.max(0, Math.min(count - 1, index));
    if (count <= 1) return 0;
    const targetCamZ = FIRST_CARD_Z - clampedIdx * CARD_SPACING + cardFocalOffset;
    const totalSpan = Math.max(0.01, CAMERA_START_Z - lastViewCamZ);
    const u = THREE.MathUtils.clamp(
      (CAMERA_START_Z - targetCamZ) / totalSpan,
      0,
      1
    );
    return u * GALLERY_END_SCROLL;
  }

  function getDoorwayProgress(): number {
    return 0.88;
  }

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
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
    } else {
      frameId = window.setTimeout(cb, 80);
    }
  }

  function markDirty() {
    if (disposed) return;
    if (!isTicking && isVisible) {
      isTicking = true;
      lastTimestamp = performance.now();
      frameId = requestAnimationFrame(tick);
    }
  }

  function updateScene(delta: number): boolean {
    const dt = Math.min(delta, 0.08);
    elapsed += dt;
    if (entranceTriggered && entranceElapsed < 3.2) {
      entranceElapsed += dt;
    }

    const scrollLambda = isSoftwareGl ? 12 : isMobileGpu ? 8.5 : 6.0;
    const prevScroll = currentScroll;
    currentScroll = THREE.MathUtils.damp(
      currentScroll,
      targetScroll,
      scrollLambda,
      dt
    );
    const rawVel = THREE.MathUtils.clamp(
      (currentScroll - prevScroll) / Math.max(dt, 0.008),
      -0.6,
      0.6
    );
    smoothScrollVel = THREE.MathUtils.damp(smoothScrollVel, rawVel, 8.2, dt);

    pointerCurrentX = THREE.MathUtils.damp(
      pointerCurrentX,
      pointerTargetX,
      5.2,
      dt
    );
    pointerCurrentY = THREE.MathUtils.damp(
      pointerCurrentY,
      pointerTargetY,
      5.2,
      dt
    );
    touchCurrentX = THREE.MathUtils.damp(touchCurrentX, touchTargetX, 6.2, dt);
    touchCurrentY = THREE.MathUtils.damp(touchCurrentY, touchTargetY, 6.2, dt);

    const camZ = scrollToCameraZ(currentScroll);

    // 0 -> 1 from approaching the final gate -> filling viewport -> passing through!
    const gateProgress = THREE.MathUtils.smoothstep(
      currentScroll,
      GALLERY_END_SCROLL,
      GATE_EXIT_SCROLL
    );
    const atDoorway = gateProgress > 0.25;

    if (Math.abs(gateProgress - lastReportedGateProgress) > 0.003) {
      lastReportedGateProgress = gateProgress;
      callbacks.onGatePassChange?.(gateProgress);
    }

    // Active foreground card closest to the optical focal plane
    const focalZ = camZ - cardFocalOffset;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < cards.length; i++) {
      const dz = Math.abs(cards[i].z - focalZ);
      if (dz < bestDist) {
        bestDist = dz;
        bestIdx = i;
      }
    }

    if (bestIdx !== lastReportedActive || atDoorway !== lastReportedDoorway) {
      lastReportedActive = bestIdx;
      lastReportedDoorway = atDoorway;
      callbacks.onActiveIndexChange?.(bestIdx, atDoorway);
    }

    // Subtle horizontal poise toward the active side while keeping eye height steady
    // so Left-High and Right-Low cards show their clear vertical rhythm
    const cardFloat = THREE.MathUtils.clamp(
      (FIRST_CARD_Z + cardFocalOffset - camZ) / CARD_SPACING,
      0,
      Math.max(0, count - 1)
    );
    const swayEnvelope = 1.0 - THREE.MathUtils.smoothstep(gateProgress, 0.0, 0.55);
    const swayWave = Math.cos(cardFloat * Math.PI) * swayEnvelope;

    const inputPanX = pointerCurrentX + touchCurrentX;
    const inputPanY = pointerCurrentY + touchCurrentY;

    const isPortraitViewport = currentAspect < 0.85;
    const parallaxAmt = 1 - gateProgress * 0.92;
    const camSwayScale = isPortraitViewport ? 0.72 : 0.34;
    const camX = swayWave * camSwayScale + inputPanX * 0.24 * parallaxAmt;
    const targetEyeY = THREE.MathUtils.lerp(
      CAMERA_EYE_Y,
      DOOR_HEIGHT * 0.5,
      gateProgress
    );
    const camY = targetEyeY + inputPanY * 0.14 * parallaxAmt;

    camera.position.set(camX, camY, camZ);
    _lookTarget.set(
      swayWave * (isPortraitViewport ? 0.44 : 0.18) + inputPanX * 0.38 * parallaxAmt,
      targetEyeY - 0.02 + inputPanY * 0.16 * parallaxAmt,
      camZ - 12.0
    );
    camera.lookAt(_lookTarget);
    // Subtle inertia-damped glide banking tied to corridor scroll velocity
    camera.rotation.z += -smoothScrollVel * 0.018 * swayEnvelope;

    for (let i = 0; i < roomMats.length; i++) {
      roomMats[i].uniforms.uCamZ.value = camZ;
    }

    const totalEntranceDuration = (count - 1) * 0.095 + 0.78;
    const entranceAnimating =
      entranceTriggered && entranceElapsed < totalEntranceDuration;

    // Animate every suspended exhibition card (staggered drop-in + living air sway + foreground focus lift & turn + optical DOF + shoulder bank)
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      const isHovered = hoveredIndex === i && gateProgress < 0.35;
      c.hoverLift = THREE.MathUtils.damp(c.hoverLift, isHovered ? 1 : 0, 9, dt);

      // Staggered top-down drop-in cascade when Section 04 enters view
      const staggerDelay = i * 0.095;
      const dropRaw = entranceTriggered
        ? THREE.MathUtils.clamp((entranceElapsed - staggerDelay) / 0.72, 0, 1)
        : 0;
      const dropEase = 1 - Math.pow(1 - dropRaw, 4);
      const dropOffsetY = (1 - dropEase) * 3.85;
      const dropPitchX = -(1 - dropEase) * 0.14;
      const dropAlpha = THREE.MathUtils.smoothstep(dropRaw, 0.0, 0.32);

      // Multi-axis organic exhibition air float so cards feel suspended in gentle gallery air (skipped on low-power/mobile for battery)
      const airBobY = useLightProfile
        ? 0
        : Math.sin(elapsed * 1.05 + c.floatPhase) * 0.058 * dropEase;
      const airSwayX = useLightProfile
        ? 0
        : Math.cos(elapsed * 0.74 + c.floatPhase) * 0.026 * dropEase;
      const airRollZ = useLightProfile
        ? 0
        : Math.sin(elapsed * 0.68 + c.floatPhase * 1.3) * 0.016 * dropEase;
      const airPitchX = useLightProfile
        ? 0
        : Math.cos(elapsed * 0.82 + c.floatPhase) * 0.014 * dropEase;

      // Distance from camera along -Z: positive = ahead of camera, negative = behind camera
      const distAhead = camZ - c.z;
      const distFromFocal = Math.abs(distAhead - cardFocalOffset);

      // Smooth focus awakening only as a card approaches the close foreground sweet spot (~3.15m)
      const targetFocus =
        1.0 - THREE.MathUtils.smoothstep(distFromFocal, 0.45, 2.75);
      c.focusLift = THREE.MathUtils.damp(c.focusLift, targetFocus, 7.5, dt);

      // Keep active close-up card solid down to ~1.95m before smoothly gliding past the shoulder
      const passOut = 1.0 - THREE.MathUtils.smoothstep(distAhead, 0.55, 1.95);
      const farFade = 1.0 - THREE.MathUtils.smoothstep(distAhead, 18.0, 36.0);
      const opacity =
        distAhead < 0.42
          ? 0
          : THREE.MathUtils.clamp(
              (1.0 - passOut * 0.95) * farFade * dropAlpha,
              0,
              1
            );

      // Keep every photograph crystal sharp HD with zero blur or dimming
      const effectiveBlur = 0;
      const dim = 1.0;

      c.group.position.set(
        c.baseX +
          airSwayX +
          c.side * passOut * 0.48 -
          c.side * (c.focusLift * 0.06 + c.hoverLift * 0.12),
        c.baseY +
          dropOffsetY +
          airBobY +
          c.focusLift * 0.045 +
          c.hoverLift * 0.055,
        c.z + c.focusLift * 0.14 + c.hoverLift * 0.22
      );
      c.group.rotation.x = dropPitchX + airPitchX - c.hoverLift * 0.02;
      // Keep tall cards straight and clean throughout scroll, banking lightly on pass-out
      c.group.rotation.y =
        c.baseRotY * (1.0 - c.focusLift * 0.5 - c.hoverLift * 0.6) +
        c.side * passOut * 0.10 +
        Math.sin(elapsed * 0.55 + c.floatPhase) * 0.012 * dropEase;
      c.group.rotation.z =
        airRollZ - c.side * passOut * 0.03 - c.side * c.hoverLift * 0.014;

      const scaleBoost = 1.0 + c.focusLift * 0.028 + c.hoverLift * 0.04;
      c.group.scale.setScalar(scaleBoost);
      c.group.visible = opacity > 0.01 && gateProgress < 0.96;

      c.cardMat.depthWrite = opacity > 0.82;
      c.cardMat.uniforms.uBlur.value = effectiveBlur;
      c.cardMat.uniforms.uFocus.value = c.focusLift;
      c.cardMat.uniforms.uHover.value = c.hoverLift;
      c.cardMat.uniforms.uDim.value = dim;
      c.cardMat.uniforms.uOpacity.value = opacity;
      c.cardMat.uniforms.uTime.value = elapsed;
      c.cardMat.uniforms.uParallax.value.set(
        inputPanX * 0.5 + swayWave * 0.35,
        inputPanY * 0.5
      );

      c.captionMat.opacity = opacity;

      // Subtle suspension filaments fade cleanly with each card
      c.wireMat.opacity = opacity * 0.28;

      // Rich warm reflection pool on smooth limestone floor under focused card
      c.reflMat.uniforms.uOpacity.value =
        opacity * (0.14 * dim + c.focusLift * 0.05 + c.hoverLift * 0.05) * dropEase;
    }

    // Keep animating during entrance cascade or continuous subtle float on desktop GPUs (mobile sleeps cleanly when settled)
    if (entranceAnimating || (!useLightProfile && lastReportedGateProgress < 0.985)) {
      return false;
    }

    const settled =
      Math.abs(currentScroll - targetScroll) < 0.0002 &&
      Math.abs(smoothScrollVel) < 0.001 &&
      Math.abs(pointerCurrentX - pointerTargetX) < 0.001 &&
      Math.abs(pointerCurrentY - pointerTargetY) < 0.001 &&
      Math.abs(touchCurrentX - touchTargetX) < 0.001 &&
      Math.abs(touchCurrentY - touchTargetY) < 0.001;

    return settled;
  }

  function tick(now: number) {
    if (disposed || !isVisible) {
      isTicking = false;
      return;
    }

    const delta = Math.max(0.001, (now - lastTimestamp) / 1000);
    lastTimestamp = now;

    const settled = updateScene(delta);
    if (lastReportedGateProgress < 0.995) {
      renderer.render(scene, camera);
    }

    if (settled) {
      isTicking = false;
      return;
    }

    if (isSoftwareGl) {
      afterDraw(() => {
        if (!disposed && isVisible) {
          lastTimestamp = performance.now();
          tick(lastTimestamp);
        } else {
          isTicking = false;
        }
      });
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  // Pointer parallax + throttled Layer-1 raycasting
  function updatePointerNdc(clientX: number, clientY: number) {
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }

  function performRaycast(): number | null {
    if (lastReportedGateProgress > 0.45) return null;
    _raycaster.layers.set(1);
    _raycaster.setFromCamera(_pointerNdc, camera);
    const hits = _raycaster.intersectObjects(hitMeshes, false);
    for (let i = 0; i < hits.length; i++) {
      const hit = hits[i];
      if (hit.distance > 0.7 && hit.distance < 22) {
        const idx = hit.object.userData?.envIndex;
        if (typeof idx === 'number' && cards[idx]?.group.visible) {
          return idx;
        }
      }
    }
    return null;
  }

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    updatePointerNdc(e.clientX, e.clientY);
    pointerTargetX = THREE.MathUtils.clamp(_pointerNdc.x, -1, 1);
    pointerTargetY = THREE.MathUtils.clamp(_pointerNdc.y, -1, 1);

    const now = performance.now();
    if (now - lastRaycastAt >= 45) {
      lastRaycastAt = now;
      const hitIdx = performRaycast();
      if (hitIdx !== hoveredIndex) {
        hoveredIndex = hitIdx;
        renderer.domElement.style.cursor =
          hitIdx !== null ? 'pointer' : 'default';
        callbacks.onHoverIndexChange?.(hitIdx);
      }
    }
    markDirty();
  };

  const onPointerLeave = () => {
    pointerTargetX = 0;
    pointerTargetY = 0;
    if (hoveredIndex !== null) {
      hoveredIndex = null;
      renderer.domElement.style.cursor = 'default';
      callbacks.onHoverIndexChange?.(null);
    }
    markDirty();
  };

  const onPointerDown = (e: PointerEvent) => {
    pointerDownX = e.clientX;
    pointerDownY = e.clientY;
  };

  const onPointerUp = (e: PointerEvent) => {
    const moved = Math.hypot(
      e.clientX - pointerDownX,
      e.clientY - pointerDownY
    );
    if (moved > 10) return;
    updatePointerNdc(e.clientX, e.clientY);
    const hitIdx = performRaycast();
    if (hitIdx !== null) {
      callbacks.onSelectIndex?.(hitIdx);
    }
  };

  const domEl = renderer.domElement;
  domEl.addEventListener('pointermove', onPointerMove, { passive: true });
  domEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
  domEl.addEventListener('pointerdown', onPointerDown, { passive: true });
  domEl.addEventListener('pointerup', onPointerUp, { passive: true });

  const resize = () => {
    if (disposed) return;
    const w = Math.max(container.clientWidth, 320);
    const h = Math.max(container.clientHeight, 320);
    currentAspect = w / h;
    camera.fov = getFovForViewport(w, h);
    camera.aspect = currentAspect;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    markDirty();
  };

  markDirty();

  return {
    setScrollProgress(progress: number) {
      targetScroll = THREE.MathUtils.clamp(progress, 0, 1);
      markDirty();
    },
    setTouchPan(nx: number, ny: number) {
      touchTargetX = THREE.MathUtils.clamp(nx, -1, 1);
      touchTargetY = THREE.MathUtils.clamp(ny, -1, 1);
      markDirty();
    },
    setVisible(visible: boolean) {
      isVisible = visible;
      if (visible) {
        markDirty();
      } else {
        cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        isTicking = false;
      }
    },
    triggerEntranceDrop() {
      if (entranceTriggered) return;
      entranceTriggered = true;
      entranceElapsed = 0;
      markDirty();
    },
    getWorldProgress,
    getDoorwayProgress,
    resize,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('pointerleave', onPointerLeave);
      domEl.removeEventListener('pointerdown', onPointerDown);
      domEl.removeEventListener('pointerup', onPointerUp);
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    },
  };
}
