import { useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import {
  createGlowTexture,
  createGrilleTexture,
  createInteriorTexture,
  createPlateTexture,
  createRoofSign,
  createSideLivery,
} from './brandTextures';

/**
 * Procedural black 701 TRUCK step-van food truck.
 * Units ≈ metres. Truck faces +X, ground at y = 0, serving hatch on the +Z side.
 */

export interface TruckMotion {
  /** forward speed in m/s — drives wheel rotation and suspension */
  speed: number;
  /** 0..1 headlight level */
  lights: number;
}

const WHEEL_R = 0.46;
const WHEEL_W = 0.3;
const WHEELS: [number, number][] = [
  [-1.75, 1.0],
  [-1.75, -1.0],
  [1.95, 1.0],
  [1.95, -1.0],
];
const BODY = { x0: -2.9, x1: 1.4, y0: 0.98, y1: 3.05, halfZ: 1.15 };

function useMaterials() {
  return useMemo(() => {
    const paint = new THREE.MeshPhysicalMaterial({
      color: '#0a0b0f',
      metalness: 0.55,
      roughness: 0.3,
      clearcoat: 1,
      clearcoatRoughness: 0.07,
    });
    const paintMatte = new THREE.MeshStandardMaterial({ color: '#0c0d11', metalness: 0.3, roughness: 0.65 });
    const glass = new THREE.MeshPhysicalMaterial({
      color: '#020306',
      metalness: 0.9,
      roughness: 0.04,
      clearcoat: 1,
      envMapIntensity: 1.6,
      side: THREE.DoubleSide,
    });
    const chrome = new THREE.MeshStandardMaterial({ color: '#d8dbe2', metalness: 1, roughness: 0.18 });
    const rubber = new THREE.MeshStandardMaterial({ color: '#0d0d0f', roughness: 0.92, metalness: 0 });
    const rim = new THREE.MeshStandardMaterial({ color: '#2a2c33', metalness: 0.95, roughness: 0.28 });
    const red = new THREE.MeshPhysicalMaterial({
      color: '#ff263d',
      metalness: 0.3,
      roughness: 0.35,
      clearcoat: 1,
      emissive: '#ff263d',
      emissiveIntensity: 0.12,
    });
    const headlight = new THREE.MeshStandardMaterial({
      color: '#2a0006',
      emissive: '#ff1a33',
      emissiveIntensity: 2,
      toneMapped: false,
    });
    const glow = new THREE.SpriteMaterial({
      map: createGlowTexture(),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      toneMapped: false,
    });
    const taillight = new THREE.MeshStandardMaterial({
      color: '#ff1f37',
      emissive: '#ff1f37',
      emissiveIntensity: 2.2,
      toneMapped: false,
    });
    const amber = new THREE.MeshStandardMaterial({ color: '#ffae3b', emissive: '#ff9a1f', emissiveIntensity: 0.8 });
    const warmStrip = new THREE.MeshBasicMaterial({ color: '#ffd49a', toneMapped: false });

    const liveryWindow = new THREE.MeshStandardMaterial({
      map: createSideLivery(true),
      transparent: true,
      roughness: 0.35,
      metalness: 0.2,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    const liveryPlain = liveryWindow.clone();
    liveryPlain.map = createSideLivery(false);
    const interior = new THREE.MeshBasicMaterial({ map: createInteriorTexture(), toneMapped: false });
    const roofSign = new THREE.MeshBasicMaterial({ map: createRoofSign(), toneMapped: false });
    const grille = new THREE.MeshStandardMaterial({ map: createGrilleTexture(), metalness: 0.6, roughness: 0.4 });
    const plate = new THREE.MeshStandardMaterial({ map: createPlateTexture(), roughness: 0.5 });

    return {
      paint, paintMatte, glass, chrome, rubber, rim, red, headlight, taillight, amber, warmStrip,
      liveryWindow, liveryPlain, interior, glow, roofSign, grille, plate,
    };
  }, []);
}

type Mats = ReturnType<typeof useMaterials>;

function useCabGeometry() {
  return useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(1.38, 0.98);
    s.lineTo(2.96, 0.98);
    s.lineTo(2.99, 1.56);
    s.quadraticCurveTo(2.98, 1.7, 2.78, 1.72);
    s.lineTo(2.36, 1.78);
    s.lineTo(1.8, 2.7);
    s.quadraticCurveTo(1.74, 2.78, 1.6, 2.78);
    s.lineTo(1.38, 2.78);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 2.16,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.06,
      bevelSegments: 4,
      curveSegments: 12,
    });
    geo.translate(0, 0, -1.08);
    return geo;
  }, []);
}

