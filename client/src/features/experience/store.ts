import { useSyncExternalStore } from 'react';
import type { ConcernId, PartId, TreatmentId } from './content';
import { POSES, type BeatId, type Pose } from './poses';

/** Written by the scroll timeline and read every frame, so it stays outside React. */
export const pose: Pose = { ...POSES.hero };

/** Derived each frame from the pose plus whatever the visitor is looking at. */
export const view = { bite: 0 };

/** Drag and pointer input, also read every frame. */
export const input = { yaw: 0, pitch: 0, zoom: 1, pointerX: 0, pointerY: 0 };

export interface ExperienceState {
  beat: BeatId;
  part: PartId | null;
  concern: ConcernId | null;
  tooth: number | null;
  hoveredTooth: number | null;
  showRoots: boolean;
  isReady: boolean;
  /** 0 to 1 through each treatment. */
  progress: Record<TreatmentId, number>;
}

const INITIAL: ExperienceState = {
  beat: 'hero',
  part: null,
  concern: null,
  tooth: null,
  hoveredTooth: null,
  showRoots: false,
  isReady: false,
  progress: { implants: 0, crowns: 0, 'root-canal': 0, braces: 0, whitening: 0 },
};

let state = INITIAL;
const listeners = new Set<() => void>();

export const getExperience = () => state;

export function setExperience(change: Partial<ExperienceState>) {
  const isSame = (Object.keys(change) as Array<keyof ExperienceState>).every(
    (key) => state[key] === change[key],
  );
  if (isSame) return;
  state = { ...state, ...change };
  listeners.forEach((listener) => listener());
}

export function setProgress(id: TreatmentId, value: number) {
  setExperience({ progress: { ...state.progress, [id]: value } });
}

export function resetExperience() {
  Object.assign(pose, POSES.hero);
  Object.assign(input, { yaw: 0, pitch: 0, zoom: 1 });
  state = INITIAL;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useExperience<T>(select: (state: ExperienceState) => T): T {
  return useSyncExternalStore(subscribe, () => select(state));
}
