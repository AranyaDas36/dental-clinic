import type { ClinicInfo } from '@dental/shared';
import type { PublicMediaItem } from '@/api/public';
import { Reveal } from '@/components/Reveal';
import { photoSources } from '@/lib/media';

interface ArrivalSectionProps {
  clinic: ClinicInfo;
  media: Record<string, PublicMediaItem>;
  photoIds: string[];
}

/** Where the film ends and the real clinic begins. */
export function ArrivalSection({ clinic, media, photoIds }: ArrivalSectionProps) {
  const photos = photoIds.flatMap((id) => media[id] ?? []).slice(0, 2);

  return (
    <section id="clinic" className="arrival">
      <div className="wrap">
        <div className="arrival-grid">
          <div>
            <p className="eyebrow">The clinic</p>
            <h2>Good science still needs a kind hand.</h2>
          </div>
          <p className="lead">{clinic.tagline}</p>
        </div>
        {photos.length > 0 && (
          <Reveal className="arrival-photos">
            {photos.map((photo) => (
              <img
                key={photo.url}
                {...photoSources(photo.url, 1000)}
                alt={photo.altText || photo.caption || `Inside ${clinic.name}`}
                loading="lazy"
              />
            ))}
          </Reveal>
        )}
      </div>
    </section>
  );
}
