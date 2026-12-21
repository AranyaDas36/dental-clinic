import type { ClinicInfo } from '@dental/shared';
import { Icon } from '@/components/Icon';

/** Thumb-reach call and booking shortcuts on phones. */
export function MobileActionBar({ clinic, canBook }: { clinic: ClinicInfo; canBook: boolean }) {
  const phone = clinic.contact.phone.replace(/\s/g, '');
  if (!phone && !canBook) return null;

  return (
    <nav
      aria-label="Quick actions"
      className="mobile-action-bar fixed inset-x-3 bottom-3 z-30 flex gap-2 rounded-full border border-black/5 bg-[var(--color-surface)]/90 p-1.5 text-sm font-bold shadow-2xl backdrop-blur-xl md:hidden"
    >
      {phone && (
        <a
          href={`tel:${phone}`}
          className="flex flex-1 items-center justify-center gap-2 rounded-full py-3 text-[var(--color-primary)]"
        >
          <Icon name="phone" /> Call clinic
        </a>
      )}
      {canBook && (
        <a
          href="#appointment"
          className="btn-brand flex flex-1 items-center justify-center gap-2 rounded-full py-3"
        >
          <Icon name="calendar" /> Book visit
        </a>
      )}
    </nav>
  );
}
