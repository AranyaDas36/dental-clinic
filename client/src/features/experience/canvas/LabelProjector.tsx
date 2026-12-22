import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { labelNodes } from '../labelNodes';
import { getExperience, pose } from '../store';
import { anchors } from './anchors';
import { damp } from './models';

interface Placed {
  id: string;
  side: -1 | 1;
  x: number;
  y: number;
  labelY: number;
}

const GAP = 40;

/** Projects 3D anchors to the screen, then spaces the labels out so they never overlap. */
export function LabelProjector() {
  const point = useRef(new THREE.Vector3());
  const heights = useRef(new Map<string, number>());
  // Label widths are measured once, not every frame: reading layout right after writing
  // transforms forces the browser to lay out the page again, which shows up as stutter.
  const widths = useRef(new Map<string, number>());
  const measuredAt = useRef({ width: 0, height: 0 });
  const daylight = useRef('');

  useEffect(() => {
    let isCancelled = false;
    void document.fonts?.ready.then(() => {
      if (!isCancelled) widths.current.clear();
    });
    return () => {
      isCancelled = true;
    };
  }, []);

  useFrame(({ camera, size }, delta) => {
    const shade = pose.daylight.toFixed(3);
    if (shade !== daylight.current) {
      daylight.current = shade;
      labelNodes.stage?.style.setProperty('--daylight', shade);
    }
    if (measuredAt.current.width !== size.width || measuredAt.current.height !== size.height) {
      measuredAt.current = { width: size.width, height: size.height };
      widths.current.clear();
    }
    const { beat, part, concern } = getExperience();
    const isTall = size.width / size.height < 0.9;
    const middle = isTall ? size.width / 2 : size.width * (0.5 + pose.shift);
    const placed: Placed[] = [];

    for (const [id, node] of labelNodes.items) {
      const anchor = anchors.points.get(id);
      // Show only the chosen problem marker, and hide any that have turned to the far side of the jaw.
      const isFar =
        id.startsWith('concern-') &&
        anchor &&
        (concern
          ? id !== `concern-${concern}`
          : anchor.x * camera.position.x + (anchor.z + 6) * camera.position.z < 0);
      const isOn = node.beats.includes(beat) && !isFar;
      const on = String(Boolean(anchor && isOn));
      if (node.root.dataset.on !== on) node.root.dataset.on = on;
      if (!anchor || !isOn) continue;
      point.current.copy(anchor).project(camera);
      const x = ((point.current.x + 1) / 2) * size.width;
      const y = ((1 - point.current.y) / 2) * size.height;
      node.dot.style.transform = `translate(${x}px, ${y}px)`;
      const dim = String(Boolean(part && beat === 'explore' && part !== id));
      if (node.root.dataset.dim !== dim) node.root.dataset.dim = dim;
      if (node.text) placed.push({ id, side: x < middle ? -1 : 1, x, y, labelY: y });
    }

    for (const side of [-1, 1]) {
      const column = placed.filter((label) => label.side === side).sort((a, b) => a.y - b.y);
      column.forEach((label, index) => {
        const above = column[index - 1];
        if (above && label.labelY < above.labelY + GAP) label.labelY = above.labelY + GAP;
      });
    }

    for (const label of placed) {
      const text = labelNodes.items.get(label.id)?.text;
      if (text && !widths.current.get(label.id)) widths.current.set(label.id, text.offsetWidth);
    }

    const reach = isTall ? 26 : Math.min(90, size.width * 0.06);
    for (const label of placed) {
      const node = labelNodes.items.get(label.id);
      if (!node?.text || !node.line) continue;
      const previous = heights.current.get(label.id);
      const labelY =
        previous === undefined || Math.abs(previous - label.labelY) > 160
          ? label.labelY
          : damp(previous, label.labelY, 9, delta);
      heights.current.set(label.id, labelY);
      const width = widths.current.get(label.id) ?? 0;
      let edge = label.x + label.side * reach;
      const minimum = isTall ? 12 + width : size.width * 0.41 + width;
      if (label.side < 0) edge = Math.max(edge, isTall ? minimum : Math.min(minimum, label.x));
      else edge = Math.min(edge, size.width - 14 - width);
      node.text.style.transform = `translate(${label.side < 0 ? edge - width : edge}px, ${labelY}px) translateY(-50%)`;
      node.line.setAttribute('d', `M${label.x} ${label.y}L${edge - label.side * 6} ${labelY}`);
    }
  });

  return null;
}
