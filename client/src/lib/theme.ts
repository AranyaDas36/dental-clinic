import type { ThemeTokens } from '@dental/shared';

/** The house look: warm ivory rooms with deep forest green. */
export const SIGNATURE_THEME: ThemeTokens = {
  colors: {
    primary: '#2C5C50',
    secondary: '#173A34',
    accent: '#B8A17F',
    background: '#FAF9F5',
    surface: '#FFFFFF',
    text: '#262A27',
    mutedText: '#5A625C',
  },
  fonts: { heading: 'Newsreader', body: 'Figtree' },
  buttonStyle: 'solid',
  cornerRadiusPx: 32,
  cardRadiusPx: 20,
  cardShadow: 'none',
  contentWidth: 'default',
  sectionSpacing: 'comfortable',
};

/** Colours of the navy preset the site used before the redesign. */
const RETIRED_PRESET: ThemeTokens['colors'] = {
  primary: '#1E3A8A',
  secondary: '#0F172A',
  accent: '#38BDF8',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  text: '#0F172A',
  mutedText: '#64748B',
};

/**
 * Saved themes still holding the untouched retired preset are shown as the signature look.
 * Changing any colour in the theme editor opts out, so clinic choices are always respected.
 */
export function resolveTheme(theme: ThemeTokens): ThemeTokens {
  const isRetired = (Object.keys(RETIRED_PRESET) as Array<keyof ThemeTokens['colors']>).every(
    (key) => theme.colors[key].toLowerCase() === RETIRED_PRESET[key].toLowerCase(),
  );
  return isRetired ? SIGNATURE_THEME : theme;
}

export function getShadowCss(level: ThemeTokens['cardShadow']): string {
  switch (level) {
    case 'none':
      return 'none';
    case 'sm':
      return '0 8px 24px rgb(44 44 44 / 6%)';
    case 'md':
      return '0 16px 36px rgb(44 44 44 / 12%)';
  }
}

export function getContentWidthCss(width: ThemeTokens['contentWidth']): string {
  switch (width) {
    case 'narrow':
      return '64rem';
    case 'default':
      return '74rem';
    case 'wide':
      return '86rem';
  }
}

export function getSectionSpaceCss(space: ThemeTokens['sectionSpacing']): string {
  switch (space) {
    case 'compact':
      return '3.5rem';
    case 'comfortable':
      return '5.5rem';
    case 'spacious':
      return '7.5rem';
  }
}

export function themeToCssVariables(theme: ThemeTokens): Record<string, string> {
  return {
    '--color-primary': theme.colors.primary,
    '--color-secondary': theme.colors.secondary,
    '--color-accent': theme.colors.accent,
    '--color-background': theme.colors.background,
    '--color-surface': theme.colors.surface,
    '--color-text': theme.colors.text,
    '--color-muted-text': theme.colors.mutedText,
    '--font-heading': `'${theme.fonts.heading}', Georgia, serif`,
    '--font-body': `'${theme.fonts.body}', system-ui, sans-serif`,
    '--radius-button': `${theme.cornerRadiusPx}px`,
    '--radius-card': `${theme.cardRadiusPx}px`,
    '--shadow-card': getShadowCss(theme.cardShadow),
    '--content-width': getContentWidthCss(theme.contentWidth),
    '--section-space': getSectionSpaceCss(theme.sectionSpacing),
  };
}

export function applyThemeTokens(
  theme: ThemeTokens,
  target: HTMLElement = document.documentElement,
): void {
  const vars = themeToCssVariables(resolveTheme(theme));
  for (const [key, value] of Object.entries(vars)) {
    target.style.setProperty(key, value);
  }
}
