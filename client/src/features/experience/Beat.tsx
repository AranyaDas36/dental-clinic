import type { ReactNode } from 'react';
import type { BeatId } from './poses';
import { useExperience } from './store';

/** One stop on the journey: text pinned in place while the 3D scene plays behind it. */
export function Beat({
  id,
  anchor,
  length = 'normal',
  labelledBy,
  children,
}: {
  id: BeatId;
  anchor?: string;
  length?: 'short' | 'normal' | 'long';
  labelledBy?: string;
  children: ReactNode;
}) {
  const isActive = useExperience((state) => state.beat === id);
  return (
    <section
      id={anchor}
      className="beat"
      data-beat={id}
      data-length={length}
      data-active={isActive}
      data-tone={id === 'whitening' ? 'light' : 'dark'}
      aria-labelledby={labelledBy}
    >
      <div className="beat-inner">
        <img
          className="beat-still"
          src={`/models/stills/${id}.webp`}
          alt=""
          width={1100}
          height={1100}
          loading={id === 'hero' ? 'eager' : 'lazy'}
        />
        <div className="beat-panel">{children}</div>
      </div>
    </section>
  );
}
