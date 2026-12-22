import type { ClinicInfo } from '@dental/shared';
import { Icon } from '@/components/Icon';

/** Thumb-reach call and booking shortcuts on phones. */
export function MobileActionBar({ clinic, canBook }: { clinic: ClinicInfo; canBook: boolean }) {
  const phone = clinic.contact.phone.replace(/\s/g, '');
  if (!phone && !canBook) return null;

  return (
    <nav aria-label="Quick actions" className="quick-bar">
      {phone && (
        <a href={`tel:${phone}`}>
          <Icon name="phone" /> Call clinic
        </a>
      )}
      {canBook && (
        <a href="#appointment">
          <Icon name="calendar" /> Book visit
        </a>
      )}
    </nav>
  );
}
