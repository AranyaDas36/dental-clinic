import { useMemo, useState } from 'react';
import type { PublicServiceItem } from '@/api/public';
import { Icon } from '@/components/Icon';
import { formatPrice } from '@/lib/services';

interface ServicesSectionProps {
  services: PublicServiceItem[];
  settings: {
    heading: string;
    description: string;
    showPricing: boolean;
    featuredOnly: boolean;
  };
  isLoading?: boolean;
  phone?: string;
  onSelectService?: (service: PublicServiceItem) => void;
}

function getServiceTitle(name: string): string {
  const normalizedName = name.trim();
  if (/^rct$/i.test(normalizedName)) return 'Root Canal Treatment (RCT)';
  if (/^root canal treatment$/i.test(normalizedName)) return 'Root Canal Treatment (RCT)';
  return normalizedName;
}

const PRICE_LABELS: Record<string, string> = {
  starting_at: 'Starting from',
  range: 'Price range',
  quote: 'Pricing',
};

function ServiceRow({
  service,
  index,
  showPricing,
  onSelectService,
}: {
  service: PublicServiceItem;
  index: number;
  showPricing: boolean;
  onSelectService?: (service: PublicServiceItem) => void;
}) {
  const title = getServiceTitle(service.name);
  const description = service.shortDescription.trim() || service.description.trim();
  const price = formatPrice(service).replace(/^From /, '');
  // "RCT" described as "Root Canal Treatment" would only repeat the expanded title.
  const repeatsTitle = title.toLowerCase().includes(description.toLowerCase());

  return (
    <article className="price-row">
      <span className="price-index" aria-hidden="true">
        {String(index + 1).padStart(2, '0')}
      </span>
      <div>
        <h3>{title}</h3>
        <p>{repeatsTitle ? service.category : description}</p>
      </div>
      {showPricing && (
        <p className="price">
          <small>{PRICE_LABELS[service.priceType] ?? 'Treatment fee'}</small>
          <strong data-long={price.length > 9}>{price}</strong>
        </p>
      )}
      <a
        href="#appointment"
        aria-label={`Book now: ${title}`}
        onClick={() => onSelectService?.(service)}
        className="btn btn-solid justify-self-start"
      >
        Book now
        <Icon name="arrow" className="go h-5 w-5" />
      </a>
    </article>
  );
}

export function ServicesSection({
  services,
  settings,
  isLoading = false,
  phone,
  onSelectService,
}: ServicesSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const availableServices = useMemo(
    () => (settings.featuredOnly ? services.filter((service) => service.isFeatured) : services),
    [services, settings.featuredOnly],
  );
  const categories = useMemo(
    () => Array.from(new Set(availableServices.map((service) => service.category).filter(Boolean))),
    [availableServices],
  );
  const displayedServices =
    selectedCategory === 'All'
      ? availableServices
      : availableServices.filter((service) => service.category === selectedCategory);

  return (
    <section id="services">
      <div className="wrap band">
        <div className="section-head split">
          <div>
            <p className="eyebrow">Treatments &amp; fees</p>
            <h2>{settings.heading}</h2>
          </div>
          <p className="lead">Transparent pricing for every treatment, with no hidden costs.</p>
        </div>

        {!isLoading && categories.length > 1 && (
          <div className="filters" role="group" aria-label="Filter services by category">
            {['All', ...categories].map((category) => (
              <button
                key={category}
                type="button"
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {isLoading ? (
          <div role="status" aria-label="Loading services" aria-busy="true" className="price-list">
            <div className="skeleton" />
            <div className="skeleton" />
          </div>
        ) : displayedServices.length === 0 ? (
          <p className="empty-note">No treatments are listed in this category yet.</p>
        ) : (
          <div className="price-list">
            {displayedServices.map((service, index) => (
              <ServiceRow
                key={service.id}
                index={index}
                service={service}
                showPricing={settings.showPricing}
                onSelectService={onSelectService}
              />
            ))}
          </div>
        )}

        <p className="help-line">
          <span>
            <strong>Not sure what you need?</strong> Tell us what is bothering you.
          </span>
          {phone && (
            <a href={`tel:${phone.replace(/\s/g, '')}`} className="btn">
              <Icon name="phone" />
              Call the clinic
            </a>
          )}
        </p>
      </div>
    </section>
  );
}
