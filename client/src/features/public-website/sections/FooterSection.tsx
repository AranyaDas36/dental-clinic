import type { ClinicInfo, WebsiteSnapshot } from '@dental/shared';

interface FooterSectionProps {
  clinic: ClinicInfo;
  footer: WebsiteSnapshot['footer'];
  settings: {
    showPolicies: boolean;
    showSocial: boolean;
    copyrightText: string;
  };
  layoutVariant?: string;
}

const linkClass = 'transition hover:text-white';

export function FooterSection({ clinic, footer, settings }: FooterSectionProps) {
  const { contact } = clinic;
  return (
    <footer className="ink-panel pb-28 pt-16 text-sm text-white/70 md:pb-10">
      <div className="container-page">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-6">
            <p className="font-[family-name:var(--font-heading)] text-3xl font-semibold text-white">
              {clinic.name}
            </p>
            {clinic.tagline && <p className="max-w-md text-base">{clinic.tagline}</p>}
            {footer.aboutText && <p className="max-w-md leading-relaxed">{footer.aboutText}</p>}
          </div>

          <div className="space-y-3 md:col-span-3">
            <p className="font-semibold text-white">Contact</p>
            {contact.phone && (
              <p>
                <a href={`tel:${contact.phone.replace(/\s/g, '')}`} className={linkClass}>
                  {contact.phone}
                </a>
              </p>
            )}
            {contact.email && (
              <p>
                <a href={`mailto:${contact.email}`} className={linkClass}>
                  {contact.email}
                </a>
              </p>
            )}
            <p>
              {contact.city}, {contact.state}
            </p>
          </div>

          {settings.showPolicies && footer.policyLinks.length > 0 && (
            <div className="space-y-3 md:col-span-3">
              <p className="font-semibold text-white">Policies</p>
              <ul className="space-y-2">
                {footer.policyLinks.map((policy) => (
                  <li key={`${policy.label}-${policy.href}`}>
                    <a href={policy.href} className={linkClass}>
                      {policy.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6">
          <p>
            {settings.copyrightText ||
              `© ${new Date().getFullYear()} ${clinic.name}. All rights reserved.`}
          </p>
          <a href="/admin/login" className={linkClass}>
            Admin CMS
          </a>
        </div>
      </div>
    </footer>
  );
}
