import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createTissue } from './materials';
import { damp } from './models';

const LENGTH = 11;

/** A tapered screw with a continuous spiral thread. Its top sits at y = 0. */
export function createScrewGeometry(): THREE.BufferGeometry {
  const around = 40;
  const along = 170;
  const positions: number[] = [];
  const indices: number[] = [];
  for (let j = 0; j <= along; j++) {
    const t = j / along;
    for (let i = 0; i <= around; i++) {
      const angle = (i / around) * Math.PI * 2;
      const turns = (t * LENGTH) / 0.85 - i / around;
      const wave = Math.abs((turns - Math.floor(turns)) * 2 - 1);
      const threaded =
        THREE.MathUtils.smoothstep(t, 0.1, 0.16) * (1 - THREE.MathUtils.smoothstep(t, 0.95, 1));
      const core = 2.02 - t * 0.55 - THREE.MathUtils.smoothstep(t, 0.9, 1) * 0.75;
      const radius = core - threaded * 0.42 * THREE.MathUtils.smoothstep(wave, 0.15, 0.85);
      positions.push(Math.cos(angle) * radius, -t * LENGTH, Math.sin(angle) * radius);
      if (i < around && j < along) {
        const a = j * (around + 1) + i;
        const b = a + around + 1;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }
  // Close both ends.
  for (const [row, y] of [
    [0, 0],
    [along, -LENGTH],
  ] as const) {
    const centre = positions.length / 3;
    positions.push(0, y, 0);
    for (let i = 0; i < around; i++) {
      const a = row * (around + 1) + i;
      indices.push(...(row === 0 ? [centre, a + 1, a] : [centre, a, a + 1]));
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

const ABUTMENT = [
  [0, 0],
  [1.75, 0],
  [2.05, 0.7],
  [2.45, 1.6],
  [2.5, 1.9],
  [2.05, 2.05],
  [1.6, 4.6],
  [1.45, 4.9],
  [0, 4.9],
].map(([x, y]) => new THREE.Vector2(x, y));

export function Implant({
  isShown,
  withAbutment = false,
  drive,
}: {
  isShown: () => boolean;
  withAbutment?: boolean;
  /** Returns how far the post and connector are seated, 0 to 1 each. */
  drive?: () => [post: number, connector: number];
}) {
  const root = useRef<THREE.Group>(null);
  const post = useRef<THREE.Mesh>(null);
  const connector = useRef<THREE.Mesh>(null);
  const screw = useMemo(createScrewGeometry, []);
  const abutment = useMemo(() => new THREE.LatheGeometry(ABUTMENT, 40), []);
  const metal = useMemo(() => createTissue('titanium'), []);

  useEffect(
    () => () => {
      screw.dispose();
      abutment.dispose();
      metal.dispose();
    },
    [screw, abutment, metal],
  );

  useFrame((_, delta) => {
    const u = metal.userData.u;
    u.uReveal.value = damp(u.uReveal.value, isShown() ? 1 : 0, 6, delta);
    if (root.current) root.current.visible = u.uReveal.value > 0.02;
    if (!drive || !post.current || !connector.current) return;
    const [seated, joined] = drive();
    post.current.position.y = (1 - seated) * 15;
    post.current.rotation.y = -(1 - seated) * 15 * 1.4;
    connector.current.visible = joined > 0.01;
    connector.current.position.y = (1 - joined) * 12;
  });

  return (
    <group ref={root}>
      <mesh ref={post} castShadow receiveShadow geometry={screw} material={metal} />
      {(withAbutment || drive) && (
        <mesh ref={connector} castShadow receiveShadow geometry={abutment} material={metal} />
      )}
    </group>
  );
}
