import { useState } from 'react';
import type { ClinicInfo } from '@dental/shared';
import type { PublicMediaItem } from '@/api/public';
import { Icon } from '@/components/Icon';
import { Reveal } from '@/components/Reveal';
import { photoSources } from '@/lib/media';

interface DentistSectionProps {
  dentist: ClinicInfo['dentist'];
  media: Record<string, PublicMediaItem>;
  settings: {
    heading: string;
    showQualifications: boolean;
    showSpecializations: boolean;
  };
  layoutVariant?: string;
}

/** Photos narrower than this look soft when stretched across the column. */
const SHARP_AT_FULL_SIZE = 600;

export function DentistSection({
  dentist,
  media,
  settings,
  layoutVariant = 'portraitLeft',
}: DentistSectionProps) {
  const [portraitLoadFailed, setPortraitLoadFailed] = useState(false);
  const [isWide, setIsWide] = useState(false);
  const [isSmall, setIsSmall] = useState(false);
  const portrait = dentist.portraitMediaId ? media[dentist.portraitMediaId] : undefined;
  const facts = [
    { label: 'Role', value: dentist.title.trim() },
    {
      label: 'Qualification',
      value: settings.showQualifications ? dentist.qualifications.join(', ') : '',
    },
    {
      label: 'Practice',
      value: settings.showSpecializations ? dentist.specializations.join(', ') : '',
    },
  ].filter((fact) => fact.value);

  return (
    <section id="dentist" className="on-field">
      <div className="wrap band">
        <div className="section-head">
          <p className="eyebrow">Your dentist</p>
          <h2>{settings.heading}</h2>
        </div>
        <div className="dentist-grid" data-flip={layoutVariant === 'portraitRight'}>
          <div className="portrait" data-wide={isWide} data-small={isSmall}>
            {portrait?.url && !portraitLoadFailed ? (
              <img
                {...photoSources(portrait.url, 700)}
                alt={portrait.altText || dentist.name}
                loading="lazy"
                onLoad={(event) => {
                  const { naturalWidth, naturalHeight } = event.currentTarget;
                  setIsWide(naturalWidth > naturalHeight);
                  setIsSmall(naturalWidth < SHARP_AT_FULL_SIZE);
                }}
                onError={() => setPortraitLoadFailed(true)}
              />
            ) : (
              <span className="display portrait-initial">{dentist.name.charAt(0) || 'D'}</span>
            )}
            {settings.showQualifications && dentist.qualifications.length > 0 && (
              <span className="portrait-chip">
                <Icon name="award" className="h-4 w-4" />
                {dentist.qualifications.join(', ')}
              </span>
            )}
          </div>

          <Reveal>
            <h3 className="dentist-name">{dentist.name}</h3>
            {dentist.bio.trim() && <p className="dentist-bio">{dentist.bio}</p>}
            {facts.length > 0 && (
              <dl className="facts">
                {facts.map((fact) => (
                  <div key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <a href="#appointment" className="btn btn-solid">
              Book a visit
              <Icon name="arrow" className="go h-5 w-5" />
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
