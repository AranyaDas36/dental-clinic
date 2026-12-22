import { Component, lazy, Suspense, useEffect, useRef, type ReactNode } from 'react';
import type { ClinicInfo } from '@dental/shared';
import type { PublicServiceItem } from '@/api/public';
import { AnatomyBeats } from './AnatomyBeats';
import { HeroBeat, type HeroSettings } from './HeroBeat';
import { JawBeat } from './JawBeat';
import { labelNodes } from './labelNodes';
import { Labels } from './Labels';
import { resetExperience, useExperience } from './store';
import { TreatmentBeats } from './TreatmentBeats';
import { useExperienceMode } from './useExperienceMode';
import './experience.css';

const ExperienceCanvas = lazy(() => import('./canvas/ExperienceCanvas'));

/** If the 3D scene fails for any reason, the page carries on with still images. */
class SceneBoundary extends Component<
  { onFail: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFail();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const CHAPTERS = [
  {
    href: '#anatomy',
    label: 'Inside a tooth',
    beats: ['whole', 'enamel', 'dentin', 'pulp', 'canals', 'exploded', 'explore'],
  },
  { href: '#jaw', label: 'The whole mouth', beats: ['jaw'] },
  {
    href: '#treatments',
    label: 'Treatments',
    beats: ['implants', 'crowns', 'root-canal', 'braces', 'whitening'],
  },
];

interface JourneyProps {
  settings: HeroSettings;
  clinic?: ClinicInfo;
  services: PublicServiceItem[];
  onSelectService?: (service: PublicServiceItem) => void;
}

export function Journey({ settings, clinic, services, onSelectService }: JourneyProps) {
  const root = useRef<HTMLDivElement>(null);
  const [mode, failToStatic] = useExperienceMode();
  const isReady = useExperience((state) => state.isReady);
  const beat = useExperience((state) => state.beat);

  useEffect(() => {
    if (mode !== 'live' || !root.current) return;
    let stop: (() => void) | undefined;
    let isCancelled = false;
    const element = root.current;
    void import('./masterTimeline').then(({ createMasterTimeline }) => {
      if (!isCancelled) stop = createMasterTimeline(element);
    });
    return () => {
      isCancelled = true;
      stop?.();
      resetExperience();
    };
  }, [mode]);

  return (
    <div ref={root} className="journey" data-mode={mode} data-ready={isReady} data-beat-now={beat}>
      {mode === 'live' && (
        <div
          className="stage"
          ref={(node) => {
            labelNodes.stage = node;
          }}
        >
          <div className="stage-day" />
          <SceneBoundary onFail={failToStatic}>
            <Suspense fallback={null}>
              <ExperienceCanvas onFail={failToStatic} />
            </Suspense>
          </SceneBoundary>
          <div className="stage-shade" />
          <Labels />
          <p className="stage-loading" role="status">
            {isReady ? '' : 'Preparing the 3D model'}
          </p>
        </div>
      )}
      <div className="beats">
        <HeroBeat settings={settings} clinic={clinic} />
        <AnatomyBeats />
        <JawBeat />
        <TreatmentBeats services={services} onSelectService={onSelectService} />
      </div>
      {mode === 'live' && (
        <nav className="chapters" aria-label="Journey chapters">
          <div>
            {CHAPTERS.map((chapter) => (
              <a
                key={chapter.href}
                href={chapter.href}
                aria-current={chapter.beats.includes(beat) ? 'step' : undefined}
              >
                {chapter.label}
              </a>
            ))}
            <a href="#clinic">Skip to the clinic</a>
          </div>
        </nav>
      )}
    </div>
  );
}
