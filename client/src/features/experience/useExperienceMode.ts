import { useEffect, useState } from 'react';

export type ExperienceMode = 'static' | 'live';

function canRunLive(): boolean {
  if (typeof window.matchMedia !== 'function') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (connection?.saveData) return false;
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

/** Live 3D where it will run well; still images everywhere else. */
export function useExperienceMode(): [ExperienceMode, () => void] {
  const [mode, setMode] = useState<ExperienceMode>('static');

  useEffect(() => {
    if (canRunLive()) setMode('live');
  }, []);

  return [mode, () => setMode('static')];
}

export const isSmallScreen = () => window.innerWidth < 900;
