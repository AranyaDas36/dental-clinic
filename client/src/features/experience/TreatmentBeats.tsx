import { useEffect, useRef, useState } from 'react';
import type { PublicServiceItem } from '@/api/public';
import { formatPrice } from '@/lib/services';
import { Beat } from './Beat';
import { TREATMENTS } from './content';
import { setProgress, useExperience } from './store';

type Treatment = (typeof TREATMENTS)[number];

const STEP_MS = 2600;

/** Says plainly whether the clinic lists this treatment, so nothing here reads as a promise. */
export function Availability({
  match,
  services,
  onSelectService,
}: {
  match: RegExp;
  services: PublicServiceItem[];
  onSelectService?: (service: PublicServiceItem) => void;
}) {
  const service = services.find((item) => match.test(`${item.name} ${item.shortDescription}`));
  return (
    <p className="availability">
      {service ? (
        <>
          <span>
            Listed at this clinic, <strong>{formatPrice(service)}</strong>
          </span>
          <a href="#appointment" className="text-link" onClick={() => onSelectService?.(service)}>
            Request this treatment
          </a>
        </>
      ) : (
        <>
          <span>Ask the clinic if this suits you and is available.</span>
          <a href="#appointment" className="text-link">
            Ask about it
          </a>
        </>
      )}
    </p>
  );
}

export function TreatmentBeats({
  services,
  onSelectService,
}: {
  services: PublicServiceItem[];
  onSelectService?: (service: PublicServiceItem) => void;
}) {
  return (
    <div id="treatments">
      {TREATMENTS.map((treatment) => (
        <Beat
          key={treatment.id}
          id={treatment.id}
          anchor={`treatment-${treatment.id}`}
          labelledBy={`beat-${treatment.id}`}
        >
          <h2 id={`beat-${treatment.id}`}>{treatment.title}</h2>
          <p className="beat-text">{treatment.text}</p>
          {treatment.steps ? (
            <Steps treatment={treatment} steps={treatment.steps} />
          ) : (
            <Slider treatment={treatment} />
          )}
          <Availability
            match={treatment.match}
            services={services}
            onSelectService={onSelectService}
          />
        </Beat>
      ))}
    </div>
  );
}

/** Plays through the steps once when reached, then hands control to the visitor. */
function Steps({
  treatment,
  steps,
}: {
  treatment: Treatment;
  steps: NonNullable<Treatment['steps']>;
}) {
  const isActive = useExperience((state) => state.beat === treatment.id && state.isReady);
  const [step, setStep] = useState(0);
  const wasTouched = useRef(false);

  useEffect(() => {
    setProgress(treatment.id, (step + 1) / steps.length);
  }, [step, steps.length, treatment.id]);

  useEffect(() => {
    if (!isActive || wasTouched.current || step >= steps.length - 1) return;
    const timer = setTimeout(() => setStep(step + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [isActive, step, steps.length]);

  return (
    <div className="step-player">
      <div className="step-tabs" role="group" aria-label={`Steps: ${treatment.title}`}>
        {steps.map((item, index) => (
          <button
            key={item.name}
            type="button"
            aria-pressed={step === index}
            data-done={index <= step}
            onClick={() => {
              wasTouched.current = true;
              setStep(index);
            }}
          >
            {item.name}
          </button>
        ))}
      </div>
      <p className="step-text">{steps[step]?.text}</p>
    </div>
  );
}

function Slider({ treatment }: { treatment: Treatment }) {
  const { slider } = treatment;
  const isActive = useExperience((state) => state.beat === treatment.id && state.isReady);
  const value = useExperience((state) => state.progress[treatment.id]);
  const wasTouched = useRef(false);

  // Show the change once so the control explains itself.
  useEffect(() => {
    if (!isActive || wasTouched.current) return;
    let frame = 0;
    let start = 0;
    const tick = (now: number) => {
      start ||= now;
      const t = Math.min(Math.max((now - start - 900) / 2600, 0), 1);
      if (wasTouched.current) return;
      setProgress(treatment.id, t * t * (3 - 2 * t));
      if (t < 1) frame = requestAnimationFrame(tick);
      else wasTouched.current = true;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isActive, treatment.id]);

  if (!slider) return null;
  return (
    <label className="morph">
      <span>{slider.label}</span>
      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(value * 100)}
        aria-valuetext={`${Math.round(value * 100)}% towards ${slider.to.toLowerCase()}`}
        onChange={(event) => {
          wasTouched.current = true;
          setProgress(treatment.id, Number(event.target.value) / 100);
        }}
      />
      <span className="morph-ends" aria-hidden="true">
        <span>{slider.from}</span>
        <span>{slider.to}</span>
      </span>
    </label>
  );
}
