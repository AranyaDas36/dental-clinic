import type { ClinicInfo } from '@dental/shared';
import { Icon } from '@/components/Icon';
import { formatClinicTime, getClinicStatus } from '@/lib/clinic-hours';

interface ContactSectionProps {
  clinic: ClinicInfo;
  settings: {
    heading: string;
    showMap: boolean;
    showWhatsApp: boolean;
    mapEmbedUrl: string | null;
  };
  layoutVariant?: string;
}

const DAY_LABELS: Record<string, string> = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday',
};

const toHours = (time: string) => {
  const [hour = 0, minute = 0] = time.split(':').map(Number);
  return hour + minute / 60;
};

/** The week drawn to scale, so a short Saturday looks shorter than a full weekday. */
function WeekHours({ hours, today }: { hours: ClinicInfo['openingHours']; today: string }) {
  const openDays = hours.filter((day) => !day.closed && day.open && day.close);
  const start = Math.min(...openDays.map((day) => toHours(day.open!)));
  const span = Math.max(...openDays.map((day) => toHours(day.close!))) - start;

  return (
    <dl className="week">
      {hours.map((day) => {
        const isOpen = !day.closed && day.open && day.close;
        return (
          <div key={day.day} data-today={day.day.toLowerCase() === today}>
            <dt>{DAY_LABELS[day.day] || day.day}</dt>
            <dd className="day-track">
              {isOpen ? (
                <span
                  className="day-bar"
                  style={{
                    marginLeft: `${((toHours(day.open!) - start) / span) * 100}%`,
                    width: `${((toHours(day.close!) - toHours(day.open!)) / span) * 100}%`,
                  }}
                >
                  {formatClinicTime(day.open!)} – {formatClinicTime(day.close!)}
                </span>
              ) : (
                <span className="day-closed">{day.closed ? 'Closed' : 'Hours not available'}</span>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

export function ContactSection({ clinic, settings }: ContactSectionProps) {
  const postalCode = clinic.contact.postalCode.trim();
  const hasPostalCode = postalCode.length > 0 && !/^(not provided|unknown|n\/a)$/i.test(postalCode);
  const currentStatus = getClinicStatus(clinic.openingHours);
  const mapQuery = encodeURIComponent(
    [
      clinic.name,
      clinic.contact.addressLine1,
      clinic.contact.city,
      clinic.contact.state,
      hasPostalCode ? postalCode : '',
    ]
      .filter(Boolean)
      .join(', '),
  );
  const mapSrc = settings.mapEmbedUrl ?? `https://www.google.com/maps?q=${mapQuery}&output=embed`;

  const whatsappHref = clinic.contact.whatsapp
    ? `https://wa.me/${clinic.contact.whatsapp.replace(/[^0-9]/g, '')}`
    : clinic.contact.phone
      ? `https://wa.me/${clinic.contact.phone.replace(/[^0-9]/g, '')}`
      : null;

  return (
    <section id="contact">
      <div className="wrap band">
        <div className="section-head split">
          <div>
            <p className="eyebrow">Find us</p>
            <h2>{settings.heading}</h2>
          </div>
          <p className="status" data-open={currentStatus.isOpen}>
            {currentStatus.text}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-8">
          {clinic.contact.phone && (
            <a href={`tel:${clinic.contact.phone.replace(/\s/g, '')}`} className="big-phone">
              {clinic.contact.phone}
            </a>
          )}
          <div className="flex flex-wrap gap-3">
            {settings.showWhatsApp && whatsappHref && (
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn">
                <Icon name="chat" />
                WhatsApp
              </a>
            )}
            {clinic.contact.email && (
              <a href={`mailto:${clinic.contact.email}`} className="btn break-all">
                <Icon name="mail" />
                {clinic.contact.email}
              </a>
            )}
          </div>
        </div>

        <div className="contact-grid">
          <div>
            <h3 className="mb-6 text-2xl">Opening hours</h3>
            <WeekHours hours={clinic.openingHours} today={currentStatus.dayKey} />
          </div>
          <div className="flex flex-col gap-6">
            <address className="text-lg not-italic">
              <strong>
                {clinic.contact.addressLine1}
                {clinic.contact.addressLine2 ? `, ${clinic.contact.addressLine2}` : ''}
              </strong>
              <br />
              {clinic.contact.city}, {clinic.contact.state}
              {hasPostalCode ? ` ${postalCode}` : ''}, {clinic.contact.country}
              <br />
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-link mt-3 inline-block"
              >
                Open in Google Maps
              </a>
            </address>
            {settings.showMap && (
              <div className="map flex-1">
                <iframe
                  title={`Map showing ${clinic.name}`}
                  src={mapSrc}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
