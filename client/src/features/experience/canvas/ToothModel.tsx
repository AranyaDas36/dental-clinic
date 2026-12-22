import { useEffect, useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { PartId } from '../content';
import { getExperience, pose, setExperience, view } from '../store';
import { anchors } from './anchors';
import { createTissue, type Tissue } from './materials';
import { damp, hingeMatrix, JAW_TO_TOOTH, TOOTH_TO_JAW, useParts } from './models';

const PIECES: Array<{ name: string; tissue: Tissue; part: PartId; side: -1 | 0 | 1 }> = [
  { name: 'enamel_buccal', tissue: 'enamel', part: 'enamel', side: 1 },
  { name: 'enamel_lingual', tissue: 'enamel', part: 'enamel', side: -1 },
  { name: 'dentin_buccal', tissue: 'dentin', part: 'dentin', side: 1 },
  { name: 'dentin_lingual', tissue: 'dentin', part: 'dentin', side: -1 },
  { name: 'cementum_buccal', tissue: 'cementum', part: 'cementum', side: 1 },
  { name: 'cementum_lingual', tissue: 'cementum', part: 'cementum', side: -1 },
  { name: 'pulp', tissue: 'pulp', part: 'pulp', side: 0 },
  { name: 'nerve', tissue: 'vessel', part: 'nerve', side: 0 },
  { name: 'artery', tissue: 'vessel', part: 'nerve', side: 0 },
  { name: 'vein', tissue: 'vessel', part: 'nerve', side: 0 },
];

/** Where each layer travels when the tooth comes apart, in millimetres. */
const EXPLODE: Record<PartId, [number, number]> = {
  enamel: [12, 4],
  dentin: [1, 10],
  cementum: [-5, 20],
  pulp: [0, 0],
  canals: [0, 0],
  root: [0, 0],
  nerve: [-9, 0],
};

const HINGE_X = 6.4;
const INFECTED = new THREE.Color(0.34, 0.2, 0.16);
const FILLING = new THREE.Color(1.25, 3.7, 3.3);
const NATURAL = new THREE.Color(1, 1, 1);

/** The hero molar: ten separate solid pieces cut from one scanned tooth. */
export function ToothModel() {
  const parts = useParts('tooth');
  const rig = useRef<THREE.Group>(null);
  const pieces = useRef<Array<THREE.Group | null>>([]);
  const materials = useMemo(() => PIECES.map((piece) => createTissue(piece.tissue)), []);
  const hinge = useMemo(() => new THREE.Matrix4(), []);
  const smooth = useRef({ crown: 0, canal: 0 });

  useEffect(() => () => materials.forEach((material) => material.dispose()), [materials]);

  useFrame(({ clock }, delta) => {
    const { part: selected, beat, progress, showRoots } = getExperience();
    const s = smooth.current;
    s.crown = damp(s.crown, progress.crowns, 3.2, delta);
    s.canal = damp(s.canal, progress['root-canal'], 3.2, delta);

    if (rig.current) {
      hingeMatrix(view.bite, hinge);
      rig.current.matrix.copy(JAW_TO_TOOTH).multiply(hinge).multiply(TOOTH_TO_JAW);
    }

    // Crown and implant stories borrow the enamel shell as the finished crown.
    const crownHeight =
      beat === 'crowns'
        ? (1 - THREE.MathUtils.smoothstep(s.crown, 0.3, 0.98)) * 11 * pose.block
        : 0;
    const treating = beat === 'root-canal' ? 1 : 0;
    const breathe = (Math.sin(clock.elapsedTime * 1.8) + 1) / 2;

    // The finished root canal closes up again under its crown.
    const open = pose.open * (treating ? 1 - THREE.MathUtils.smoothstep(s.canal, 0.8, 0.99) : 1);

    PIECES.forEach((piece, index) => {
      const group = pieces.current[index];
      const material = materials[index];
      if (!group || !material) return;
      const u = material.userData.u;
      const [rise, spread] = EXPLODE[piece.part];
      group.position.set(0, rise * pose.explode, spread * piece.side * pose.explode);
      group.rotation.y = 0;
      if (piece.part === 'enamel') group.position.y += pose.lift * 10 + crownHeight;
      if (piece.side === 1 && open > 0.001) {
        // The near half opens like a door hinged along one edge.
        const angle = open * 2.05;
        group.rotation.y = angle;
        group.position.x += HINGE_X - HINGE_X * Math.cos(angle);
        group.position.z += HINGE_X * Math.sin(angle);
      }

      let reveal = piece.part === 'enamel' ? pose.enamel : pose.natural;
      const tint = u.uTint.value;
      if (piece.name === 'pulp' && treating) {
        const cleaned = 1 - THREE.MathUtils.smoothstep(s.canal, 0.3, 0.47);
        const filled = THREE.MathUtils.smoothstep(s.canal, 0.54, 0.73);
        reveal *= Math.max(cleaned, filled);
        tint.copy(filled > 0 ? FILLING : INFECTED);
      } else if (piece.name === 'pulp') tint.copy(NATURAL);
      if (
        piece.part === 'nerve' &&
        (treating || beat === 'crowns' || (pose.jaw > 0.5 && !showRoots))
      )
        reveal = 0;
      u.uReveal.value = damp(u.uReveal.value, reveal, 9, delta);
      group.visible = u.uReveal.value > 0.02;

      const matches = selected === piece.part || (selected === 'canals' && piece.part === 'pulp');
      const picking = beat === 'explore' && selected !== null;
      const guided =
        piece.part === 'enamel'
          ? pose.glowEnamel
          : piece.part === 'dentin'
            ? pose.glowDentin
            : piece.part === 'pulp'
              ? pose.glowPulp
              : 0;
      const spotlight = Math.max(pose.glowEnamel, pose.glowDentin, pose.glowPulp);
      const glow = picking ? (matches ? 0.75 : 0) : guided * (0.35 + breathe * 0.3);
      const dim = picking ? (matches ? 0 : 0.72) : spotlight * (guided > 0 ? 0 : 0.3);
      u.uGlow.value = damp(u.uGlow.value, glow, 6, delta);
      u.uDim.value = damp(u.uDim.value, dim, 6, delta);
    });

    // Keep labels on whichever side of the tooth faces the camera.
    const isBehind = Math.cos(pose.yaw) < 0 && pose.explode < 0.3;
    const near = isBehind ? -1 : 1;
    const outer = isBehind ? 1 : 0;
    const isOpen = pose.open > 0.5;
    anchors.track(
      'enamel',
      pieces.current[isOpen ? 1 : outer],
      isOpen ? -5.1 : 4.6 * near,
      isOpen ? 4 : 3.6,
      isOpen ? 0 : 3.2 * near,
    );
    anchors.track(
      'dentin',
      pieces.current[isOpen ? 3 : 2],
      isOpen ? -4.3 : 3.4,
      isOpen ? -3 : 2.6,
      isOpen ? 0 : 4,
    );
    anchors.track(
      'cementum',
      pieces.current[isOpen ? 5 : 4 + outer],
      isOpen ? -4.4 : -4.4 * near,
      -6.4,
      isOpen ? 0 : 2.6 * near,
    );
    anchors.track('pulp', pieces.current[6], -0.2, 0.2, 2.6);
    anchors.track('canals', pieces.current[6], 2.9, -7.2, 0.9);
    anchors.track('nerve', pieces.current[7], -1.1, -14.2, 0.4);
    anchors.track('root', pieces.current[4 + outer], 4, -9.4, 2.4 * near);
  });

  const select = (event: ThreeEvent<MouseEvent>, part: PartId) => {
    const { beat, part: current } = getExperience();
    if (event.delta > 6) return;
    if (beat === 'explore') {
      event.stopPropagation();
      setExperience({ part: current === part ? null : part });
    } else if (beat === 'jaw') {
      event.stopPropagation();
      setExperience({ tooth: 46, concern: null });
    }
  };

  return (
    <group ref={rig} matrixAutoUpdate={false}>
      {PIECES.map((piece, index) => (
        <group
          key={piece.name}
          ref={(node) => {
            pieces.current[index] = node;
          }}
        >
          <mesh
            castShadow
            receiveShadow
            geometry={parts.get(piece.name)}
            material={materials[index]}
            onClick={(event) => select(event, piece.part)}
            onPointerOver={() => {
              if (getExperience().beat === 'explore') document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              document.body.style.cursor = '';
            }}
          />
        </group>
      ))}
    </group>
  );
}
