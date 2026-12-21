import type { ClinicInfo } from '@dental/shared';
import { Icon } from '@/components/Icon';
import { Reveal } from '@/components/Reveal';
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

export function ContactSection({ clinic, settings }: ContactSectionProps) {
  const postalCode = clinic.contact.postalCode.trim();
  const hasPostalCode = postalCode.length > 0 && !/^(not provided|unknown|n\/a)$/i.test(postalCode);
  const currentStatus = getClinicStatus(clinic.openingHours);
  const currentDayKey = currentStatus.dayKey;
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
    <section
      id="contact"
      className="scroll-mt-16 bg-[var(--color-surface)] py-[var(--section-space)]"
    >
      <div className="container-page space-y-10">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div className="space-y-4">
            <p className="eyebrow">Location &amp; hours</p>
            <h2 className="text-4xl leading-tight tracking-tight md:text-6xl">
              {settings.heading}
            </h2>
          </div>
          <p className="inline-flex items-center gap-2.5 rounded-full border border-black/8 bg-[var(--color-background)] px-4 py-2 font-semibold">
            <span
              aria-hidden="true"
              className={`h-2.5 w-2.5 rounded-full ${
                currentStatus.isOpen ? 'status-pulse bg-emerald-500' : 'bg-amber-400'
              }`}
            />
            {currentStatus.text}
          </p>
        </Reveal>

        <div className="grid gap-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-black/5 bg-[var(--color-background)]">
              {settings.showMap && (
                <iframe
                  title={`Map showing ${clinic.name}`}
                  src={mapSrc}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="min-h-72 w-full flex-1 border-0"
                />
              )}
              <div className="flex flex-wrap items-start justify-between gap-5 p-6 md:p-8">
                <div className="flex max-w-md gap-4">
                  <span className="icon-tile">
                    <Icon name="pin" />
                  </span>
                  <address className="not-italic">
                    <span className="font-semibold">
                      {clinic.contact.addressLine1}
                      {clinic.contact.addressLine2 ? `, ${clinic.contact.addressLine2}` : ''}
                    </span>
                    <br />
                    <span className="text-[var(--color-muted-text)]">
                      {clinic.contact.city}, {clinic.contact.state}
                      {hasPostalCode ? ` ${postalCode}` : ''}, {clinic.contact.country}
                    </span>
                  </address>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-brand rounded-full px-5 py-2.5 text-sm font-semibold"
                >
                  Open in Google Maps
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal className="space-y-6 lg:col-span-5" delayMs={120}>
            <div className="rounded-3xl border border-black/5 bg-[var(--color-background)] p-6 md:p-8">
              <h3 className="flex items-center gap-3 text-xl">
                <span className="icon-tile">
                  <Icon name="clock" />
                </span>
                Opening hours
              </h3>
              <dl className="mt-5 space-y-1">
                {clinic.openingHours.map((schedule) => {
                  const isToday = schedule.day.toLowerCase() === currentDayKey;
                  return (
                    <div
                      key={schedule.day}
                      className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm ${
                        isToday
                          ? 'bg-[var(--color-primary)] font-bold text-white'
                          : 'text-[var(--color-text)]'
                      }`}
                    >
                      <dt>
                        {DAY_LABELS[schedule.day] || schedule.day}
                        {isToday && ' · Today'}
                      </dt>
                      <dd>
                        {schedule.closed
                          ? 'Closed'
                          : schedule.open && schedule.close
                            ? `${formatClinicTime(schedule.open)} – ${formatClinicTime(schedule.close)}`
                            : 'Hours not available'}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {clinic.contact.phone && (
                <a
                  href={`tel:${clinic.contact.phone.replace(/\s/g, '')}`}
                  className="contact-action"
                >
                  <Icon name="phone" />
                  {clinic.contact.phone}
                </a>
              )}
              {settings.showWhatsApp && whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-action contact-action-whatsapp"
                >
                  <Icon name="chat" />
                  WhatsApp
                </a>
              )}
              {clinic.contact.email && (
                <a
                  href={`mailto:${clinic.contact.email}`}
                  className="contact-action break-all sm:col-span-2"
                >
                  <Icon name="mail" />
                  {clinic.contact.email}
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
