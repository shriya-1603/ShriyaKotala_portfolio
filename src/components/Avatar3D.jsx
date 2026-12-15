'use client';

import { useRef, useEffect, useMemo, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// ─── Precision 3D Spatial Portrait Mesh ─────────────────────────────────────
function SpatialAvatarMesh({ mouseRef }) {
  const meshRef = useRef();
  const materialRef = useRef();

  // Load high-res textures
  const textureLoader = useMemo(() => new THREE.TextureLoader(), []);

  const { colorMap, depthMap, blinkMap } = useMemo(() => {
    const c = textureLoader.load('/avatar_center.png');
    const d = textureLoader.load('/avatar_depth.png');
    const b = textureLoader.load('/avatar_blink_layer.png');

    [c, d, b].forEach(t => {
      t.generateMipmaps = true;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.colorSpace = THREE.SRGBColorSpace;
    });

    return { colorMap: c, depthMap: d, blinkMap: b };
  }, [textureLoader]);

  // Spring physics state
  const currentRot = useRef({ x: 0, y: 0, z: 0 });
  const currentPos = useRef({ x: 0, y: 0, z: 0 });
  const eyeGaze = useRef({ x: 0, y: 0 });

  // Natural human blinking state
  const blinkState = useRef({
    timer: 0,
    nextBlink: 3.2,
    isBlinking: false,
    blinkProgress: 0,
    isDoubleBlink: false,
    doubleBlinkDelay: 0,
  });

  // Breathing and idle micro-movement
  const idleTime = useRef(0);

  // Custom Shader Material
  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColorMap: { value: colorMap },
        uDepthMap: { value: depthMap },
        uBlinkMap: { value: blinkMap },
        uDepthScale: { value: 0.42 }, // Generous 3D volume
        uBlink: { value: 0.0 },
        uEyeGaze: { value: new THREE.Vector2(0, 0) },
        uTime: { value: 0 },
        uKeyLightPos: { value: new THREE.Vector3(-2.2, 3.5, 4.0) },
        uKeyLightColor: { value: new THREE.Color('#fff7ee') },
        uFillLightColor: { value: new THREE.Color('#dceeff') },
        uMouseLightPos: { value: new THREE.Vector3(0, 0, 3.0) },
        uOpacity: { value: 1.0 },
      },
      vertexShader: `
        uniform sampler2D uDepthMap;
        uniform float uDepthScale;
        uniform float uTime;

        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        varying float vDepth;

        void main() {
          vUv = uv;
          float d = texture2D(uDepthMap, uv).r;
          vDepth = d;

          vec3 pos = position;

          // 3D displacement forward based on anatomical depth
          pos.z += d * uDepthScale;

          // Subtle natural breathing expansion in chest & shoulders
          float breath = sin(uTime * 1.6) * 0.015;
          if (uv.y < 0.32) {
            pos.y += breath * (0.32 - uv.y) * 2.2;
            pos.z += breath * 0.6;
          }

          // Analytic normal from depth gradient for realistic 3D lighting
          float step = 1.0 / 160.0;
          float dR = texture2D(uDepthMap, uv + vec2(step, 0.0)).r;
          float dU = texture2D(uDepthMap, uv + vec2(0.0, step)).r;
          vec3 grad = vec3((d - dR) * uDepthScale * 45.0, (d - dU) * uDepthScale * 45.0, 1.0);
          vNormal = normalize(normalMatrix * normalize(grad));

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D uColorMap;
        uniform sampler2D uBlinkMap;
        uniform float uBlink;
        uniform vec2 uEyeGaze;
        uniform vec3 uKeyLightPos;
        uniform vec3 uKeyLightColor;
        uniform vec3 uFillLightColor;
        uniform vec3 uMouseLightPos;
        uniform float uOpacity;

        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        varying float vDepth;

        void main() {
          vec2 uv = vUv;

          // Realistic Eye Tracking: Gaze tracking in eye sockets
          vec2 eyeL = vec2(0.428, 0.663);
          vec2 eyeR = vec2(0.546, 0.664);
          float distL = length((uv - eyeL) * vec2(1.0, 1.5));
          float distR = length((uv - eyeR) * vec2(1.0, 1.5));
          float eyeMask = clamp(1.0 - min(distL, distR) / 0.045, 0.0, 1.0);
          eyeMask = smoothstep(0.0, 1.0, eyeMask);

          // Subtle gaze shift of iris/pupil
          vec2 gazeUv = uv - uEyeGaze * 0.012 * eyeMask;
          vec4 baseColor = texture2D(uColorMap, gazeUv);

          // Discard empty background
          if (baseColor.a < 0.03) discard;

          // Natural Eyelid Blinking
          if (uBlink > 0.001) {
            vec4 blinkTex = texture2D(uBlinkMap, uv);
            baseColor.rgb = mix(baseColor.rgb, blinkTex.rgb, blinkTex.a * uBlink);
          }

          // Dynamic 3D Studio Lighting
          vec3 normal = normalize(vNormal);
          vec3 viewDir = normalize(vViewPosition);

          // Key Light
          vec3 keyDir = normalize(uKeyLightPos);
          float diffKey = max(dot(normal, keyDir), 0.0);

          // Fill Light
          vec3 fill = uFillLightColor * 0.65;

          // Eye and Lip Specular Glint
          vec3 halfVec = normalize(keyDir + viewDir);
          float spec = pow(max(dot(normal, halfVec), 0.0), 28.0);
          float specMask = (eyeMask * 0.65) + (smoothstep(0.8, 1.0, vDepth) * 0.25);

          // Interactive Cursor Light (adds life as mouse glides)
          vec3 mouseLightDir = normalize(uMouseLightPos - vViewPosition);
          float mouseDiff = max(dot(normal, mouseLightDir), 0.0) * 0.22;

          // Composite lit surface
          vec3 litColor = baseColor.rgb * (fill + uKeyLightColor * (0.6 + diffKey * 0.4) + mouseDiff);
          litColor += vec3(1.0, 0.98, 0.92) * spec * specMask * 0.45;

          // Seamless Velvet Fade at bottom edge (melts into portfolio background)
          float bottomFade = smoothstep(0.0, 0.16, uv.y);

          gl_FragColor = vec4(litColor, baseColor.a * bottomFade * uOpacity);
        }
      `,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: true,
    });
  }, [colorMap, depthMap, blinkMap]);

  // High-performance 60fps render loop
  useFrame((state, delta) => {
    idleTime.current += delta;
    const mx = mouseRef.current.x; // -1 to 1
    const my = mouseRef.current.y; // -1 to 1

    // Frame-rate independent damped spring physics
    const damp = 1.0 - Math.pow(0.001, delta);

    // ── 3D Head & Torso Rotation ──────────────────────────────────────────
    // Yaw: Left/Right turning (±22°)
    // Pitch: Up/Down tilting (±15°)
    // Roll: Subtle organic tilt (±4°)
    const idleBreathBob = Math.sin(idleTime.current * 1.6) * 0.012;
    const idleBreathRot = Math.sin(idleTime.current * 1.6) * 0.008;

    const targetRotX = -my * 0.26 + idleBreathRot; // tilting up/down
    const targetRotY = mx * 0.38;                  // turning left/right
    const targetRotZ = -mx * 0.06;                 // slight head roll

    currentRot.current.x += (targetRotX - currentRot.current.x) * damp * 0.14;
    currentRot.current.y += (targetRotY - currentRot.current.y) * damp * 0.14;
    currentRot.current.z += (targetRotZ - currentRot.current.z) * damp * 0.10;

    // Subtle 3D parallax translation
    const targetPosX = mx * 0.15;
    const targetPosY = -0.15 + my * 0.12 + idleBreathBob;

    currentPos.current.x += (targetPosX - currentPos.current.x) * damp * 0.10;
    currentPos.current.y += (targetPosY - currentPos.current.y) * damp * 0.10;

    if (meshRef.current) {
      meshRef.current.rotation.x = currentRot.current.x;
      meshRef.current.rotation.y = currentRot.current.y;
      meshRef.current.rotation.z = currentRot.current.z;
      meshRef.current.position.x = currentPos.current.x;
      meshRef.current.position.y = currentPos.current.y;
    }

    // ── Eye Gaze Follow (faster responsiveness than head) ─────────────────
    eyeGaze.current.x += (mx - eyeGaze.current.x) * damp * 0.28;
    eyeGaze.current.y += (my - eyeGaze.current.y) * damp * 0.28;

    // ── Organic Human Blinking System ─────────────────────────────────────
    const b = blinkState.current;
    b.timer += delta;

    if (!b.isBlinking && b.timer >= b.nextBlink) {
      b.isBlinking = true;
      b.timer = 0;
      // Normal human blink lasts ~150ms
    }

    if (b.isBlinking) {
      const BLINK_DURATION = 0.15; // 150ms
      const progress = b.timer / BLINK_DURATION;
      if (progress <= 1.0) {
        // Fast close (sine curve peak at 0.45)
        b.blinkProgress = Math.sin(progress * Math.PI);
      } else {
        b.isBlinking = false;
        b.blinkProgress = 0;
        b.timer = 0;

        // 18% chance of immediate double-blink (natural human micro-habit)
        if (!b.isDoubleBlink && Math.random() < 0.18) {
          b.isDoubleBlink = true;
          b.nextBlink = 0.22; // rapid follow-up blink in 220ms
        } else {
          b.isDoubleBlink = false;
          b.nextBlink = 3.2 + Math.random() * 2.8; // next blink in 3.2 to 6.0s
        }
      }
    }

    // ── Update Shader Uniforms ────────────────────────────────────────────
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = idleTime.current;
      materialRef.current.uniforms.uBlink.value = b.blinkProgress;
      materialRef.current.uniforms.uEyeGaze.value.set(eyeGaze.current.x, eyeGaze.current.y);
      materialRef.current.uniforms.uMouseLightPos.value.set(mx * 2.5, my * 2.0, 2.5);
    }
  });

  // Geometry: 1000x700 aspect ratio plane with high subdivision for buttery smooth 3D depth
  return (
    <mesh ref={meshRef} position={[0, -0.15, 0]}>
      <planeGeometry args={[3.6, 2.52, 192, 192]} />
      <primitive object={shaderMaterial} ref={materialRef} attach="material" />
    </mesh>
  );
}

