import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getExperience, pose } from '../store';
import { Implant } from './Implant';
import { createTissue } from './materials';
import { damp, useParts } from './models';

const { smoothstep } = THREE.MathUtils;

/** A cutaway of jawbone and gum with an implant, connector and crown seated in turn. */
export function ImplantSection() {
  const block = useParts('block');
  const tooth = useParts('tooth');
  const bone = useMemo(() => createTissue('bone'), []);
  const gum = useMemo(() => createTissue('gum'), []);
  const porcelain = useMemo(() => createTissue('enamel'), []);
  const root = useRef<THREE.Group>(null);
  const plug = useRef<THREE.Mesh>(null);
  const crown = useRef<THREE.Group>(null);
  const progress = useRef(0);

  // Fills the drilled hole again for scenes with no implant.
  const plugGeometry = useMemo(() => {
    const geometry = new THREE.BoxGeometry(4.6, 12.6, 2.4).translate(0, -7.8, -1.21);
    const shade = new THREE.Color('#e0cfaa');
    const count = geometry.getAttribute('position').count;
    const colors = Float32Array.from({ length: count * 3 }, (_, i) => shade.toArray()[i % 3] ?? 1);
    return geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }, []);

  useEffect(
    () => () => {
      bone.dispose();
      gum.dispose();
      plugGeometry.dispose();
      porcelain.dispose();
    },
    [bone, gum, porcelain, plugGeometry],
  );

  useFrame((_, delta) => {
    const { beat, progress: target } = getExperience();
    progress.current = damp(progress.current, target.implants, 2.6, delta);
    for (const material of [bone, gum]) {
      const u = material.userData.u;
      u.uReveal.value = damp(u.uReveal.value, pose.block, 9, delta);
    }
    if (root.current) root.current.visible = bone.userData.u.uReveal.value > 0.02;
    if (plug.current) plug.current.visible = beat !== 'implants' && beat !== 'jaw';
    const seated = smoothstep(progress.current, 0.72, 0.98);
    const u = porcelain.userData.u;
    u.uReveal.value = damp(
      u.uReveal.value,
      beat === 'implants' && seated > 0.01 ? pose.block : 0,
      9,
      delta,
    );
    if (crown.current) {
      crown.current.visible = u.uReveal.value > 0.02;
      crown.current.position.y = 1.1 + (1 - seated) * 12;
    }
  });

  return (
    <>
      <group ref={root}>
        <mesh castShadow receiveShadow geometry={block.get('bone')} material={bone} />
        <mesh ref={plug} receiveShadow geometry={plugGeometry} material={bone} />
        <mesh castShadow receiveShadow geometry={block.get('gum')} material={gum} />
      </group>
      <group position={[0, -2.1, 0]}>
        <Implant
          isShown={() => getExperience().beat === 'implants' && pose.block > 0.4}
          drive={() => [
            smoothstep(progress.current, 0, 0.36),
            smoothstep(progress.current, 0.4, 0.66),
          ]}
        />
      </group>
      <group ref={crown} scale={[0.96, 0.9, 0.96]}>
        <mesh castShadow geometry={tooth.get('enamel_buccal')} material={porcelain} />
        <mesh castShadow geometry={tooth.get('enamel_lingual')} material={porcelain} />
      </group>
    </>
  );
}
