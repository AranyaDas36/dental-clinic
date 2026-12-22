import type { PartId } from './content';

/** One frame of the film. Every value is a number so the scroll timeline can blend them. */
export interface Pose {
  yaw: number;
  pitch: number;
  distance: number;
  x: number;
  y: number;
  z: number;
  /** Where the subject sits on screen, as a fraction of width. */
  shift: number;
  /** 0 = the molar stands upright, 1 = the whole jaw does. */
  turn: number;
  /** 0 = midnight studio, 1 = ivory clinic. */
  daylight: number;
  natural: number;
  enamel: number;
  lift: number;
  open: number;
  explode: number;
  jaw: number;
  bite: number;
  block: number;
  braces: number;
  crowded: number;
  glowEnamel: number;
  glowDentin: number;
  glowPulp: number;
}

export type BeatId =
  | 'hero'
  | 'whole'
  | 'enamel'
  | 'dentin'
  | 'pulp'
  | 'canals'
  | 'exploded'
  | 'explore'
  | 'jaw'
  | 'implants'
  | 'crowns'
  | 'root-canal'
  | 'braces'
  | 'whitening';

const TURN = Math.PI * 2;

const tooth: Pose = {
  yaw: 0.42,
  pitch: 0.12,
  distance: 70,
  x: 0,
  y: -3.6,
  z: 0,
  shift: 0.2,
  turn: 0,
  daylight: 0,
  natural: 1,
  enamel: 1,
  lift: 0,
  open: 0,
  explode: 0,
  jaw: 0,
  bite: 0,
  block: 0,
  braces: 0,
  crowded: 0,
  glowEnamel: 0,
  glowDentin: 0,
  glowPulp: 0,
};
const mouth: Pose = { ...tooth, turn: 1, jaw: 1, yaw: TURN * 2, x: 0, y: -8, z: 6 };

export const POSES: Record<BeatId, Pose> = {
  hero: tooth,
  whole: { ...tooth, yaw: 2.5, pitch: 0.04, distance: 68 },
  enamel: { ...tooth, yaw: TURN + 0.3, pitch: 0.72, distance: 52, y: 1.2, glowEnamel: 1 },
  dentin: { ...tooth, yaw: TURN + 0.55, pitch: 0.2, distance: 86, y: 1.6, lift: 1, glowDentin: 1 },
  pulp: {
    ...tooth,
    yaw: TURN - 0.06,
    pitch: 0.1,
    distance: 66,
    x: 2.6,
    y: -1.6,
    open: 1,
    glowPulp: 1,
    shift: 0.17,
  },
  canals: {
    ...tooth,
    yaw: TURN + 0.16,
    pitch: -0.04,
    distance: 46,
    x: 1.2,
    y: -6.6,
    open: 1,
    glowPulp: 0.6,
  },
  exploded: {
    ...tooth,
    yaw: TURN + 1.02,
    pitch: 0.24,
    distance: 128,
    y: -1.8,
    explode: 1,
    shift: 0.21,
  },
  explore: {
    ...tooth,
    yaw: TURN + 0.86,
    pitch: 0.2,
    distance: 112,
    y: -1.8,
    explode: 0.72,
    shift: 0.22,
  },
  jaw: {
    ...mouth,
    yaw: TURN * 2 + 0.5,
    pitch: 0.12,
    distance: 232,
    bite: 0.45,
    y: -3,
    shift: 0.19,
  },
  implants: {
    ...tooth,
    yaw: TURN * 2 + 0.2,
    pitch: 0.2,
    distance: 94,
    y: -6,
    natural: 0,
    enamel: 0,
    block: 1,
    shift: 0.21,
  },
  crowns: {
    ...tooth,
    yaw: TURN * 2 - 0.34,
    pitch: 0.26,
    distance: 96,
    y: -4.5,
    block: 1,
    shift: 0.21,
  },
  'root-canal': {
    ...tooth,
    yaw: TURN * 2 + 0.04,
    pitch: 0.08,
    distance: 68,
    x: 2.6,
    open: 1,
    shift: 0.17,
  },
  braces: {
    ...mouth,
    yaw: TURN * 2 - 0.12,
    pitch: 0.02,
    distance: 138,
    y: -8.5,
    z: 22,
    bite: 0.12,
    braces: 1,
    crowded: 1,
    shift: 0.22,
  },
  whitening: {
    ...mouth,
    yaw: TURN * 2 + 0.3,
    pitch: 0.03,
    distance: 132,
    y: -9.5,
    z: 20,
    bite: 0.1,
    daylight: 1,
    shift: 0.22,
  },
};

/** Which labels are worth showing at each stop. */
export const BEAT_LABELS: Partial<Record<BeatId, PartId[]>> = {
  hero: ['enamel', 'root'],
  whole: ['enamel', 'cementum', 'root'],
  enamel: ['enamel'],
  dentin: ['enamel', 'dentin', 'cementum'],
  pulp: ['pulp', 'dentin', 'enamel'],
  canals: ['canals', 'nerve', 'cementum'],
  exploded: ['enamel', 'dentin', 'pulp', 'canals', 'cementum', 'nerve'],
  explore: ['enamel', 'dentin', 'pulp', 'canals', 'cementum', 'nerve'],
};
