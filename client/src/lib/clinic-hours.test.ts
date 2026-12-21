import { describe, expect, it } from 'vitest';
import { getClinicStatus, getClinicTodayIso } from './clinic-hours';

const hours = [
  { day: 'monday' as const, closed: false, open: '10:00', close: '19:00' },
  { day: 'sunday' as const, closed: true, open: null, close: null },
];
// 2026-12-21 is a Monday; India is UTC+5:30.
const at = (utc: string) => new Date(`2026-12-${utc}Z`);

describe('clinic hours', () => {
  it('reports before opening, open, after closing, and closed days in clinic time', () => {
    expect(getClinicStatus(hours, at('21T04:00:00')).text).toMatch(/^Opens today at 10:00/);
    expect(getClinicStatus(hours, at('21T04:30:00')).isOpen).toBe(true);
    expect(getClinicStatus(hours, at('21T13:30:00')).text).toBe('Closed now');
    expect(getClinicStatus(hours, at('20T06:00:00')).text).toBe('Closed today');
  });

  it('uses the clinic calendar date rather than UTC', () => {
    expect(getClinicTodayIso(at('20T20:00:00'))).toBe('2026-12-21');
  });
});
