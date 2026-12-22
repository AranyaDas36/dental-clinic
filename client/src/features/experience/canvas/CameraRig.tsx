import { useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ConcernId } from '../content';
import type { BeatId } from '../poses';
import { getExperience, input, pose, view } from '../store';
import { damp, TOOTH_TO_JAW } from './models';

interface Focus {
  yaw: number;
  pitch: number;
  distance: number;
  at: [number, number, number];
  bite: number;
}

/** Close-up framing for each concern, in jaw space. */
const FOCUS: Record<ConcernId, Focus> = {
  decay: { yaw: 0.35, pitch: 0.85, distance: 122, at: [14, -16, 6], bite: 0.2 },
  missing: { yaw: 0.62, pitch: 0.02, distance: 124, at: [6, -7, 16], bite: 0.3 },
  misaligned: { yaw: -0.1, pitch: 0, distance: 126, at: [0, -8, 22], bite: 0.3 },
  damaged: { yaw: -0.12, pitch: 0, distance: 108, at: [-1, -8, 26], bite: 0.3 },
  wisdom: { yaw: -0.5, pitch: 0.75, distance: 150, at: [-12, -14, -4], bite: 0.2 },
  implant: { yaw: 0.85, pitch: 0.3, distance: 122, at: [12, -17, 8], bite: 0.2 },
};

/** Kept clear for the site header on phones. */
const HEADER_SPACE = 78;
const FULL_TURN = Math.PI * 2;
const { clamp, lerp } = THREE.MathUtils;

export function CameraRig({ subject }: { subject: RefObject<THREE.Group | null> }) {
  const focus = useRef({ mix: 0, yaw: 0, pitch: 0, distance: 120, x: 0, y: 0, z: 0, bite: 0 });
  const drag = useRef({ yaw: 0, pitch: 0, zoom: 1 });
  const parallax = useRef({ x: 0, y: 0 });
  const intro = useRef(1);
  const room = useRef({ fit: 0, up: 0 });
  const lastBeat = useRef<BeatId>('hero');
  // Where the words start on tall screens. Read now and then, not every frame.
  const panelTop = useRef({ beat: '' as string, value: 0, age: 0 });
  const turn = useRef({
    from: new THREE.Quaternion(),
    to: new THREE.Quaternion().setFromRotationMatrix(TOOTH_TO_JAW),
    shift: new THREE.Vector3().setFromMatrixPosition(TOOTH_TO_JAW),
  });

  useFrame(({ camera, size, clock }, delta) => {
    const { beat, concern, isReady } = getExperience();
    // Each stop starts from its own framing, whatever was dragged before.
    if (beat !== lastBeat.current) {
      lastBeat.current = beat;
      Object.assign(input, { yaw: 0, pitch: 0, zoom: 1 });
    }
    if (isReady) intro.current = damp(intro.current, 0, 1.3, delta);

    if (subject.current) {
      const { from, to, shift } = turn.current;
      subject.current.quaternion.slerpQuaternions(from, to, pose.turn);
      subject.current.position.copy(shift).multiplyScalar(pose.turn);
    }

    const f = focus.current;
    const goal = beat === 'jaw' && concern ? FOCUS[concern] : null;
    f.mix = damp(f.mix, goal ? 1 : 0, 3.4, delta);
    if (goal) {
      const rate = f.mix < 0.05 ? 60 : 3.6;
      f.yaw = damp(f.yaw, goal.yaw, rate, delta);
      f.pitch = damp(f.pitch, goal.pitch, rate, delta);
      f.distance = damp(f.distance, goal.distance, rate, delta);
      f.x = damp(f.x, goal.at[0], rate, delta);
      f.y = damp(f.y, goal.at[1], rate, delta);
      f.z = damp(f.z, goal.at[2], rate, delta);
      f.bite = damp(f.bite, goal.bite, rate, delta);
    }
    view.bite = lerp(pose.bite, f.bite, f.mix);

    const d = drag.current;
    d.yaw = damp(d.yaw, input.yaw, 7, delta);
    d.pitch = damp(d.pitch, input.pitch, 7, delta);
    d.zoom = damp(d.zoom, input.zoom, 6, delta);
    const p = parallax.current;
    p.x = damp(p.x, input.pointerX, 2.4, delta);
    p.y = damp(p.y, input.pointerY, 2.4, delta);

    const baseYaw = pose.yaw - Math.round(pose.yaw / FULL_TURN) * FULL_TURN * f.mix;
    const yaw =
      lerp(baseYaw, f.yaw, f.mix) +
      d.yaw +
      p.x * 0.09 +
      Math.sin(clock.elapsedTime * 0.35) * 0.05 -
      intro.current * 0.7;
    const pitch = clamp(lerp(pose.pitch, f.pitch, f.mix) + d.pitch + p.y * 0.05, -0.7, 1.35);
    // On tall screens the words sit below, so fit the model into the space above them.
    const isTall = size.width / size.height < 0.9;
    const r = room.current;
    if (isTall) {
      const cached = panelTop.current;
      cached.age += 1;
      if (cached.beat !== beat || cached.age > 30) {
        const panel = document.querySelector<HTMLElement>(`[data-beat='${beat}'] .beat-panel`);
        Object.assign(cached, { beat, age: 0, value: panel?.offsetTop ?? size.height * 0.5 });
      }
      const free = Math.max(cached.value - HEADER_SPACE, 150);
      const wide = 1.4 + 0.5 * pose.jaw + 0.35 * pose.block + 0.55 * pose.open + 0.5 * pose.explode;
      const narrowness = 0.46 / (size.width / size.height);
      const rate = r.fit === 0 ? 1000 : 4;
      r.fit = damp(r.fit, Math.max(wide * narrowness, (size.height / free) * 0.86), rate, delta);
      r.up = damp(r.up, size.height / 2 - (HEADER_SPACE + free / 2), rate, delta);
    }
    const fit = isTall ? r.fit : 1;
    const distance =
      lerp(pose.distance, f.distance, f.mix) * d.zoom * fit * (1 + intro.current * 0.55);

    const x = lerp(pose.x, f.x, f.mix);
    const y = lerp(pose.y, f.y, f.mix) + Math.sin(clock.elapsedTime * 0.8) * 0.22 * (1 - pose.turn);
    const z = lerp(pose.z, f.z, f.mix);
    camera.position.set(
      x + Math.sin(yaw) * Math.cos(pitch) * distance,
      y + Math.sin(pitch) * distance,
      z + Math.cos(yaw) * Math.cos(pitch) * distance,
    );
    camera.lookAt(x, y, z);
    if (camera instanceof THREE.PerspectiveCamera) {
      const right = isTall ? 0 : pose.shift * size.width;
      const up = isTall ? r.up : 0;
      camera.setViewOffset(size.width, size.height, -right, up, size.width, size.height);
    }
  });

  return null;
}
