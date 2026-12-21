import { useState } from 'react';
import type { ClinicInfo } from '@dental/shared';
import type { PublicMediaItem } from '@/api/public';
import { Icon } from '@/components/Icon';
import { Reveal } from '@/components/Reveal';
import { optimizedImageUrl } from '@/lib/media';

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

export function DentistSection({
  dentist,
  media,
  settings,
  layoutVariant = 'portraitLeft',
}: DentistSectionProps) {
  const [portraitLoadFailed, setPortraitLoadFailed] = useState(false);
  const portrait = dentist.portraitMediaId ? media[dentist.portraitMediaId] : undefined;
  const showQualifications = settings.showQualifications && dentist.qualifications.length > 0;

  return (
    <section id="dentist" className="scroll-mt-16 overflow-hidden py-[var(--section-space)]">
      <div className="container-page">
        <div
          className={`grid items-center gap-14 lg:grid-cols-12 lg:gap-16 ${
            layoutVariant === 'portraitRight' ? 'lg:[&>*:first-child]:order-2' : ''
          }`}
        >
          <Reveal className="lg:col-span-5">
            <div className="portrait-frame relative mx-auto max-w-md">
              <div className="relative aspect-4/5 overflow-hidden rounded-[2rem] bg-[var(--color-surface)] shadow-2xl">
                {portrait?.url && !portraitLoadFailed ? (
                  <img
                    src={optimizedImageUrl(portrait.url, 900)}
                    alt={portrait.altText || dentist.name}
                    loading="lazy"
                    onError={() => setPortraitLoadFailed(true)}
                    className="h-full w-full object-cover transition duration-700 hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-[var(--color-primary)]/10 text-7xl font-semibold text-[var(--color-primary)]">
                    {dentist.name.charAt(0) || 'D'}
                  </div>
                )}
              </div>
              {showQualifications && (
                <div className="float-slow absolute -bottom-6 right-4 flex items-center gap-3 rounded-2xl bg-[var(--color-surface)] px-5 py-4 shadow-2xl sm:-right-6">
                  <span className="brand-mark flex h-11 w-11 items-center justify-center rounded-xl text-white">
                    <Icon name="award" className="h-6 w-6" />
                  </span>
                  <span>
                    <span className="block text-xs text-[var(--color-muted-text)]">
                      Qualifications
                    </span>
                    <span className="block font-bold">{dentist.qualifications.join(', ')}</span>
                  </span>
                </div>
              )}
            </div>
          </Reveal>

          <Reveal className="space-y-6 lg:col-span-7" delayMs={120}>
            <p className="eyebrow">{settings.heading}</p>
            <div>
              <h2 className="text-4xl leading-tight tracking-tight md:text-6xl">{dentist.name}</h2>
              {dentist.title.trim() && (
                <p className="mt-3 text-lg font-semibold text-[var(--color-primary)]">
                  {dentist.title}
                </p>
              )}
            </div>

            {dentist.bio.trim() && (
              <p className="text-lg leading-relaxed text-[var(--color-muted-text)]">
                {dentist.bio}
              </p>
            )}

            {settings.showSpecializations && dentist.specializations.length > 0 && (
              <div>
                <h3 className="text-base">Areas of practice</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {dentist.specializations.map((specialty) => (
                    <span
                      key={specialty}
                      className="rounded-full border border-[var(--color-primary)]/15 bg-[var(--color-primary)]/8 px-4 py-1.5 text-sm font-semibold text-[var(--color-primary)]"
                    >
                      {specialty}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <a
              href="#appointment"
              className="btn-brand inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 font-semibold"
            >
              Book a visit
              <Icon name="arrow" />
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
