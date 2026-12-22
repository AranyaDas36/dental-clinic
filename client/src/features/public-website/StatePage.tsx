import type { ReactNode } from 'react';
import { ToothMark } from './ToothMark';

interface StatePageProps {
  title: string;
  children: ReactNode;
  busy?: boolean;
}

/** Full-screen loading, missing, and error states, in the same voice as the rest of the site. */
export function StatePage({ title, children, busy = false }: StatePageProps) {
  return (
    <div className="site full-state" data-busy={busy} role={busy ? 'status' : undefined}>
      <ToothMark />
      <h1>{title}</h1>
      {children}
    </div>
  );
}
