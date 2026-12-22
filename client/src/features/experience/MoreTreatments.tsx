import type { PublicServiceItem } from '@/api/public';
import { MORE_TREATMENTS } from './content';
import { Availability } from './TreatmentBeats';

/** The treatments that are better told in words and simple pictures than in 3D. */
export function MoreTreatments({
  services,
  onSelectService,
}: {
  services: PublicServiceItem[];
  onSelectService?: (service: PublicServiceItem) => void;
}) {
  return (
    <section className="more-care" aria-label="More kinds of dental care">
      {MORE_TREATMENTS.map((treatment) => (
        <article key={treatment.id} id={`treatment-${treatment.id}`} className="care">
          <div className="care-art">
            {treatment.id === 'children' ? (
              <ToothCount />
            ) : (
              <img
                src={`/models/stills/${treatment.id}.webp`}
                alt=""
                width={900}
                height={680}
                loading="lazy"
              />
            )}
          </div>
          <div className="care-copy">
            <h2>{treatment.title}</h2>
            <p className="lead">{treatment.text}</p>
            <Availability
              match={treatment.match}
              services={services}
              onSelectService={onSelectService}
            />
          </div>
        </article>
      ))}
    </section>
  );
}

const arch = (count: number, radius: number) =>
  Array.from({ length: count }, (_, index) => {
    const angle = Math.PI * (0.04 + (0.92 * index) / (count - 1));
    return { x: 200 - Math.cos(angle) * radius, y: Math.sin(angle) * radius * 1.12 };
  });

/** Twenty milk teeth make way for up to thirty-two adult ones. */
function ToothCount() {
  return (
    <svg viewBox="0 0 400 340" role="img" aria-label="20 milk teeth, then up to 32 adult teeth">
      {[-1, 1].map((half) => (
        <g key={half} transform={`translate(0 ${half < 0 ? 160 : 180}) scale(1 ${half})`}>
          {arch(16, 138).map((dot) => (
            <circle key={dot.x} className="adult" cx={dot.x} cy={dot.y} r="9.5" />
          ))}
          {arch(10, 88).map((dot) => (
            <circle key={dot.x} className="milk" cx={dot.x} cy={dot.y} r="8" />
          ))}
        </g>
      ))}
      <text x="200" y="164" textAnchor="middle">
        20 milk teeth
      </text>
      <text x="200" y="190" textAnchor="middle">
        32 adult teeth
      </text>
    </svg>
  );
}
