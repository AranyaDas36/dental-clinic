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

export function FooterSection({ clinic, footer, settings }: FooterSectionProps) {
  const { contact } = clinic;
  const links = [
    ...(settings.showPolicies ? footer.policyLinks : []),
    ...(settings.showSocial ? footer.socialLinks : []),
  ];

  return (
    <footer className="site-footer">
      <div className="wrap">
        <p className="display footer-name">{clinic.name}</p>
        <div className="footer-grid">
          <p className="max-w-xl text-lg">{footer.aboutText || clinic.tagline}</p>
          <div>
            {contact.phone && (
              <a
                href={`tel:${contact.phone.replace(/\s/g, '')}`}
                className="text-2xl font-bold text-white"
              >
                {contact.phone}
              </a>
            )}
            <p>
              {contact.city}, {contact.state}
            </p>
          </div>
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
        <div className="footer-end">
          <p className="py-1.5">
            {settings.copyrightText || `© ${new Date().getFullYear()} ${clinic.name}`}
          </p>
          <ul className="flex flex-wrap gap-x-7">
            {links.map((link) => (
              <li key={`${link.label}-${link.href}`}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
            <li>
              <a href="/admin/login">Staff sign in</a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