// ─── Cinematic Lighting ───────────────────────────────────────────────────────
function StudioLighting() {
  return (
    <>
      <ambientLight intensity={0.9} color="#fffcf8" />
      <directionalLight position={[-3, 4, 5]} intensity={2.2} color="#fff5ea" />
      <directionalLight position={[4, 1.5, 3]} intensity={1.1} color="#dbeaff" />
      <directionalLight position={[0, 4, -4]} intensity={2.0} color="#ffffff" />
    </>
  );
}

// ─── Public Component ─────────────────────────────────────────────────────────
export default function Avatar3D({ className, style }) {
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (e) => {
      // Normalise to -1..1 (Three.js coordinates: Y positive is up)
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = -(e.clientY / window.innerHeight - 0.5) * 2;
      mouseRef.current.x = Math.max(-1, Math.min(1, nx));
      mouseRef.current.y = Math.max(-1, Math.min(1, ny));
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  return (
    <div className={className} style={{ position: 'relative', width: '100%', height: '100%', ...style }}>
      <Canvas
        camera={{ position: [0, 0, 3.8], fov: 36 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        style={{ background: 'transparent' }}
        dpr={[1, 2]}
      >
        <StudioLighting />
        <Suspense fallback={null}>
          <SpatialAvatarMesh mouseRef={mouseRef} />
        </Suspense>
      </Canvas>
    </div>
  );
}