function useSideWindowGeometry() {
  return useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(1.5, 1.86);
    s.lineTo(2.26, 1.86);
    s.lineTo(1.82, 2.6);
    s.quadraticCurveTo(1.78, 2.66, 1.7, 2.66);
    s.lineTo(1.5, 2.66);
    s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);
}

/** Additive light cone with alpha fading along its length. */
function useBeamMaterial() {
  return useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: { uColor: { value: new THREE.Color('#ff2a40') }, uOpacity: { value: 0.22 } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv;
          void main() { float a = pow(vUv.y, 2.2) * uOpacity; gl_FragColor = vec4(uColor * a, a); }`,
      }),
    [],
  );
}

function Wheel({ position, mats, side }: { position: [number, number, number]; mats: Mats; side: 1 | -1 }) {
  const spokes = [0, 1, 2, 3, 4, 5];
  return (
    <group position={position}>
      {/* spinning part — rotation.z is driven by the parent */}
      <group name="wheel-spin">
        <mesh rotation-x={Math.PI / 2} castShadow material={mats.rubber}>
          <cylinderGeometry args={[WHEEL_R, WHEEL_R, WHEEL_W, 36]} />
        </mesh>
        <mesh position-z={side * (WHEEL_W / 2 - 0.01)} material={mats.rubber}>
          <torusGeometry args={[WHEEL_R - 0.05, 0.05, 10, 36]} />
        </mesh>
        <mesh rotation-x={Math.PI / 2} position-z={side * (WHEEL_W / 2 + 0.005)} material={mats.rim}>
          <cylinderGeometry args={[0.3, 0.3, 0.03, 32]} />
        </mesh>
        {spokes.map((i) => (
          <mesh
            key={i}
            position-z={side * (WHEEL_W / 2 + 0.03)}
            rotation-z={(i / spokes.length) * Math.PI * 2}
            material={mats.chrome}
          >
            <boxGeometry args={[0.05, 0.5, 0.03]} />
          </mesh>
        ))}
        <mesh rotation-x={Math.PI / 2} position-z={side * (WHEEL_W / 2 + 0.05)} material={mats.red}>
          <cylinderGeometry args={[0.075, 0.075, 0.04, 20]} />
        </mesh>
      </group>
      {/* fender arch */}
      <mesh position-z={side * 0.15} material={mats.paintMatte}>
        <torusGeometry args={[WHEEL_R + 0.1, 0.06, 8, 24, Math.PI]} />
      </mesh>
    </group>
  );
}

export function TruckModel({ motion }: { motion?: MutableRefObject<TruckMotion> }) {
  const mats = useMaterials();
  const cabGeo = useCabGeometry();
  const sideWinGeo = useSideWindowGeometry();
  const beamMat = useBeamMaterial();
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const spots = useRef<THREE.SpotLight[]>([]);
  const wheelAngle = useRef(0);
  const sway = useRef(0);

  const headlightTargets = useMemo(() => {
    const a = new THREE.Object3D();
    const b = new THREE.Object3D();
    a.position.set(9, 0, 0.9);
    b.position.set(9, 0, -0.9);
    return [a, b];
  }, []);

  useFrame((_, dt) => {
    const m = motion?.current ?? { speed: 0, lights: 1 };
    const delta = Math.min(dt, 0.05);
    wheelAngle.current -= (m.speed * delta) / WHEEL_R;
    root.current?.traverse((o) => {
      if (o.name === 'wheel-spin') o.rotation.z = wheelAngle.current;
    });
    // subtle suspension: body pitches back while moving, settles when stopping
    sway.current = THREE.MathUtils.damp(sway.current, Math.min(m.speed, 12) * 0.0035, 3, delta);
    if (body.current) {
      body.current.rotation.z = sway.current;
      body.current.position.y = Math.sin(performance.now() * 0.018) * 0.004 * Math.min(m.speed, 6);
    }
    const l = THREE.MathUtils.clamp(m.lights, 0, 1);
    mats.headlight.emissiveIntensity = 0.1 + l * 1.15;
    mats.glow.opacity = l * 0.9;
    mats.taillight.emissiveIntensity = 0.4 + l * 2;
    beamMat.uniforms.uOpacity.value = l * 0.22;
    spots.current.forEach((s) => s && (s.intensity = l * 40));
  });

  const W = BODY.x1 - BODY.x0;
  const H = BODY.y1 - BODY.y0;
  const bodyCx = (BODY.x0 + BODY.x1) / 2;
  const bodyCy = (BODY.y0 + BODY.y1) / 2;

  return (
    <group ref={root}>
      {/* chassis + axles (do not pitch) */}
      <mesh position={[0.1, 0.72, 0]} material={mats.rubber} castShadow>
        <boxGeometry args={[5.6, 0.3, 1.5]} />
      </mesh>
      {WHEELS.map(([x, z]) => (
        <Wheel key={`${x}${z}`} position={[x, WHEEL_R, z]} mats={mats} side={z > 0 ? 1 : -1} />
      ))}

      <group ref={body}>
        {/* kitchen box */}
        <RoundedBox args={[W, H, BODY.halfZ * 2]} radius={0.1} smoothness={4} position={[bodyCx, bodyCy, 0]} castShadow receiveShadow material={mats.paint} />

        {/* side skirts between wheels */}
        {[1, -1].map((s) => (
          <group key={s}>
            <mesh position={[-0.12, 0.84, s * 1.1]} material={mats.paintMatte} castShadow>
              <boxGeometry args={[2.3, 0.3, 0.06]} />
            </mesh>
            <mesh position={[-2.62, 0.84, s * 1.1]} material={mats.paintMatte}>
              <boxGeometry args={[0.55, 0.3, 0.06]} />
            </mesh>
            {/* red accent line along the body */}
            <mesh position={[0.05, 1.02, s * (BODY.halfZ + 0.004)]} material={mats.red}>
              <boxGeometry args={[5.9, 0.035, 0.01]} />
            </mesh>
          </group>
        ))}

        {/* livery */}
        <mesh position={[bodyCx, 2.01, BODY.halfZ + 0.002]} material={mats.liveryWindow}>
          <planeGeometry args={[W - 0.1, 2.0]} />
        </mesh>
        <mesh position={[bodyCx, 2.01, -BODY.halfZ - 0.002]} rotation-y={Math.PI} material={mats.liveryPlain}>
          <planeGeometry args={[W - 0.1, 2.0]} />
        </mesh>

        {/* serving hatch (+Z side) */}
        <group position={[-1.5, 2.17, BODY.halfZ]}>
          <mesh position-z={-0.02} material={mats.interior}>
            <planeGeometry args={[1.9, 0.86]} />
          </mesh>
          {/* frame */}
          {[
            [0, 0.45, 2.0, 0.05],
            [0, -0.45, 2.0, 0.05],
            [-0.975, 0, 0.05, 0.95],
            [0.975, 0, 0.05, 0.95],
            [0, 0, 0.03, 0.86],
          ].map(([x, y, w, h], i) => (
            <mesh key={i} position={[x, y, 0.015]} material={mats.chrome}>
              <boxGeometry args={[w, h, 0.03]} />
            </mesh>
          ))}
          {/* counter */}
          <mesh position={[0, -0.47, 0.17]} material={mats.chrome} castShadow>
            <boxGeometry args={[2.0, 0.05, 0.34]} />
          </mesh>
          {/* awning */}
          <group position={[0, 0.62, 0.02]} rotation-x={0.42}>
            <mesh position={[0, 0, 0.36]} material={mats.red} castShadow>
              <boxGeometry args={[2.25, 0.04, 0.74]} />
            </mesh>
            <mesh position={[0, -0.03, 0.7]} material={mats.warmStrip}>
              <boxGeometry args={[2.1, 0.02, 0.03]} />
            </mesh>
          </group>
        </group>
        <pointLight position={[-1.5, 2.2, 1.9]} color="#ffb766" intensity={6} distance={4.5} decay={2} />

        {/* cab */}
        <mesh geometry={cabGeo} material={mats.paint} castShadow receiveShadow />
        {/* windshield */}
        <mesh position={[2.15, 2.27, 0]} rotation-z={0.547} material={mats.glass}>
          <boxGeometry args={[0.03, 1.0, 2.02]} />
        </mesh>
        {/* side windows */}
        <mesh geometry={sideWinGeo} position-z={1.153} material={mats.glass} />
        <mesh geometry={sideWinGeo} position-z={-1.153} rotation-y={Math.PI} scale-x={-1} material={mats.glass} />
        {/* door seams */}
        {[1, -1].map((s) => (
          <mesh key={s} position={[1.47, 1.8, s * 1.142]} material={mats.rubber}>
            <boxGeometry args={[0.015, 1.6, 0.01]} />
          </mesh>
        ))}
        {/* mirrors */}
        {[1, -1].map((s) => (
          <group key={s} position={[2.3, 2.0, s * 1.2]}>
            <mesh position-z={s * 0.08} material={mats.chrome}>
              <boxGeometry args={[0.04, 0.04, 0.22]} />
            </mesh>
            <RoundedBox args={[0.08, 0.32, 0.16]} radius={0.03} position-z={s * 0.22} material={mats.paint} />
          </group>
        ))}

        {/* front: grille, headlights, bumper */}
        <mesh position={[3.09, 1.27, 0]} rotation-y={Math.PI / 2} material={mats.grille}>
          <planeGeometry args={[1.2, 0.5]} />
        </mesh>
        {[0.78, -0.78].map((z) => (
          <group key={z} position={[3.08, 1.3, z]}>
            <mesh rotation-y={Math.PI / 2} material={mats.chrome}>
              <torusGeometry args={[0.15, 0.025, 10, 28]} />
            </mesh>
            <mesh rotation-z={Math.PI / 2} position-x={0.005} material={mats.headlight}>
              <cylinderGeometry args={[0.135, 0.135, 0.05, 28]} />
            </mesh>
            <sprite position-x={0.06} scale={0.85} material={mats.glow} />
            <mesh position={[0.01, -0.24, 0]} material={mats.amber}>
              <boxGeometry args={[0.03, 0.06, 0.2]} />
            </mesh>
            {/* volumetric beam */}
            <mesh position-x={3.1} rotation-z={Math.PI / 2} material={beamMat}>
              <coneGeometry args={[1.2, 6, 28, 1, true]} />
            </mesh>
          </group>
        ))}
        {headlightTargets.map((t, i) => (
          <primitive key={i} object={t} />
        ))}
        {[0.78, -0.78].map((z, i) => (
          <spotLight
            key={z}
            ref={(el) => {
              if (el) spots.current[i] = el;
            }}
            position={[3.1, 1.3, z]}
            target={headlightTargets[i]}
            color="#ff2a40"
            angle={0.42}
            penumbra={0.8}
            distance={14}
            decay={1.6}
          />
        ))}
        <RoundedBox args={[0.26, 0.26, 2.32]} radius={0.06} position={[3.03, 0.92, 0]} material={mats.paintMatte} castShadow />
        <mesh position={[3.165, 0.96, 0]} material={mats.chrome}>
          <boxGeometry args={[0.01, 0.04, 2.2]} />
        </mesh>
        <mesh position={[3.168, 0.88, 0]} rotation-y={Math.PI / 2} material={mats.plate}>
          <planeGeometry args={[0.52, 0.12]} />
        </mesh>

        {/* rear: taillights, door seams */}
        {[0.95, -0.95].map((z) => (
          <mesh key={z} position={[BODY.x0 - 0.005, 1.35, z]} material={mats.taillight}>
            <boxGeometry args={[0.03, 0.34, 0.12]} />
          </mesh>
        ))}
        <mesh position={[BODY.x0 - 0.006, 2.0, 0]} material={mats.rubber}>
          <boxGeometry args={[0.01, 1.85, 0.012]} />
        </mesh>
        <RoundedBox args={[0.22, 0.24, 2.3]} radius={0.05} position={[BODY.x0 - 0.04, 0.92, 0]} material={mats.paintMatte} />

        {/* roof: AC unit, sign, vent */}
        <RoundedBox args={[0.95, 0.26, 0.95]} radius={0.06} position={[-2.0, BODY.y1 + 0.13, 0]} material={mats.rim} castShadow />
        <mesh position={[-2.0, BODY.y1 + 0.27, 0]} rotation-x={-Math.PI / 2} material={mats.rubber}>
          <circleGeometry args={[0.32, 24]} />
        </mesh>
        <group position={[0.1, BODY.y1 + 0.42, 0]}>
          <mesh material={mats.paintMatte}>
            <boxGeometry args={[2.1, 0.5, 0.1]} />
          </mesh>
          <mesh position-z={0.051} material={mats.roofSign}>
            <planeGeometry args={[2.02, 0.46]} />
          </mesh>
          <mesh position-z={-0.051} rotation-y={Math.PI} material={mats.roofSign}>
            <planeGeometry args={[2.02, 0.46]} />
          </mesh>
          {[-0.8, 0.8].map((x) => (
            <mesh key={x} position={[x, -0.32, 0]} material={mats.chrome}>
              <boxGeometry args={[0.05, 0.16, 0.05]} />
            </mesh>
          ))}
        </group>
        <mesh position={[-2.75, BODY.y1 + 0.3, -0.85]} material={mats.chrome}>
          <cylinderGeometry args={[0.06, 0.06, 0.6, 14]} />
        </mesh>
      </group>
    </group>
  );
}
