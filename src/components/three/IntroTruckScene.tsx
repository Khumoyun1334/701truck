import { useRef, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { TruckModel, type TruckMotion } from './TruckModel';
import { TruckStage } from './TruckStage';
import { isLowPowerDevice } from '../../lib/webgl';
import { INTRO } from './introTimeline';
import { fitDistance, fovForAspect, placeCamera } from './cameraFit';


const START_X = -17;
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);

function Director({ revealRef }: { revealRef: MutableRefObject<number> }) {
  const truck = useRef<THREE.Group>(null);
  const motion = useRef<TruckMotion>({ speed: 0, lights: 0 });
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const dir = useRef(new THREE.Vector3());
  const start = useRef<number | null>(null);
  const lastX = useRef(START_X);
  const look = useRef(new THREE.Vector3());

  useFrame(({ clock }, dt) => {
    if (start.current === null) start.current = clock.elapsedTime;
    const t = clock.elapsedTime - start.current;

    // 1–2: black → headlights flicker on
    let lights = 0;
    if (t > INTRO.lightsOn) {
      const k = t - INTRO.lightsOn;
      lights = k < 0.12 ? 1 : k < 0.22 ? 0.1 : k < 0.34 ? 1 : k < 0.42 ? 0.35 : 1;
    }
    motion.current.lights = lights;

    // scene reveal: environment and lights fade in as the truck approaches
    const reveal = THREE.MathUtils.smoothstep(t, INTRO.driveStart + 0.4, INTRO.driveEnd);
    scene.environmentIntensity = reveal;
    revealRef.current = reveal;

    // 3: drive in
    const p = THREE.MathUtils.clamp((t - INTRO.driveStart) / (INTRO.driveEnd - INTRO.driveStart), 0, 1);
    const x = START_X + (0 - START_X) * easeOutCubic(p);
    if (truck.current) truck.current.position.x = x;
    motion.current.speed = dt > 0 ? (x - lastX.current) / dt : 0;
    lastX.current = x;

    // camera: slow push-in that tracks the truck, framed for the current aspect ratio
    const aspect = size.width / size.height;
    const fov = fovForAspect(aspect);
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    const c = THREE.MathUtils.smoothstep(t, 0, INTRO.done);
    dir.current.set(THREE.MathUtils.lerp(0.62, 0.6, c), THREE.MathUtils.lerp(0.06, 0.16, c), THREE.MathUtils.lerp(0.78, 0.8, c)).normalize();
    const d = fitDistance(aspect, fov, 3.3, 2.1) * THREE.MathUtils.lerp(1.12, 1, c);
    look.current.set(THREE.MathUtils.lerp(x, 0.2, 0.55 + 0.45 * p), 1.4, 0);
    placeCamera(camera, scene, look.current, dir.current, d);
  });

  return (
    <group ref={truck} position-x={START_X} rotation-y={-0.12}>
      <TruckModel motion={motion} />
    </group>
  );
}

export default function IntroTruckScene({ onReady }: { onReady: () => void }) {
  const low = isLowPowerDevice();
  const reveal = useRef(0);
  return (
    <Canvas
      shadows={false}
      dpr={low ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [8.5, 1.5, 9.5], fov: 30, near: 0.5, far: 60 }}
      gl={{ antialias: !low, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }}
      onCreated={({ scene }) => {
        scene.environmentIntensity = 0;
        // wait one frame so the first visible frame is already lit correctly
        requestAnimationFrame(onReady);
      }}
    >
      <TruckStage quality={low ? 'low' : 'high'} particles dynamicShadows reveal={reveal}>
        <Director revealRef={reveal} />
      </TruckStage>
    </Canvas>
  );
}
