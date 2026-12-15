'use client';

/**
 * CursorPortrait
 * Cursor-interactive portrait built from the "Eight Direction Gaze 3D Cartoon"
 * video. Nine poses (forward + 8 directions) were extracted to /public/portrait.
 * The portrait looks toward the cursor: the pose nearest the cursor's direction
 * (relative to the portrait's center) cross-fades in, with a subtle 3D tilt.
 *
 * Recording: ?record=linkedin plays a scripted cursor path and downloads a webm.
 */

import { useRef, useEffect, useState, useCallback } from 'react';

// Screen directions (angle in degrees, 0 = right, 90 = up).
const V = 2; // bump when the pose images change (cache-busting)
const POSES = [
  { key: 'center', src: `/portrait/center.jpg?v=${V}` },
  { key: 'right', src: `/portrait/right.jpg?v=${V}`, angle: 0 },
  { key: 'up-right', src: `/portrait/up-right.jpg?v=${V}`, angle: 45 },
  { key: 'up', src: `/portrait/up.jpg?v=${V}`, angle: 90 },
  { key: 'up-left', src: `/portrait/up-left.jpg?v=${V}`, angle: 135 },
  { key: 'left', src: `/portrait/left.jpg?v=${V}`, angle: 180 },
  { key: 'down-left', src: `/portrait/down-left.jpg?v=${V}`, angle: 225 },
  { key: 'down', src: `/portrait/down.jpg?v=${V}`, angle: 270 },
  { key: 'down-right', src: `/portrait/down-right.jpg?v=${V}`, angle: 315 },
];

const DEAD_ZONE = 0.14; // normalized radius around the face that keeps her looking forward
const FADE_TIME = 0.11; // seconds (time constant of the cross-fade)
const MAX_TILT = 7; // degrees

const RECORD_FPS = 30;
const RECORD_DURATION = 8;

const HYSTERESIS_DEG = 6;
const HYSTERESIS_R = 0.03;

function angleDiff(a, b) {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

// Nearest pose to the cursor direction, sticky around boundaries to avoid flicker.
function pickPose(nx, ny, current) {
  const r = Math.hypot(nx, ny);
  const zone = current === 0 ? DEAD_ZONE + HYSTERESIS_R : DEAD_ZONE - HYSTERESIS_R;
  if (r < zone) return 0;
  let deg = (Math.atan2(-ny, nx) * 180) / Math.PI;
  if (deg < 0) deg += 360;
  let best = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < POSES.length; i++) {
    const d = angleDiff(deg, POSES[i].angle);
    if (d < bestDiff) {
      bestDiff = d;
      best = i;
    }
  }
  if (current > 0 && best !== current && angleDiff(deg, POSES[current].angle) < 22.5 + HYSTERESIS_DEG) {
    return current;
  }
  return best;
}

// Scripted cursor for recording: hold forward, then sweep a slow circle.
function recordCursor(t) {
  if (t < 0.8 || t > RECORD_DURATION - 0.8) return { x: 0, y: 0 };
  const a = ((t - 0.8) / (RECORD_DURATION - 1.6)) * Math.PI * 2;
  return { x: Math.cos(a) * 0.7, y: -Math.sin(a) * 0.7 };
}

