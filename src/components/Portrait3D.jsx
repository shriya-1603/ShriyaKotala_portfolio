'use client';

/**
 * Portrait3D
 * WebGL portrait built from "Eight Direction Gaze 3D Cartoon.mp4".
 *
 *  - 17 frames of the video (forward + 16 gaze directions) live in /public/portrait3d.
 *  - Each frame is cut out of its cream background in the shader, and a depth map is
 *    generated in the browser from the silhouette (blurred mask → rounded volume).
 *  - The image is drawn on a finely subdivided plane displaced by that depth, so when the
 *    plane turns toward the cursor the face, hair and shoulders show real parallax,
 *    lit by a key light that follows the cursor.
 *  - The frame whose gaze is closest to the cursor direction cross-fades in.
 *
 * Falls back to the flat CursorPortrait when WebGL is unavailable.
 * Recording: ?record=linkedin plays a scripted cursor circle and downloads a webm.
 */

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import CursorPortrait from './CursorPortrait';

const V = 1; // bump when images change (cache-busting)
const src = (n) => `/portrait3d/f${n}.jpg?v=${V}`;

// Gaze direction of each frame on screen (deg, 0 = right, 90 = up).
const FRAMES = [
  { n: '001' }, // forward
  { n: '003', angle: 90 },
  { n: '004', angle: 55 },
  { n: '005', angle: 30 },
  { n: '006', angle: 10 },
  { n: '007', angle: 350 },
  { n: '008', angle: 325 },
  { n: '009', angle: 305 },
  { n: '010', angle: 285 },
  { n: '011', angle: 270 },
  { n: '012', angle: 252 },
  { n: '013', angle: 228 },
  { n: '014', angle: 198 },
  { n: '015', angle: 180 },
  { n: '016', angle: 160 },
  { n: '017', angle: 132 },
  { n: '018', angle: 108 },
];

const DEAD_ZONE = 0.13;
const HYST_R = 0.03;
const HYST_DEG = 7;
const FADE_TIME = 0.09;
const MAX_YAW = 0.42; // radians
const MAX_PITCH = 0.26;
const RECORD_FPS = 30;
const RECORD_DURATION = 8;

const angleDiff = (a, b) => {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};

