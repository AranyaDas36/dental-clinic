import { useEffect, useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { getExperience, pose, setExperience, view } from '../store';
import { anchors } from './anchors';
import { Braces, type ToothRig } from './Braces';
import { Implant } from './Implant';
import { createTissue, type Tissue } from './materials';
import { damp, hingeMatrix, JAW_TO_TOOTH, useParts } from './models';

/** Crowding before treatment: turn, tip, and offset for each front tooth. */
const CROWDED: Record<number, [turn: number, tip: number, x: number, y: number, z: number]> = {
  14: [0.2, 0.02, -0.4, 0.2, 0.3],
  13: [-0.3, 0.1, -0.5, -0.6, 0.9],
  12: [0.46, -0.08, 0.5, -0.3, -2],
  11: [-0.26, 0.06, 0.4, 0.4, 0.8],
  21: [0.34, -0.07, -0.5, -0.5, -0.4],
  22: [-0.42, 0.1, -0.3, 0.3, 0.9],
  23: [0.3, -0.09, 0.4, -0.7, 0.7],
  24: [-0.2, 0, 0.3, 0, -0.4],
};

/** Teeth swapped for a damaged version, or taken away, to show each concern. */
const SWAPS: Record<string, { concern: string; hides: string }> = {
  tooth_36_decay: { concern: 'decay', hides: 'tooth_36' },
  tooth_11_chip: { concern: 'damaged', hides: 'tooth_11' },
};
const GAPS: Record<string, string> = { missing: 'tooth_24', implant: 'tooth_35' };

export const CONCERN_ANCHORS: Record<string, [tooth: string, x: number, y: number, z: number]> = {
  decay: ['tooth_36', 23.5, -9.5, 3.5],
  missing: ['tooth_24', 22.6, -6, 22.5],
  misaligned: ['tooth_12', -11.3, -9, 34.9],
  damaged: ['tooth_11', -5.5, -12, 37],
  wisdom: ['tooth_48', -30, -5, -17],
  implant: ['tooth_35', 22, -10, 11],
};

const tissueOf = (name: string): Tissue =>
  name.startsWith('tooth') ? 'tooth' : name.startsWith('gum') ? 'gum' : 'bone';
const isLower = (name: string) => /lower|mandible|tooth_[34]/.test(name);
const numberOf = (name: string) => (name.startsWith('tooth') ? Number(name.slice(6, 8)) : null);

const STAINED = new THREE.Color(0.95, 0.76, 0.47);
const LIGHT = new THREE.Color(1.1, 1.12, 1.16);
const PLAIN = new THREE.Color(1, 1, 1);

/** Both jaws: every tooth is its own mesh, set in gums and bone. */
export function JawModel() {
  const parts = useParts('jaw');
  const lower = useRef<THREE.Group>(null);
  const braceRig = useRef<THREE.Group>(null);
  const smooth = useRef({ crowded: 0, shade: 0.35, braces: 0 });
  const rigs = useRef(new Map<string, THREE.Group>());

  const pieces = useMemo(
    () =>
      // The detailed hero molar stands in for number 46.
      [...parts.entries()]
        .filter(([name]) => name !== 'tooth_46')
        .map(([name, geometry]) => ({
          name,
          geometry,
          number: numberOf(name),
          material: createTissue(tissueOf(name)),
          centre: geometry.boundingBox!.getCenter(new THREE.Vector3()),
        })),
    [parts],
  );
  useEffect(() => () => pieces.forEach((piece) => piece.material.dispose()), [pieces]);

  const toothRigs = useMemo<ToothRig>(() => (number) => rigs.current.get(`tooth_${number}`), []);

  useFrame((_, delta) => {
    const { beat, concern, tooth, hoveredTooth, showRoots, progress } = getExperience();
    const s = smooth.current;
    const crowdedTarget =
      beat === 'braces' ? (1 - progress.braces) * pose.crowded : concern === 'misaligned' ? 1 : 0;
    s.crowded = damp(s.crowded, crowdedTarget, 3, delta);
    s.shade = damp(s.shade, beat === 'whitening' ? progress.whitening : 0.5, 4, delta);
    if (lower.current) hingeMatrix(view.bite, lower.current.matrix);

    const inJaw = beat === 'jaw';
    const isSmile =
      beat === 'braces' ||
      beat === 'whitening' ||
      (inJaw && (concern === 'missing' || concern === 'misaligned' || concern === 'damaged'));
    // Lift the upper jaw away to look down on the lower teeth.
    const isLowerOnly =
      inJaw && (concern === 'decay' || concern === 'wisdom' || concern === 'implant');
    pieces.forEach((piece) => {
      const rig = rigs.current.get(piece.name);
      if (!rig) return;
      const u = piece.material.userData.u;
      const swap = SWAPS[piece.name];
      const isNeighbour = piece.name === 'tooth_45' || piece.name === 'tooth_47';
      let reveal = isNeighbour ? Math.max(pose.jaw, pose.block) : pose.jaw;
      if (isSmile && (piece.name === 'mandible' || piece.name === 'maxilla')) reveal = 0;
      if (isLowerOnly && !isLower(piece.name)) reveal = 0;
      if (swap) reveal = inJaw && concern === swap.concern ? pose.jaw : 0;
      if (concern && inJaw) {
        if (GAPS[concern] === piece.name) reveal = 0;
        if (
          Object.values(SWAPS).some(
            (entry) => entry.concern === concern && entry.hides === piece.name,
          )
        )
          reveal = 0;
      }
      if (showRoots && inJaw && piece.number === null) reveal = 0;
      u.uReveal.value = damp(u.uReveal.value, reveal, 7, delta);
      u.uTrim.value = isSmile && piece.number !== null ? 1 : 0;
      rig.visible = u.uReveal.value > 0.02;
      if (!rig.visible) return;

      const crowd = piece.number ? CROWDED[piece.number] : undefined;
      if (crowd) {
        const [turn, tip, x, y, z] = crowd;
        rig.position.set(x, y, z).multiplyScalar(s.crowded).add(piece.centre);
        rig.rotation.set(0, turn * s.crowded, tip * s.crowded);
      }

      const isChosen = piece.number !== null && piece.number === tooth;
      const isHovered = piece.number !== null && piece.number === hoveredTooth;
      const isShown =
        swap?.concern === concern || (concern === 'wisdom' && piece.name === 'tooth_48');
      const glow = inJaw ? (isChosen ? 0.6 : isHovered ? 0.42 : isShown ? 0.12 : 0) : 0;
      u.uGlow.value = damp(u.uGlow.value, glow, 9, delta);
      u.uDim.value = damp(u.uDim.value, inJaw && tooth && !isChosen ? 0.45 : 0, 5, delta);
      if (piece.number !== null) {
        if (beat === 'whitening') u.uTint.value.lerpColors(STAINED, LIGHT, s.shade);
        else u.uTint.value.lerp(PLAIN, 0.08);
      }
    });

    for (const [id, [name, x, y, z]] of Object.entries(CONCERN_ANCHORS)) {
      anchors.track(
        `concern-${id}`,
        name.startsWith('tooth_1') || name.startsWith('tooth_2') ? braceRig.current : lower.current,
        x,
        y,
        z,
      );
    }
    if (tooth && tooth !== 46) {
      const rig = rigs.current.get(`tooth_${tooth}`);
      anchors.track('tooth', rig, 0, 0, 0);
    }
  });

  const handlers = (number: number | null) =>
    number === null
      ? {}
      : {
          onPointerOver: (event: ThreeEvent<PointerEvent>) => {
            if (getExperience().beat !== 'jaw' || event.pointerType === 'touch') return;
            event.stopPropagation();
            setExperience({ hoveredTooth: number });
            document.body.style.cursor = 'pointer';
          },
          onPointerOut: () => {
            if (getExperience().hoveredTooth === number) setExperience({ hoveredTooth: null });
            document.body.style.cursor = '';
          },
          onClick: (event: ThreeEvent<MouseEvent>) => {
            if (getExperience().beat !== 'jaw' || event.delta > 6) return;
            event.stopPropagation();
            setExperience({
              tooth: getExperience().tooth === number ? null : number,
              concern: null,
            });
          },
        };

  const render = (lowerJaw: boolean) =>
    pieces
      .filter((piece) => isLower(piece.name) === lowerJaw)
      .map((piece) => (
        <group
          key={piece.name}
          position={piece.centre}
          ref={(node) => {
            if (node) rigs.current.set(piece.name, node);
            else rigs.current.delete(piece.name);
          }}
        >
          <mesh
            castShadow
            receiveShadow
            geometry={piece.geometry}
            material={piece.material}
            position={[-piece.centre.x, -piece.centre.y, -piece.centre.z]}
            {...handlers(piece.number)}
          />
        </group>
      ));

  return (
    <group matrix={JAW_TO_TOOTH} matrixAutoUpdate={false}>
      <group ref={braceRig}>
        {render(false)}
        <Braces rigFor={toothRigs} />
      </group>
      <group ref={lower} matrixAutoUpdate={false}>
        {render(true)}
        <group position={[19.8, -11.6, 10.6]} rotation={[-0.12, 0, 0.1]} scale={0.82}>
          <Implant
            isShown={() => getExperience().beat === 'jaw' && getExperience().concern === 'implant'}
            withAbutment
          />
        </group>
      </group>
    </group>
  );
}
