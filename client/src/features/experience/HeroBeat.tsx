import type { ClinicInfo } from '@dental/shared';
import { Icon } from '@/components/Icon';
import { getClinicStatus } from '@/lib/clinic-hours';
import { Beat } from './Beat';

export interface HeroSettings {
  headline: string;
  subtitle: string;
  imageMediaId: string | null;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
}

export function HeroBeat({ settings, clinic }: { settings: HeroSettings; clinic?: ClinicInfo }) {
  const status = clinic ? getClinicStatus(clinic.openingHours) : null;
  return (
    <Beat id="hero" length="short" labelledBy="hero-title">
      <p className="hero-kicker">Advanced dental care</p>
      <h1 id="hero-title" className="hero-headline">
        The science behind every beautiful smile.
        <span className="sr-only"> </span>
        <span className="hero-clinic">{settings.headline}</span>
      </h1>
      {settings.subtitle && <p className="hero-lead">{settings.subtitle}</p>}
      <div className="hero-actions">
        <a href={settings.primaryCta.href} className="btn btn-solid">
          {settings.primaryCta.label}
        </a>
        <a href="#anatomy" className="btn">
          Explore the experience
          <Icon name="arrow" className="go h-5 w-5 rotate-90" />
        </a>
      </div>
      {status && (
        <p className="status" data-open={status.isOpen}>
          {status.text}
        </p>
      )}
    </Beat>
  );
}
