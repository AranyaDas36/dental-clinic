import { useEffect, useState } from 'react';
import type { ClinicInfo, NavigationItem } from '@dental/shared';
import type { PublicMediaItem } from '@/api/public';
import { optimizedImageUrl } from '@/lib/media';

interface HeaderSectionProps {
  clinic: ClinicInfo;
  media: Record<string, PublicMediaItem>;
  navigation: NavigationItem[];
  settings: {
    showLogo: boolean;
  };
  layoutVariant?: string;
}

/** Tracks which in-page section is currently in the middle of the screen. */
function useActiveSection(hrefs: string): string | null {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const href = `#${entry.target.id}`;
          if (entry.isIntersecting) setActive(href);
          else setActive((current) => (current === href ? null : current));
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    for (const href of hrefs.split(' ')) {
      const section = href.startsWith('#') ? document.getElementById(href.slice(1)) : null;
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [hrefs]);

  return active;
}

/** Matches the bar to whatever is behind it: the dark film and chapters, or the ivory clinic. */
function useHeaderTone(): 'dark' | 'light' {
  const [tone, setTone] = useState<'dark' | 'light'>('light');

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        setTone(visible.size > 0 ? 'dark' : 'light');
      },
      { rootMargin: '-40px 0px -92% 0px' },
    );
    document
      .querySelectorAll("[data-tone='dark'][data-beat], .on-night, .site-footer")
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return tone;
}

export function HeaderSection({
  clinic,
  media,
  navigation,
  settings,
  layoutVariant = 'simple',
}: HeaderSectionProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoLoadFailed, setLogoLoadFailed] = useState(false);
  const logo = clinic.logoMediaId ? media[clinic.logoMediaId] : undefined;

  const tone = useHeaderTone();

  const visibleNav = navigation.filter((item) => item.visible);
  const activeHref = useActiveSection(visibleNav.map((item) => item.href).join(' '));

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);

  return (
    <header className="site-header" data-tone={tone}>
      <div className="site-bar">
        <a href="#" className="brand">
          {settings.showLogo &&
            (logo?.url && !logoLoadFailed ? (
              <img
                src={optimizedImageUrl(logo.url, 120)}
                alt={logo.altText || clinic.name}
                onError={() => setLogoLoadFailed(true)}
              />
            ) : (
              <BrandMark />
            ))}
          <span className="brand-name">{clinic.name}</span>
        </a>

        <nav
          aria-label="Primary navigation"
          className={`site-nav ${layoutVariant === 'centered' ? 'mx-auto' : ''}`}
        >
          {visibleNav.map((item) => (
            <a
              key={item.id}
              href={item.href}
              aria-current={activeHref === item.href ? 'location' : undefined}
              className={item.href === '#appointment' ? 'nav-book' : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
          className="menu-button"
        >
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth={2.4}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d={menuOpen ? 'M6 18 18 6M6 6l12 12' : 'M4 9h16M4 15h16'} />
          </svg>
        </button>
      </div>

      {menuOpen && (
        <nav aria-label="Mobile navigation" className="menu-panel">
          {visibleNav.map((item) => (
            <a key={item.id} href={item.href} onClick={() => setMenuOpen(false)}>
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}

function BrandMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48">
      <rect width="48" height="48" rx="14" fill="var(--color-primary)" />
      <path
        fill="#fff"
        d="M24 11c-4-3.200-11-3.600-14 2-2.600 5 0 10 1.500 14.500S12.500 38 16.500 38.500 20 30 24 30s3.500 9 7.500 8.500 3.500-6.500 5-11 4.100-9.500 1.500-14.500c-3-5.600-10-5.200-14-2Z"
      />
    </svg>
  );
}
