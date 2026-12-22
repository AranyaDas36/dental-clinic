import { ANATOMY_BEATS, EXPLORABLE_PARTS, PARTS } from './content';
import { Beat } from './Beat';
import { setExperience, useExperience } from './store';

export function AnatomyBeats() {
  return (
    <>
      {ANATOMY_BEATS.map((beat, index) => (
        <Beat
          key={beat.id}
          id={beat.id}
          anchor={index === 0 ? 'anatomy' : undefined}
          labelledBy={`beat-${beat.id}`}
        >
          {'part' in beat && (
            <p className="layer-count" aria-hidden="true">
              {ANATOMY_BEATS.slice(1, 5).map((layer) => (
                <span key={layer.id} data-on={layer.id === beat.id} />
              ))}
            </p>
          )}
          <h2 id={`beat-${beat.id}`}>{beat.title}</h2>
          <p className="beat-text">{beat.text}</p>
        </Beat>
      ))}
      <ExploreBeat />
    </>
  );
}

function ExploreBeat() {
  const selected = useExperience((state) => state.part);
  const part = selected ? PARTS[selected] : null;

  return (
    <Beat id="explore" length="long" labelledBy="beat-explore">
      <h2 id="beat-explore">Take it apart yourself</h2>
      <p className="beat-text">
        Choose a layer to see what it does.{' '}
        <span className="live-only">You can also tap it on the tooth, or drag to turn.</span>
      </p>
      <div className="chips" role="group" aria-label="Parts of the tooth">
        {EXPLORABLE_PARTS.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={selected === id}
            onClick={() => setExperience({ part: selected === id ? null : id })}
          >
            {PARTS[id].name}
          </button>
        ))}
      </div>
      <div className="readout" data-empty={!part} aria-live="polite">
        {part ? (
          <>
            <h3>{part.name}</h3>
            <p>
              {part.line} {part.detail}
            </p>
          </>
        ) : (
          <p>Six parts, one tooth.</p>
        )}
      </div>
    </Beat>
  );
}
