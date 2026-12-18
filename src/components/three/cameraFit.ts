import * as THREE from 'three';

/**
 * Distance needed so an object of `halfWidth` (m) fits horizontally and `halfHeight` vertically,
 * for a perspective camera with vertical `fov` (deg) and the given viewport aspect.
 */
export function fitDistance(aspect: number, fov: number, halfWidth: number, halfHeight: number) {
  const v = Math.tan(THREE.MathUtils.degToRad(fov) / 2);
  return Math.max(halfHeight / v, halfWidth / (v * aspect));
}

/** Wider lens on tall portrait screens so the truck isn't tiny. */
export const fovForAspect = (aspect: number) => (aspect < 0.75 ? 42 : aspect < 1.2 ? 36 : 30);

/** Places the camera along `dir` from `target` at distance `d`, and keeps fog behind the subject. */
export function placeCamera(camera: THREE.PerspectiveCamera, scene: THREE.Scene, target: THREE.Vector3, dir: THREE.Vector3, d: number) {
  camera.position.copy(target).addScaledVector(dir, d);
  camera.lookAt(target);
  if (scene.fog instanceof THREE.Fog) {
    scene.fog.near = d + 3;
    scene.fog.far = d + 24;
  }
}
