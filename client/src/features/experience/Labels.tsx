import { useEffect, useRef } from 'react';
import { CONCERN_IDS, CONCERNS, PARTS, type ConcernId, type PartId } from './content';
import { labelNodes } from './labelNodes';
import { BEAT_LABELS, type BeatId } from './poses';
import { setExperience, useExperience } from './store';

const beatsFor = (part: PartId) =>
  (Object.entries(BEAT_LABELS) as Array<[BeatId, PartId[]]>)
    .filter(([, parts]) => parts.includes(part))
    .map(([beat]) => beat);

function PartLabel({ id }: { id: PartId }) {
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const line = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (!root.current || !dot.current) return;
    labelNodes.items.set(id, {
      beats: beatsFor(id),
      root: root.current,
      dot: dot.current,
      text: text.current ?? undefined,
      line: line.current ?? undefined,
    });
    return () => {
      labelNodes.items.delete(id);
    };
  }, [id]);

  return (
    <div ref={root} className="label">
      <svg className="label-line">
        <path ref={line} />
      </svg>
      <span ref={dot} className="label-dot" />
      <span ref={text} className="label-text">
        {PARTS[id].name}
      </span>
    </div>
  );
}

function ConcernMarker({ id }: { id: ConcernId }) {
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLButtonElement>(null);
  const isOn = useExperience((state) => state.concern === id);

  useEffect(() => {
    if (!root.current || !dot.current) return;
    const key = `concern-${id}`;
    labelNodes.items.set(key, { beats: ['jaw'], root: root.current, dot: dot.current });
    return () => {
      labelNodes.items.delete(key);
    };
  }, [id]);

  return (
    <div ref={root} className="label marker" data-selected={isOn}>
      <button
        ref={dot}
        type="button"
        className="marker-dot"
        tabIndex={-1}
        onClick={() => setExperience({ concern: isOn ? null : id, tooth: null })}
      >
        <span>{CONCERNS[id].name}</span>
      </button>
    </div>
  );
}

/** Names pinned to the 3D model. The same words are in the page text, so these stay decorative. */
export function Labels() {
  return (
    <div className="labels" aria-hidden="true">
      {(Object.keys(PARTS) as PartId[]).map((id) => (
        <PartLabel key={id} id={id} />
      ))}
      {CONCERN_IDS.map((id) => (
        <ConcernMarker key={id} id={id} />
      ))}
    </div>
  );
}
