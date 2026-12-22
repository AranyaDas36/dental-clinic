import { describe, expect, it } from 'vitest';
import { resolveTheme, SIGNATURE_THEME } from './theme';

const retired = {
  ...SIGNATURE_THEME,
  colors: {
    primary: '#1E3A8A',
    secondary: '#0F172A',
    accent: '#38BDF8',
    background: '#F8FAFC',
    surface: '#FFFFFF',
    text: '#0F172A',
    mutedText: '#64748B',
  },
};

describe('resolveTheme', () => {
  it('shows the signature look for the untouched retired preset', () => {
    expect(resolveTheme(retired)).toBe(SIGNATURE_THEME);
  });

  it('leaves any customised palette alone', () => {
    const custom = { ...retired, colors: { ...retired.colors, accent: '#FF0000' } };
    expect(resolveTheme(custom)).toBe(custom);
  });
});
