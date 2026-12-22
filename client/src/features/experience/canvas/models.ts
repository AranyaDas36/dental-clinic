import { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { isSmallScreen } from '../useExperienceMode';

const fileFor = (name: string) => `/models/${name}${isSmallScreen() ? '-lite' : ''}.glb`;

const cache = new Map<string, Map<string, THREE.BufferGeometry>>();

/** Compressed files store positions as small integers; unpack them to millimetres. */
function unpack(mesh: THREE.Mesh): THREE.BufferGeometry {
  const source = mesh.geometry as THREE.BufferGeometry;
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(source.index);
  const read = (name: string) => {
    const attribute = source.getAttribute(name);
    const values = new Float32Array(attribute.count * 3);
    for (let i = 0; i < attribute.count; i++) {
      values[i * 3] = attribute.getX(i);
      values[i * 3 + 1] = attribute.getY(i);
      values[i * 3 + 2] = attribute.getZ(i);
    }
    return new THREE.BufferAttribute(values, 3);
  };
  geometry.setAttribute('position', read('position'));
  geometry.setAttribute('normal', read('normal'));
  if (source.getAttribute('color')) geometry.setAttribute('color', read('color'));
  mesh.updateWorldMatrix(true, false);
  geometry.applyMatrix4(mesh.matrixWorld);
  geometry.computeBoundingSphere();
  geometry.computeBoundingBox();
  return geometry;
}

export function useParts(name: 'tooth' | 'jaw' | 'block'): Map<string, THREE.BufferGeometry> {
  const url = fileFor(name);
  const { scene } = useGLTF(url, false, true);
  return useMemo(() => {
    const cached = cache.get(url);
    if (cached) return cached;
    const parts = new Map<string, THREE.BufferGeometry>();
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) parts.set(object.name, unpack(object));
    });
    cache.set(url, parts);
    return parts;
  }, [scene, url]);
}

/** Places the jaw around the upright molar. Exported with the models. */
export const JAW_TO_TOOTH = new THREE.Matrix4().set(
  -0.59558,
  0.30888,
  -0.74153,
  -6.24048,
  0.19117,
  0.9511,
  0.24263,
  16.69871,
  0.78021,
  0.00274,
  -0.62551,
  19.47272,
  0,
  0,
  0,
  1,
);
export const TOOTH_TO_JAW = JAW_TO_TOOTH.clone().invert();

/** The jaw hinges near the ears, so opening swings down and slightly back. */
const HINGE = new THREE.Vector3(0, 32, -46);
export function hingeMatrix(bite: number, target: THREE.Matrix4): THREE.Matrix4 {
  return target
    .makeTranslation(HINGE.x, HINGE.y, HINGE.z)
    .multiply(new THREE.Matrix4().makeRotationX(bite * 0.42))
    .multiply(new THREE.Matrix4().makeTranslation(-HINGE.x, -HINGE.y, -HINGE.z));
}

export const damp = THREE.MathUtils.damp;
