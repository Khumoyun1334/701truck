import { useEffect, useRef, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PresentationControls } from '@react-three/drei';
import * as THREE from 'three';
import { TruckModel, type TruckMotion } from './TruckModel';
import { TruckStage } from './TruckStage';
import { isLowPowerDevice } from '../../lib/webgl';
import { fitDistance, fovForAspect, placeCamera } from './cameraFit';

const TARGET = new THREE.Vector3(0.1, 1.45, 0);
const DIR = new THREE.Vector3(7.2, 1.15, 8.4).normalize();

/** Re-frames the camera whenever the canvas is resized. */
function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const scene = useThree((s) => s.scene);
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const aspect = size.width / size.height;
    camera.fov = fovForAspect(aspect);
    camera.updateProjectionMatrix();
    placeCamera(camera, scene, TARGET, DIR, fitDistance(aspect, camera.fov, 3.45, 1.8));
    invalidate();
  }, [camera, scene, size, invalidate]);
  return null;
}

function IdleFloat({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!g.current || !enabled) return;
    const t = clock.elapsedTime;
    g.current.rotation.y = -0.55 + Math.sin(t * 0.25) * 0.18;
    g.current.position.y = Math.sin(t * 1.1) * 0.03;
  });
  return (
    <group ref={g} rotation-y={-0.55}>
      {children}
    </group>
  );
}

interface Props {
  active: boolean; // false when scrolled off-screen → stop rendering
  reducedMotion: boolean;
}

/** Homepage hero: parked truck with headlights on, gentle idle motion and drag-to-rotate. */
export default function HeroTruckScene({ active, reducedMotion }: Props) {
  const low = isLowPowerDevice();
  const motion = useRef<TruckMotion>({ speed: 0, lights: 1 });
  const animate = active && !reducedMotion;

  return (
    <Canvas
      shadows={!low}
      dpr={low ? [1, 1.25] : [1, 1.75]}
      frameloop={animate ? 'always' : 'demand'}
      camera={{ position: [7.2, 2.6, 8.4], fov: 30, near: 0.5, far: 60 }}
      gl={{ antialias: !low, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }}
    >
      <CameraRig />
      <TruckStage quality={low ? 'low' : 'high'} particles={!reducedMotion}>
        <PresentationControls
          global={false}
          cursor
          snap
          speed={1.4}
          polar={[-0.05, 0.12]}
          azimuth={[-0.9, 0.9]}
          enabled={!reducedMotion}
        >
          <IdleFloat enabled={animate}>
            <group scale={0.92} position={[-0.1, 0, 0]}>
              <TruckModel motion={motion} />
            </group>
          </IdleFloat>
        </PresentationControls>
      </TruckStage>
    </Canvas>
  );
}