function pickFrame(nx, ny, current) {
  const r = Math.hypot(nx, ny);
  if (r < (current === 0 ? DEAD_ZONE + HYST_R : DEAD_ZONE - HYST_R)) return 0;
  let deg = (Math.atan2(-ny, nx) * 180) / Math.PI;
  if (deg < 0) deg += 360;
  let best = 1;
  let bestD = Infinity;
  for (let i = 1; i < FRAMES.length; i++) {
    const d = angleDiff(deg, FRAMES[i].angle);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  if (current > 0 && current !== best && angleDiff(deg, FRAMES[current].angle) < bestD + HYST_DEG) {
    return current;
  }
  return best;
}

function recordCursor(t) {
  if (t < 0.8 || t > RECORD_DURATION - 0.8) return { x: 0, y: 0 };
  const a = ((t - 0.8) / (RECORD_DURATION - 1.6)) * Math.PI * 2;
  return { x: Math.cos(a) * 0.7, y: -Math.sin(a) * 0.7 };
}

// ── Depth from silhouette ───────────────────────────────────────────────────
// R = rounded depth (heavily blurred mask), G = soft silhouette mask.
function buildDepthTexture(img, bg) {
  const W = 160;
  const H = Math.round((W * img.height) / img.width);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, W, H);
  const px = ctx.getImageData(0, 0, W, H).data;

  const mask = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const dr = px[i * 4] - bg[0];
    const dg = px[i * 4 + 1] - bg[1];
    const db = px[i * 4 + 2] - bg[2];
    const d = Math.sqrt(dr * dr + dg * dg + db * db) / 441;
    mask[i] = Math.max(0, Math.min(1, (d - 0.05) / 0.08));
  }

  const blur = (input, radius, passes) => {
    let a = Float32Array.from(input);
    let b = new Float32Array(W * H);
    for (let p = 0; p < passes; p++) {
      for (let y = 0; y < H; y++) {
        let acc = 0;
        for (let x = -radius; x <= radius; x++) acc += a[y * W + Math.min(W - 1, Math.max(0, x))];
        for (let x = 0; x < W; x++) {
          b[y * W + x] = acc / (2 * radius + 1);
          acc += a[y * W + Math.min(W - 1, x + radius + 1)] - a[y * W + Math.max(0, x - radius)];
        }
      }
      for (let x = 0; x < W; x++) {
        let acc = 0;
        for (let y = -radius; y <= radius; y++) acc += b[Math.min(H - 1, Math.max(0, y)) * W + x];
        for (let y = 0; y < H; y++) {
          a[y * W + x] = acc / (2 * radius + 1);
          acc += b[Math.min(H - 1, y + radius + 1) * W + x] - b[Math.max(0, y - radius) * W + x];
        }
      }
    }
    return a;
  };

  const soft = blur(mask, 1, 1);
  const vol = blur(mask, 9, 3);
  const data = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const o = ((H - 1 - y) * W + x) * 4; // flip Y for GL
      const depth = Math.sqrt(Math.min(1, vol[i] * 1.15)) * Math.min(1, soft[i] * 1.6);
      data[o] = Math.round(depth * 255);
      data[o + 1] = Math.round(soft[i] * 255);
      data[o + 2] = 0;
      data[o + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function sampleBackground(img) {
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const pts = [
    [4, 4],
    [img.width - 12, 4],
    [4, img.height * 0.45],
    [img.width - 12, img.height * 0.45],
  ];
  const sum = [0, 0, 0];
  for (const [x, y] of pts) {
    const d = ctx.getImageData(x, y, 8, 8).data;
    for (let i = 0; i < d.length; i += 4) {
      sum[0] += d[i];
      sum[1] += d[i + 1];
      sum[2] += d[i + 2];
    }
  }
  const n = pts.length * 64;
  return sum.map((v) => v / n);
}

const vertexShader = /* glsl */ `
  uniform sampler2D uDepthA;
  uniform sampler2D uDepthB;
  uniform float uMix;
  uniform float uDepthScale;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  float depthAt(vec2 uv) {
    return mix(texture2D(uDepthA, uv).r, texture2D(uDepthB, uv).r, uMix);
  }

  void main() {
    vUv = uv;
    float d = depthAt(uv);
    vec3 pos = position;
    pos.z += d * uDepthScale;
    // gentle breathing in the shoulders
    pos.y += sin(uTime * 1.6) * 0.008 * (1.0 - uv.y);

    float e = 1.0 / 120.0;
    float dx = depthAt(uv + vec2(e, 0.0)) - depthAt(uv - vec2(e, 0.0));
    float dy = depthAt(uv + vec2(0.0, e)) - depthAt(uv - vec2(0.0, e));
    vec3 n = normalize(vec3(-dx * uDepthScale * 28.0, -dy * uDepthScale * 28.0, 1.0));
    vNormal = normalize(normalMatrix * n);

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uColorA;
  uniform sampler2D uColorB;
  uniform sampler2D uDepthA;
  uniform sampler2D uDepthB;
  uniform float uMix;
  uniform vec3 uBg;
  uniform vec3 uLightDir;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  float keyAlpha(vec3 c, vec2 depthTex) {
    float a = smoothstep(0.05, 0.13, distance(c, uBg));
    // solid inside the silhouette so highlights on skin never punch holes
    return max(a, smoothstep(0.75, 0.95, depthTex.g)) * smoothstep(0.02, 0.25, depthTex.g);
  }

  void main() {
    vec4 ca = texture2D(uColorA, vUv);
    vec4 cb = texture2D(uColorB, vUv);
    float aa = keyAlpha(ca.rgb, texture2D(uDepthA, vUv).rg);
    float ab = keyAlpha(cb.rgb, texture2D(uDepthB, vUv).rg);
    float key = mix(aa, ab, uMix);
    // fade the bottom crop and side edges
    float edge = smoothstep(0.0, 0.2, vUv.y) * smoothstep(0.0, 0.025, vUv.x) * smoothstep(1.0, 0.975, vUv.x);
    float alpha = key * edge;
    if (alpha < 0.01) discard;

    vec3 col = mix(ca.rgb, cb.rgb, uMix);
    // remove the cream background only from soft edge pixels (hair wisps)
    if (key < 0.98) {
      col = clamp((col - uBg * (1.0 - key)) / max(key, 0.5), 0.0, 1.0);
    }

    // Subtle, neutral lighting: brightness only, never a hue shift
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewPos);
    vec3 l = normalize(uLightDir);
    float shade = 0.97 + 0.07 * dot(n, l);
    float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0) * 0.05;
    col = col * shade + rim;

    gl_FragColor = vec4(col, alpha);
  }
`;

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function Portrait3D({ recordingMode = false }) {
  const wrapRef = useRef(null);
  const mountRef = useRef(null);
  const clientRef = useRef(null);
  const recCursorRef = useRef({ x: -200, y: -200 });
  const canvasRef = useRef(null);

  const [supported, setSupported] = useState(true);
  const [ready, setReady] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [recCursorPos, setRecCursorPos] = useState({ x: -200, y: -200 });

  useEffect(() => {
    if (!webglAvailable()) setSupported(false);
  }, []);

  // ── Three.js scene ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!supported) return;
    const mount = mountRef.current;
    if (!mount) return;

    let disposed = false;
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      preserveDrawingBuffer: recordingMode,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    mount.appendChild(renderer.domElement);
    renderer.domElement.className = 'portrait-3d-canvas';
    canvasRef.current = renderer.domElement;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
    camera.position.set(0, 0, 4.2);

    const ASPECT = 768 / 528;
    const PLANE_H = 1.6;
    const geometry = new THREE.PlaneGeometry(PLANE_H * ASPECT, PLANE_H, 220, 150);
    const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
    blank.needsUpdate = true;
    const uniforms = {
      uColorA: { value: blank },
      uColorB: { value: blank },
      uDepthA: { value: blank },
      uDepthB: { value: blank },
      uMix: { value: 0 },
      uDepthScale: { value: 0.38 },
      uTime: { value: 0 },
      uBg: { value: new THREE.Vector3(0.93, 0.89, 0.88) },
      uLightDir: { value: new THREE.Vector3(-0.4, 0.5, 1) },
    };
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
    });
    const mesh = new THREE.Mesh(geometry, material);
    const pivot = new THREE.Group(); // rotate around the head, not the plane center
    pivot.position.set(0, 0.12, 0.2);
    mesh.position.set(0, -0.12, -0.2);
    pivot.add(mesh);
    scene.add(pivot);

    const fit = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      camera.aspect = w / h;
      // Fit the plane (plus room for rotation) inside the box
      const vFov = (camera.fov * Math.PI) / 180;
      const needH = PLANE_H * 1.08;
      const needW = PLANE_H * ASPECT * 1.12;
      const distH = needH / 2 / Math.tan(vFov / 2);
      const distW = needW / 2 / (Math.tan(vFov / 2) * camera.aspect);
      camera.position.z = Math.max(distH, distW);
      camera.updateProjectionMatrix();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(mount);

    // ── Load frames ─────────────────────────────────────────────────────────
    const colorTex = new Array(FRAMES.length).fill(null);
    const depthTex = new Array(FRAMES.length).fill(null);
    let bg = null;
    const loader = new THREE.TextureLoader();
    const loadFrame = (i) =>
      new Promise((resolve) => {
        loader.load(
          src(FRAMES[i].n),
          (tex) => {
            if (disposed) return resolve();
            // Keep raw sRGB values: the custom shader writes them straight to the
            // canvas, so no linear decode/encode (that made the skin red and dark).
            tex.colorSpace = THREE.NoColorSpace;
            tex.minFilter = THREE.LinearFilter;
            tex.generateMipmaps = false;
            if (!bg) {
              bg = sampleBackground(tex.image);
              uniforms.uBg.value.set(bg[0] / 255, bg[1] / 255, bg[2] / 255);
            }
            depthTex[i] = buildDepthTexture(tex.image, bg);
            colorTex[i] = tex;
            resolve();
          },
          undefined,
          () => resolve()
        );
      });

    (async () => {
      await loadFrame(0);
      if (disposed) return;
      uniforms.uColorA.value = uniforms.uColorB.value = colorTex[0];
      uniforms.uDepthA.value = uniforms.uDepthB.value = depthTex[0];
      setReady(true);
      for (let i = 1; i < FRAMES.length && !disposed; i++) await loadFrame(i);
    })();

    // ── Animation ───────────────────────────────────────────────────────────
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const smooth = { x: 0, y: 0 };
    let shown = 0; // frame in slot A
    let incoming = 0; // frame in slot B
    let current = 0; // picked frame
    let mix = 0;
    let last = null;
    let start = null;
    let raf;

    const loop = (ts) => {
      const dt = last == null ? 0.016 : Math.min(0.25, (ts - last) / 1000);
      last = ts;
      const t = ts / 1000;

      // Pointer, normalized to the viewport and centered on the face
      let p = { x: 0, y: 0 };
      const r = wrapRef.current?.getBoundingClientRect();
      if (recordingMode) {
        if (start == null) start = ts;
        p = recordCursor((ts - start) / 1000);
        if (r) {
          recCursorRef.current = {
            x: r.left + r.width / 2 + p.x * (window.innerWidth / 2),
            y: r.top + r.height * 0.42 + p.y * (window.innerHeight / 2),
          };
        }
      } else if (clientRef.current && r) {
        const c = clientRef.current;
        p = {
          x: Math.max(-1, Math.min(1, (c.x - (r.left + r.width / 2)) / (window.innerWidth / 2))),
          y: Math.max(-1, Math.min(1, (c.y - (r.top + r.height * 0.42)) / (window.innerHeight / 2))),
        };
      }
      const k = 1 - Math.exp(-dt / 0.14);
      smooth.x += (p.x - smooth.x) * k;
      smooth.y += (p.y - smooth.y) * k;

      // Frame selection + cross-fade between slot A and B
      current = pickFrame(smooth.x, smooth.y, current);
      if (current !== incoming && colorTex[current]) {
        if (mix > 0.5) {
          shown = incoming;
          uniforms.uColorA.value = colorTex[shown];
          uniforms.uDepthA.value = depthTex[shown];
          mix = 0;
        }
        incoming = current;
        uniforms.uColorB.value = colorTex[incoming];
        uniforms.uDepthB.value = depthTex[incoming];
      }
      mix += ((incoming === shown ? 0 : 1) - mix) * (reduceMotion ? 1 : 1 - Math.exp(-dt / FADE_TIME));
      if (incoming !== shown && mix > 0.995) {
        shown = incoming;
        uniforms.uColorA.value = colorTex[shown];
        uniforms.uDepthA.value = depthTex[shown];
        mix = 0;
      }
      uniforms.uMix.value = mix;
      uniforms.uTime.value = t;

      // 3D turn toward the cursor + idle sway
      const motion = reduceMotion ? 0.35 : 1;
      const idleX = reduceMotion ? 0 : Math.sin(t * 0.7) * 0.02;
      const idleY = reduceMotion ? 0 : Math.sin(t * 0.9 + 1) * 0.015;
      pivot.rotation.y = (smooth.x * MAX_YAW + idleX) * motion;
      pivot.rotation.x = (smooth.y * MAX_PITCH + idleY) * motion;
      pivot.rotation.z = -smooth.x * 0.04 * motion;
      pivot.position.x = smooth.x * 0.05 * motion;

      // Key light follows the cursor a little
      uniforms.uLightDir.value.set(-0.35 + smooth.x * 0.6, 0.55 - smooth.y * 0.5, 1.0);

      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      geometry.dispose();
      material.dispose();
      colorTex.forEach((tx) => tx?.dispose());
      depthTex.forEach((tx) => tx?.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [supported, recordingMode]);

  // ── Pointer tracking ───────────────────────────────────────────────────────
  useEffect(() => {
    if (recordingMode || !supported) return;
    const onMove = (e) => {
      clientRef.current = { x: e.clientX, y: e.clientY };
      setShowHint(false);
    };
    const onLeave = () => {
      clientRef.current = null;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
    };
  }, [recordingMode, supported]);

  // ── Recording overlay + capture ────────────────────────────────────────────
  useEffect(() => {
    if (!recordingMode || !supported) return;
    const id = setInterval(() => setRecCursorPos({ ...recCursorRef.current }), 16);
    let mr, stopTimer;
    const begin = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      try {
        const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
          ? 'video/webm;codecs=vp9'
          : 'video/webm';
        mr = new MediaRecorder(canvas.captureStream(RECORD_FPS), { mimeType, videoBitsPerSecond: 8_000_000 });
        const chunks = [];
        mr.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data);
        mr.onstop = () => {
          const url = URL.createObjectURL(new Blob(chunks, { type: 'video/webm' }));
          const a = document.createElement('a');
          a.href = url;
          a.download = 'linkedin-character.webm';
          a.click();
          URL.revokeObjectURL(url);
          setIsRecording(false);
        };
        mr.start();
        setIsRecording(true);
        stopTimer = setTimeout(() => mr.state !== 'inactive' && mr.stop(), RECORD_DURATION * 1000);
      } catch (err) {
        console.error('MediaRecorder error:', err);
      }
    };
    const delay = setTimeout(begin, 800);
    return () => {
      clearInterval(id);
      clearTimeout(delay);
      clearTimeout(stopTimer);
      if (mr && mr.state !== 'inactive') mr.stop();
    };
  }, [recordingMode, supported]);

  if (!supported) return <CursorPortrait recordingMode={recordingMode} />;

  return (
    <div ref={wrapRef} className="hero-portrait portrait-3d visible">
      <div ref={mountRef} className="portrait-3d-stage" role="img"
        aria-label="3D portrait of Shriya Kotala that turns to look at your cursor" />
      {!ready && <img src={src('001')} alt="" className="portrait-3d-fallback" />}

      {showHint && !recordingMode && (
        <div className="hero-portrait-hint">
          <span className="hint-pulse-dot" />
          Move cursor to interact
        </div>
      )}
      {recordingMode && (
        <div
          className="record-cursor-dot"
          style={{ transform: `translate(calc(${recCursorPos.x}px - 50%), calc(${recCursorPos.y}px - 50%))` }}
          aria-hidden="true"
        />
      )}
      {recordingMode && isRecording && <div className="record-badge">● REC ({RECORD_DURATION}s)</div>}
    </div>
  );
}