export default function CursorPortrait({ recordingMode = false }) {
  const wrapRef = useRef(null);
  const tiltRef = useRef(null);
  const canvasRef = useRef(null);
  const imagesRef = useRef([]);
  const weightsRef = useRef(POSES.map((_, i) => (i === 0 ? 1 : 0)));
  const pointerRef = useRef({ x: 0, y: 0 }); // normalized, -1..1, +y = down
  const clientRef = useRef(null); // last cursor position in viewport px (null = away)
  const poseRef = useRef(0);
  const smoothRef = useRef({ x: 0, y: 0 });
  const recCursorRef = useRef({ x: -200, y: -200 });

  const [ready, setReady] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [recCursorPos, setRecCursorPos] = useState({ x: -200, y: -200 });

  // ── Draw: weighted blend of poses, object-fit: cover ──────────────────────
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || canvas.width === 0 || canvas.height === 0) return;
    const cw = canvas.width;
    const ch = canvas.height;
    ctx.clearRect(0, 0, cw, ch);

    let acc = 0;
    const w = weightsRef.current;
    for (let i = 0; i < POSES.length; i++) {
      const img = imagesRef.current[i];
      if (!img || w[i] < 0.002) continue;
      acc += w[i];
      // Sequential "over" compositing: alpha_k = w_k / sum(w_0..w_k)
      ctx.globalAlpha = Math.min(1, w[i] / acc);
      const ir = img.width / img.height;
      const cr = cw / ch;
      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (ir > cr) {
        sw = sh * cr;
        sx = (img.width - sw) / 2;
      } else {
        sh = sw / cr;
        sy = (img.height - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
    }
    ctx.globalAlpha = 1;
  }, []);

  // ── Preload poses (center first) ───────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    POSES.forEach((pose, i) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (cancelled) return;
        imagesRef.current[i] = img;
        if (i === 0) {
          setReady(true);
          draw();
        }
      };
      img.src = pose.src;
    });
    return () => {
      cancelled = true;
    };
  }, [draw]);

  // ── Canvas sizing ──────────────────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const setSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
        draw();
      }
    };
    setSize();
    const ro = new ResizeObserver(setSize);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [draw]);

  // ── Pointer tracking (relative to the portrait's face) ─────────────────────
  useEffect(() => {
    if (recordingMode) return;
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
  }, [recordingMode]);

  // ── Animation loop ─────────────────────────────────────────────────────────
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf;
    let last = null;
    let start = null;

    const loop = (ts) => {
      const dt = last == null ? 0.016 : Math.min(0.25, (ts - last) / 1000);
      last = ts;

      if (recordingMode) {
        if (start == null) start = ts;
        const p = recordCursor((ts - start) / 1000);
        pointerRef.current = p;
        const r = wrapRef.current?.getBoundingClientRect();
        if (r) {
          recCursorRef.current = {
            x: r.left + r.width / 2 + p.x * (window.innerWidth / 2),
            y: r.top + r.height * 0.4 + p.y * (window.innerHeight / 2),
          };
        }
      } else {
        // Measure against the portrait's live position so scrolling stays accurate
        const c = clientRef.current;
        const r = wrapRef.current?.getBoundingClientRect();
        if (c && r) {
          const nx = (c.x - (r.left + r.width / 2)) / (window.innerWidth / 2);
          const ny = (c.y - (r.top + r.height * 0.4)) / (window.innerHeight / 2); // eye level
          pointerRef.current = {
            x: Math.max(-1, Math.min(1, nx)),
            y: Math.max(-1, Math.min(1, ny)),
          };
        } else {
          pointerRef.current = { x: 0, y: 0 };
        }
      }

      // Smoothed pointer → drives tilt and pose choice
      const s = smoothRef.current;
      const k = 1 - Math.exp(-dt / 0.12);
      s.x += (pointerRef.current.x - s.x) * k;
      s.y += (pointerRef.current.y - s.y) * k;

      const target = pickPose(s.x, s.y, poseRef.current);
      poseRef.current = target;
      const f = reduceMotion ? 1 : 1 - Math.exp(-dt / FADE_TIME);
      const w = weightsRef.current;
      for (let i = 0; i < w.length; i++) {
        w[i] += ((i === target ? 1 : 0) - w[i]) * f;
      }
      draw();

      if (tiltRef.current && !reduceMotion) {
        const breathe = 1 + Math.sin(ts / 1000 * 1.6) * 0.004;
        tiltRef.current.style.transform =
          `perspective(1200px) rotateY(${(s.x * MAX_TILT).toFixed(2)}deg) ` +
          `rotateX(${(-s.y * MAX_TILT * 0.7).toFixed(2)}deg) ` +
          `translate3d(${(s.x * 6).toFixed(1)}px, ${(s.y * 4).toFixed(1)}px, 0) scale(${breathe.toFixed(4)})`;
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [recordingMode, draw]);

  // ── Recording overlay + MediaRecorder capture ──────────────────────────────
  useEffect(() => {
    if (!recordingMode) return;
    const id = setInterval(() => setRecCursorPos({ ...recCursorRef.current }), 16);
    return () => clearInterval(id);
  }, [recordingMode]);

  useEffect(() => {
    if (!recordingMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    let mr, stopTimer;
    const begin = () => {
      try {
        const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
          ? 'video/webm;codecs=vp9'
          : 'video/webm';
        mr = new MediaRecorder(canvas.captureStream(RECORD_FPS), {
          mimeType,
          videoBitsPerSecond: 8_000_000,
        });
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
      clearTimeout(delay);
      clearTimeout(stopTimer);
      if (mr && mr.state !== 'inactive') mr.stop();
    };
  }, [recordingMode]);

  return (
    <div ref={wrapRef} className="hero-portrait cursor-portrait visible">
      <div ref={tiltRef} className="cursor-portrait-frame">
        {!ready && (
          <img src={POSES[0].src} alt="" className="cursor-portrait-fallback" />
        )}
        <canvas
          ref={canvasRef}
          className="cursor-portrait-canvas"
          role="img"
          aria-label="Interactive portrait of Shriya Kotala that looks toward your cursor"
          style={{ opacity: ready ? 1 : 0 }}
        />
      </div>

      {showHint && !recordingMode && (
        <div className="hero-portrait-hint">
          <span className="hint-pulse-dot" />
          Move cursor to interact
        </div>
      )}

      {recordingMode && (
        <div
          className="record-cursor-dot"
          style={{
            transform: `translate(calc(${recCursorPos.x}px - 50%), calc(${recCursorPos.y}px - 50%))`,
          }}
          aria-hidden="true"
        />
      )}
      {recordingMode && isRecording && <div className="record-badge">● REC ({RECORD_DURATION}s)</div>}
    </div>
  );
}
