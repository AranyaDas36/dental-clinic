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

export function HeaderSection({
  clinic,
  media,
  navigation,
  settings,
  layoutVariant = 'simple',
}: HeaderSectionProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoLoadFailed, setLogoLoadFailed] = useState(false);
  const logo = clinic.logoMediaId ? media[clinic.logoMediaId] : undefined;

  const visibleNav = navigation.filter((item) => item.visible);
  const activeHref = useActiveSection(visibleNav.map((item) => item.href).join(' '));
  const isCentered = layoutVariant === 'centered';

  return (
    <header className="site-header sticky top-0 z-40 border-b border-black/5 backdrop-blur-xl">
      <div aria-hidden="true" className="scroll-progress" />
      <div className="container-page flex items-center justify-between gap-6 py-3.5">
        <a href="#" className="group flex min-w-0 items-center gap-3">
          {settings.showLogo &&
            (logo?.url && !logoLoadFailed ? (
              <img
                src={optimizedImageUrl(logo.url, 120)}
                alt={logo.altText || clinic.name}
                onError={() => setLogoLoadFailed(true)}
                className="h-11 w-11 shrink-0 rounded-2xl object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="brand-mark flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white transition duration-300 group-hover:-rotate-6 group-hover:scale-105"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
                  <path d="M12 4.5c-2.6-2-6.8-.5-7.3 3-.6 4.2 2.4 6.5 3 11 .2 1.5 2.2 1.8 2.7.2l.8-2.5c.3-.9 1.3-.9 1.6 0l.8 2.5c.5 1.6 2.5 1.3 2.7-.2.6-4.5 3.6-6.8 3-11-.5-3.5-4.7-5-7.3-3Z" />
                </svg>
              </span>
            ))}
          <span className="min-w-0">
            <span className="block font-[family-name:var(--font-heading)] text-lg font-semibold leading-tight text-[var(--color-secondary)] sm:text-xl">
              {clinic.name}
            </span>
            <span className="block truncate text-xs text-[var(--color-muted-text)]">
              {clinic.dentist.name}
            </span>
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className={`hidden items-center gap-1 text-sm font-semibold md:flex ${
            isCentered ? 'mx-auto' : 'ml-auto'
          }`}
        >
          {visibleNav.map((item) => (
            <a
              key={item.id}
              href={item.href}
              aria-current={activeHref === item.href ? 'location' : undefined}
              className="nav-pill rounded-full px-4 py-2 transition"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <a
          href="/admin/login"
          className="hidden text-xs text-[var(--color-muted-text)] hover:text-[var(--color-primary)] md:block"
          title="Clinic Staff Admin Login"
        >
          Staff
        </a>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-expanded={mobileMenuOpen}
          aria-label="Toggle navigation menu"
          className="shrink-0 rounded-2xl border border-black/10 p-2.5 text-[var(--color-text)] hover:bg-black/5 md:hidden"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth={2}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d={mobileMenuOpen ? 'M6 18 18 6M6 6l12 12' : 'M4 7h16M4 12h16M4 17h10'} />
          </svg>
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-black/5 bg-[var(--color-surface)] px-4 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col text-base font-semibold">
            {visibleNav.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl px-3 py-3 hover:bg-[var(--color-background)]"
              >
                {item.label}
              </a>
            ))}
            <a
              href="/admin/login"
              className="px-3 pt-3 text-xs font-normal text-[var(--color-muted-text)]"
            >
              Clinic Staff Sign In
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
