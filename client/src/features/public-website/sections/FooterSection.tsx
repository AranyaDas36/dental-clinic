import type { CSSProperties } from 'react';
import type { ClinicInfo, NavigationItem, WebsiteSnapshot } from '@dental/shared';
import { Icon } from '@/components/Icon';
import { formatClinicTime, getClinicStatus } from '@/lib/clinic-hours';
import { ToothMark } from '../ToothMark';

interface FooterSectionProps {
  clinic: ClinicInfo;
  footer: WebsiteSnapshot['footer'];
  settings: {
    showPolicies: boolean;
    showSocial: boolean;
    copyrightText: string;
  };
  navigation?: NavigationItem[];
  canBook?: boolean;
  layoutVariant?: string;
}

const SHORT_DAY: Record<string, string> = {
  monday: 'Mon',
  tuesday: 'Tue',
  wednesday: 'Wed',
  thursday: 'Thu',
  friday: 'Fri',
  saturday: 'Sat',
  sunday: 'Sun',
};

/** Runs of days with the same hours, so a full week reads as three short lines. */
export function groupHours(hours: ClinicInfo['openingHours']) {
  const label = (day: ClinicInfo['openingHours'][number]) =>
    day.closed || !day.open || !day.close
      ? 'Closed'
      : `${formatClinicTime(day.open)} – ${formatClinicTime(day.close)}`;
  const groups: Array<{ days: string; hours: string }> = [];
  let start = 0;
  hours.forEach((day, index) => {
    const next = hours[index + 1];
    if (next && label(next) === label(day)) return;
    const first = SHORT_DAY[hours[start]!.day.toLowerCase()] ?? hours[start]!.day;
    const last = SHORT_DAY[day.day.toLowerCase()] ?? day.day;
    groups.push({ days: start === index ? first : `${first} – ${last}`, hours: label(day) });
    start = index + 1;
  });
  return groups;
}

const digits = (value: string) => value.replace(/[^0-9]/g, '');

export function FooterSection({
  clinic,
  footer,
  settings,
  navigation = [],
  canBook = true,
}: FooterSectionProps) {
  const { contact } = clinic;
  const status = getClinicStatus(clinic.openingHours);
  const hours = groupHours(clinic.openingHours);
  const whatsapp = contact.whatsapp || contact.phone;
  const links = [
    ...(settings.showPolicies ? footer.policyLinks : []),
    ...(settings.showSocial ? footer.socialLinks : []),
  ];
  const explore = navigation.filter((item) => item.visible);
  const address = [contact.addressLine1, contact.addressLine2].filter(Boolean).join(', ');
  const mapQuery = encodeURIComponent(
    [clinic.name, address, contact.city, contact.state].filter(Boolean).join(', '),
  );

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-cta">
          <div>
            <p className="eyebrow">Ready when you are</p>
            <p className="display footer-cta-title">
              A calmer visit to the dentist starts with one call.
            </p>
          </div>
          <div className="footer-cta-actions">
            {canBook && (
              <a href="#appointment" className="btn btn-light">
                Book a visit
                <Icon name="arrow" className="go h-5 w-5" />
              </a>
            )}
            {contact.phone && (
              <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className="btn btn-ghost-light">
                <Icon name="phone" />
                {contact.phone}
              </a>
            )}
          </div>
        </div>

        <div className="footer-cols">
          <div className="footer-brand">
            <ToothMark />
            <p className="display footer-name">{clinic.name}</p>
            <p>{footer.aboutText || clinic.tagline}</p>
            <p className="status" data-open={status.isOpen}>
              {status.text}
            </p>
          </div>

          {explore.length > 0 && (
            <nav aria-label="Footer">
              <h2 className="footer-head">Explore</h2>
              <ul>
                {explore.map((item) => (
                  <li key={item.href}>
                    <a href={item.href}>{item.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div>
            <h2 className="footer-head">Visit</h2>
            <address>
              {address && (
                <>
                  {address}
                  <br />
                </>
              )}
              {contact.city}, {contact.state}
            </address>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-link"
            >
              <Icon name="pin" className="h-4 w-4" />
              Get directions
            </a>
          </div>

          {hours.length > 0 && (
            <div>
              <h2 className="footer-head">Hours</h2>
              <dl className="footer-hours">
                {hours.map((group) => (
                  <div key={group.days}>
                    <dt>{group.days}</dt>
                    <dd data-closed={group.hours === 'Closed'}>{group.hours}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <div>
            <h2 className="footer-head">Contact</h2>
            <ul>
              {contact.phone && (
                <li>
                  <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className="footer-link">
                    <Icon name="phone" className="h-4 w-4" />
                    {contact.phone}
                  </a>
                </li>
              )}
              {whatsapp && (
                <li>
                  <a
                    href={`https://wa.me/${digits(whatsapp)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-link"
                  >
                    <Icon name="chat" className="h-4 w-4" />
                    WhatsApp
                  </a>
                </li>
              )}
              {contact.email && (
                <li>
                  <a href={`mailto:${contact.email}`} className="footer-link break-all">
                    <Icon name="mail" className="h-4 w-4" />
                    {contact.email}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <p
          className="footer-wordmark"
          aria-hidden="true"
          style={{ '--chars': clinic.name.length } as CSSProperties}
        >
          {clinic.name}
        </p>

        <div className="footer-end">
          <p>{settings.copyrightText || `© ${new Date().getFullYear()} ${clinic.name}`}</p>
          <ul>
            {links.map((link) => (
              <li key={`${link.label}-${link.href}`}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
            <li>
              <a href="/admin/login">Staff sign in</a>
            </li>
            <li>
              <a href="#" className="to-top">
                Back to top
                <Icon name="arrow" className="h-4 w-4 -rotate-90" />
              </a>
            </li>
          </ul>
        </div>
        <p className="footer-credit">
          The 3D anatomy is for general education, not diagnosis. Adapted from{' '}
          <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html" rel="noopener">
            BodyParts3D
          </a>
          , © The Database Center for Life Science, licensed under{' '}
          <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en" rel="noopener">
            CC BY-SA 2.1 Japan
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
