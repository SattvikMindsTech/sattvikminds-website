export type SattvikThemeId = 'cobalt-sunflower';

export interface SattvikThemeDefinition {
  id: SattvikThemeId;
  code: 'A';
  label: string;
  shortLabel: string;
  typographyPair: string;
  moodSummary: string;
  swatches: [string, string, string];
  chartPalette: {
    primary: string;
    accent: string;
    spark: string;
    grid: string;
    track: string;
    trackSecondary: string;
    baselineBar: string;
    ink: string;
    inkMuted: string;
    card: string;
  };
  studio3D: {
    backdropHex: number;
    floorHex: number;
    accentHex: number;
    rimHex: number;
  };
}

export const SATTVIK_THEMES: Record<SattvikThemeId, SattvikThemeDefinition> = {
  'cobalt-sunflower': {
    id: 'cobalt-sunflower',
    code: 'A',
    label: 'Cobalt & Sunflower',
    shortLabel: 'Cobalt',
    typographyPair: 'Playfair Display · InterDisplay',
    moodSummary: '60% Lilac White (#F1EEFF) · 30% Cobalt (#2438C9) · 10% Sunflower (#FFC93C)',
    swatches: ['#F1EEFF', '#2438C9', '#FFC93C'],
    chartPalette: {
      primary: '#2438C9',
      accent: '#2438C9',
      spark: '#FFC93C',
      grid: '#DCD7F5',
      track: '#F1EEFF',
      trackSecondary: '#FFF3C4',
      baselineBar: '#6C739C',
      ink: '#11184A',
      inkMuted: '#4A5178',
      card: '#FFFFFF',
    },
    studio3D: {
      backdropHex: 0xf1eeff,
      floorHex: 0xe6e0ff,
      accentHex: 0x2438c9,
      rimHex: 0xffc93c,
    },
  },
};

export const THEME_ORDER: SattvikThemeId[] = ['cobalt-sunflower'];

const DEFAULT_THEME: SattvikThemeId = 'cobalt-sunflower';

export function getInitialTheme(): SattvikThemeId {
  return DEFAULT_THEME;
}

export function applyTheme(): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = DEFAULT_THEME;
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem('sattvikminds-theme-v2');
      window.localStorage.removeItem('sattvikminds-theme');
    } catch {
      // Ignore storage errors
    }
  }
}

export function getCurrentTheme(): SattvikThemeId {
  return DEFAULT_THEME;
}

export function useSattvikTheme(): SattvikThemeId {
  return DEFAULT_THEME;
}
