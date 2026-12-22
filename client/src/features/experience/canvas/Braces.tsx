import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { pose } from '../store';
import { createTissue } from './materials';
import { damp } from './models';

export type ToothRig = (number: number) => THREE.Group | undefined;

/** Centre of each front tooth's outer face, and the direction it faces. */
const MOUNTS: Array<[tooth: number, p: [number, number, number], n: [number, number, number]]> = [
  [14, [-22.92, -6.29, 22.51], [-0.571, 0.067, 0.815]],
  [13, [-17.48, -7.73, 31.05], [-0.369, -0.075, 0.922]],
  [12, [-11.36, -8.78, 34.84], [-0.287, 0.044, 0.956]],
  [11, [-4.05, -8.89, 37.92], [-0.119, 0.047, 0.99]],
  [21, [2.76, -8.9, 38.11], [0.077, 0.087, 0.989]],
  [22, [11.24, -9.17, 35.24], [0.273, 0.066, 0.957]],
  [23, [17.3, -7.74, 31.04], [0.375, -0.075, 0.92]],
  [24, [22.65, -6.12, 22.53], [0.55, 0.055, 0.831]],
];
const BRACKET_LEVEL = -8.1;
const WIRE_SEGMENTS = 90;
const WIRE_SIDES = 6;

/** Brackets ride on their teeth; the wire is redrawn through them as the teeth move. */
export function Braces({ rigFor }: { rigFor: ToothRig }) {
  const root = useRef<THREE.Group>(null);
  const wire = useRef<THREE.Mesh>(null);
  const brackets = useRef<Array<THREE.Group | null>>([]);
  const metal = useMemo(() => createTissue('titanium'), []);
  const base = useMemo(() => new THREE.BoxGeometry(3.3, 3, 0.6), []);
  const wing = useMemo(() => new THREE.BoxGeometry(0.85, 0.85, 0.9), []);
  const mounts = useMemo(
    () =>
      MOUNTS.map(([tooth, p, n]) => {
        const facing = new THREE.Vector3(...n).setY(0).normalize();
        return {
          tooth,
          point: new THREE.Vector3(p[0], (p[1] + BRACKET_LEVEL * 3) / 4, p[2]).addScaledVector(
            facing,
            0.1,
          ),
          turn: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), facing),
          world: new THREE.Vector3(),
        };
      }),
    [],
  );
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        mounts.map((mount) => mount.world),
        false,
        'centripetal',
      ),
    [mounts],
  );

  useEffect(
    () => () => {
      metal.dispose();
      base.dispose();
      wing.dispose();
    },
    [metal, base, wing],
  );

  useFrame((_, delta) => {
    const u = metal.userData.u;
    u.uReveal.value = damp(u.uReveal.value, pose.braces * pose.jaw, 6, delta);
    if (!root.current || !wire.current) return;
    root.current.visible = u.uReveal.value > 0.02;
    if (!root.current.visible) return;

    mounts.forEach((mount, index) => {
      const bracket = brackets.current[index];
      const rig = rigFor(mount.tooth);
      const mesh = rig?.children[0];
      if (!bracket || !rig || !mesh) return;
      bracket.position
        .copy(mount.point)
        .add(mesh.position)
        .applyQuaternion(rig.quaternion)
        .add(rig.position);
      bracket.quaternion.copy(rig.quaternion).multiply(mount.turn);
      mount.world.set(0, 0, 1.05).applyQuaternion(bracket.quaternion).add(bracket.position);
    });
    wire.current.geometry.dispose();
    wire.current.geometry = new THREE.TubeGeometry(curve, WIRE_SEGMENTS, 0.24, WIRE_SIDES);
  });

  return (
    <group ref={root}>
      {mounts.map((mount, index) => (
        <group
          key={mount.tooth}
          ref={(node) => {
            brackets.current[index] = node;
          }}
        >
          <mesh castShadow geometry={base} material={metal} position={[0, 0, 0.3]} />
          {[-1, 1].flatMap((x) =>
            [-1, 1].map((y) => (
              <mesh
                key={`${x}${y}`}
                castShadow
                geometry={wing}
                material={metal}
                position={[x * 0.95, y * 0.95, 0.95]}
              />
            )),
          )}
        </group>
      ))}
      <mesh ref={wire} material={metal} />
    </group>
  );
}
