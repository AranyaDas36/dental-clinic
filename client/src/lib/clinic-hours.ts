import type { ClinicInfo } from '@dental/shared';

const CLINIC_TIME_ZONE = 'Asia/Kolkata';

export function formatClinicTime(value: string): string {
  const [hour, minute] = value.split(':').map(Number);
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return value;
  return new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(2020, 0, 1, hour, minute)));
}

function toMinutes(value: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return hour * 60 + minute;
}

/** Today's date in the clinic's time zone, as YYYY-MM-DD. */
export function getClinicTodayIso(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: CLINIC_TIME_ZONE }).format(now);
}

export function getClinicStatus(openingHours: ClinicInfo['openingHours'], now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: CLINIC_TIME_ZONE,
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? '';
  const dayKey = part('weekday').toLowerCase();
  const today = openingHours.find((item) => item.day.toLowerCase() === dayKey);

  if (today?.closed) return { dayKey, isOpen: false, text: 'Closed today' };
  const open = today?.open ? toMinutes(today.open) : null;
  const close = today?.close ? toMinutes(today.close) : null;
  if (!today?.open || !today.close || open === null || close === null) {
    return { dayKey, isOpen: false, text: 'Hours not available today' };
  }

  const current = Number(part('hour')) * 60 + Number(part('minute'));
  if (current < open) {
    return { dayKey, isOpen: false, text: `Opens today at ${formatClinicTime(today.open)}` };
  }
  if (current < close) {
    return {
      dayKey,
      isOpen: true,
      text: `Open now · Closes at ${formatClinicTime(today.close)}`,
    };
  }
  return { dayKey, isOpen: false, text: 'Closed now' };
}
