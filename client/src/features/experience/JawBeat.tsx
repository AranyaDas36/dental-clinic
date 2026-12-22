import { Beat } from './Beat';
import { CONCERN_IDS, CONCERNS, describeTooth } from './content';
import { input, setExperience, useExperience } from './store';

const TURN_STEP = 0.55;

export function JawBeat() {
  const concernId = useExperience((state) => state.concern);
  const tooth = useExperience((state) => state.tooth);
  const hovered = useExperience((state) => state.hoveredTooth);
  const showRoots = useExperience((state) => state.showRoots);
  const concern = concernId ? CONCERNS[concernId] : null;
  const chosenTooth = tooth ? describeTooth(tooth) : null;

  function reset() {
    Object.assign(input, { yaw: 0, pitch: 0, zoom: 1 });
    setExperience({ concern: null, tooth: null, showRoots: false });
  }

  return (
    <Beat id="jaw" anchor="jaw" length="long" labelledBy="beat-jaw">
      <h2 id="beat-jaw">Now, the whole mouth</h2>
      <p className="beat-text">
        Choose a problem to see where it happens.{' '}
        <span className="live-only">Or tap any tooth to learn its name.</span>
      </p>
      <div className="chips" role="group" aria-label="Common dental problems">
        {CONCERN_IDS.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={concernId === id}
            onClick={() => {
              Object.assign(input, { yaw: 0, pitch: 0, zoom: 1 });
              setExperience({
                concern: concernId === id ? null : id,
                tooth: null,
                showRoots: false,
              });
            }}
          >
            {CONCERNS[id].name}
          </button>
        ))}
      </div>
      <div className="readout" data-empty={!concern && !chosenTooth} aria-live="polite">
        {concern ? (
          <>
            <h3>{concern.name}</h3>
            <p className="readout-place">Shown on: {concern.tooth.toLowerCase()}</p>
            <p>{concern.text}</p>
            <a href={`#treatment-${concern.treatment}`} className="text-link">
              {concern.link}
            </a>
          </>
        ) : chosenTooth ? (
          <>
            <h3>{chosenTooth.name}</h3>
            <p>
              This tooth {chosenTooth.job}. Dentists write it as number {tooth}.
            </p>
          </>
        ) : (
          <p>{hovered ? describeTooth(hovered).name : 'An adult mouth has up to 32 teeth.'}</p>
        )}
      </div>
      <div className="view-tools" role="group" aria-label="3D view controls">
        <button type="button" aria-label="Turn left" onClick={() => (input.yaw -= TURN_STEP)}>
          <ToolIcon d="M9 6 4 11l5 5M4 11h9a6 6 0 0 1 6 6v1" />
        </button>
        <button type="button" aria-label="Turn right" onClick={() => (input.yaw += TURN_STEP)}>
          <ToolIcon d="m15 6 5 5-5 5m5-5h-9a6 6 0 0 0-6 6v1" />
        </button>
        <button
          type="button"
          aria-label="Zoom in"
          onClick={() => (input.zoom = Math.max(0.5, input.zoom - 0.18))}
        >
          <ToolIcon d="M12 5v14M5 12h14" />
        </button>
        <button
          type="button"
          aria-label="Zoom out"
          onClick={() => (input.zoom = Math.min(1.3, input.zoom + 0.18))}
        >
          <ToolIcon d="M5 12h14" />
        </button>
        <button
          type="button"
          className="wide"
          aria-pressed={showRoots}
          onClick={() => setExperience({ showRoots: !showRoots, concern: null })}
        >
          Show roots
        </button>
        <button type="button" className="wide" onClick={reset}>
          Reset view
        </button>
      </div>
    </Beat>
  );
}

function ToolIcon({ d }: { d: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
    >
      <path d={d} />
    </svg>
  );
}
