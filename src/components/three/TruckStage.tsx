import { useMemo, useRef, type MutableRefObject, type ReactNode } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { createFloorTexture } from './brandTextures';

interface StageProps {
  children: ReactNode;
  quality: 'high' | 'low';
  particles: boolean;
  /** Contact shadows re-render every frame while the truck moves; set false once it is parked. */
  dynamicShadows?: boolean;
  /** Optional 0..1 multiplier for the studio lights (used by the intro to start in darkness). */
  reveal?: MutableRefObject<number>;
}

const BASE = { ambient: 0.12, key: 1.4, rim: 90, fill: 45 };

/** Lighting, reflections, floor, shadows and dust shared by the intro and the hero scene. */
export function TruckStage({ children, quality, particles, dynamicShadows = false, reveal }: StageProps) {
  const ambient = useRef<THREE.AmbientLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.SpotLight>(null);
  const fill = useRef<THREE.SpotLight>(null);
  useFrame(() => {
    if (!reveal) return;
    const r = reveal.current;
    if (ambient.current) ambient.current.intensity = BASE.ambient * r;
    if (key.current) key.current.intensity = BASE.key * r;
    if (rim.current) rim.current.intensity = BASE.rim * Math.min(1, r * 1.6);
    if (fill.current) fill.current.intensity = BASE.fill * r;
  });
  const floorMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: createFloorTexture(), transparent: true, roughness: 0.55, metalness: 0.4 }),
    [],
  );
  const high = quality === 'high';

  return (
    <>
      <color attach="background" args={['#08090D']} />
      <fog attach="fog" args={['#08090D', 14, 34]} />

      {/* Local studio environment for glossy paint reflections — no HDR download needed. */}
      <Environment resolution={high ? 256 : 128} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 4, 1]} />
        <Lightformer form="rect" intensity={1.4} position={[0, 2.5, 8]} scale={[14, 1.2, 1]} />
        <Lightformer form="rect" intensity={1.1} position={[8, 2, 0]} rotation-y={-Math.PI / 2} scale={[10, 1, 1]} />
        <Lightformer form="rect" color="#ff263d" intensity={3} position={[-8, 1.6, -3]} rotation-y={Math.PI / 2} scale={[10, 0.6, 1]} />
        <Lightformer form="ring" color="#ff263d" intensity={2} position={[0, 3, -9]} scale={4} />
      </Environment>

      <ambientLight ref={ambient} intensity={reveal ? 0 : BASE.ambient} />
      <directionalLight
        ref={key}
        position={[6, 9, 6]}
        intensity={reveal ? 0 : BASE.key}
        castShadow={high}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0004}
      />
      {/* red rim light from behind for a cinematic silhouette */}
      <spotLight ref={rim} position={[-7, 5, -6]} angle={0.6} penumbra={1} intensity={reveal ? 0 : BASE.rim} color="#ff263d" distance={22} decay={1.6} />
      <spotLight ref={fill} position={[3, 7, 7]} angle={0.5} penumbra={1} intensity={reveal ? 0 : BASE.fill} color="#ffffff" distance={20} decay={1.6} />

      {children}

      <mesh rotation-x={-Math.PI / 2} position-y={-0.001} receiveShadow material={floorMat}>
        <planeGeometry args={[30, 30]} />
      </mesh>
      <ContactShadows
        position={[0, 0.002, 0]}
        scale={14}
        opacity={0.85}
        blur={2.4}
        far={3}
        resolution={high ? 512 : 256}
        frames={dynamicShadows ? Infinity : 1}
        color="#000000"
      />

      {particles && (
        <>
          <Sparkles count={high ? 60 : 28} scale={[12, 5, 8]} position={[0, 2.5, 0]} size={2.2} speed={0.25} opacity={0.5} color="#ff4d5f" />
          <Sparkles count={high ? 40 : 18} scale={[12, 5, 8]} position={[0, 2.5, 0]} size={1.4} speed={0.2} opacity={0.35} color="#ffffff" />
        </>
      )}
    </>
  );
}
