import type { BeatId } from './poses';

export interface LabelNode {
  beats: BeatId[];
  root: HTMLElement;
  dot: HTMLElement;
  text?: HTMLElement;
  line?: SVGPathElement;
}

/** Label elements live in the page and are positioned by the 3D scene every frame. */
export const labelNodes: { stage: HTMLElement | null; items: Map<string, LabelNode> } = {
  stage: null,
  items: new Map(),
};
