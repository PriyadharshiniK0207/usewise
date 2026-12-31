export type AccentThemeId =
  | 'emerald'
  | 'violet'
  | 'ocean'
  | 'sunset'
  | 'rose'
  | 'indigo'
  | 'amber'
  | 'crimson'
  | 'lime'
  | 'cyan'
  | 'slate'
  | 'magenta'
  | 'custom';

export interface AccentThemePreset {
  id: Exclude<AccentThemeId, 'custom'>;
  name: string;
  swatch: string;
  swatchSecondary: string;
}

export const ACCENT_THEMES: AccentThemePreset[] = [
  { id: 'emerald', name: 'Teal', swatch: '#0D9488', swatchSecondary: '#10B981' },
  { id: 'ocean', name: 'Ocean', swatch: '#2563EB', swatchSecondary: '#06B6D4' },
  { id: 'violet', name: 'Violet', swatch: '#7C3AED', swatchSecondary: '#A855F7' },
  { id: 'rose', name: 'Rose', swatch: '#DB2777', swatchSecondary: '#F472B6' },
  { id: 'sunset', name: 'Sunset', swatch: '#EA580C', swatchSecondary: '#F43F5E' },
  { id: 'indigo', name: 'Indigo', swatch: '#4F46E5', swatchSecondary: '#6366F1' },
  { id: 'amber', name: 'Gold', swatch: '#D97706', swatchSecondary: '#F59E0B' },
  { id: 'crimson', name: 'Crimson', swatch: '#DC2626', swatchSecondary: '#FB7185' },
  { id: 'lime', name: 'Forest', swatch: '#16A34A', swatchSecondary: '#4ADE80' },
  { id: 'cyan', name: 'Aqua', swatch: '#0891B2', swatchSecondary: '#22D3EE' },
  { id: 'magenta', name: 'Berry', swatch: '#A21CAF', swatchSecondary: '#E879F9' },
  { id: 'slate', name: 'Graphite', swatch: '#334155', swatchSecondary: '#64748B' }
];

export const CUSTOM_COLOR_SWATCHES = [
  '#0F766E', '#059669', '#16A34A', '#65A30D',
  '#CA8A04', '#EA580C', '#DC2626', '#E11D48',
  '#DB2777', '#C026D3', '#9333EA', '#7C3AED',
  '#4F46E5', '#2563EB', '#0284C7', '#0891B2',
  '#475569', '#1E293B', '#B45309', '#BE123C'
];

function clamp(n: number, min = 0, max = 255): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const valid = /^[0-9a-fA-F]{6}$/.test(clean) ? clean : '0D9488';
  return {
    r: parseInt(valid.slice(0, 2), 16),
    g: parseInt(valid.slice(2, 4), 16),
    b: parseInt(valid.slice(4, 6), 16)
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((v) => clamp(v).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function mixHex(hex: string, targetHex: string, ratio: number): string {
  const a = hexToRgb(hex);
  const b = hexToRgb(targetHex);
  return rgbToHex(
    a.r + (b.r - a.r) * ratio,
    a.g + (b.g - a.g) * ratio,
    a.b + (b.b - a.b) * ratio
  );
}

export function hslToHex(h: number, s: number, l: number): string {
  const hue = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;

  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

export interface ColorPalette {
  background: string;
  surface: string;
  surfaceAlt: string;
  surfaceGlass: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryDark: string;
  primaryLight: string;
  primarySoft: string;
  primaryText: string;
  heroGradient: readonly [string, string, string];
  accentGradient: readonly [string, string];
  safe: string;
  safeSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  tabBar: string;
  shadow: string;
}

export function buildPalette(
  isDark: boolean,
  accentId: AccentThemeId,
  customHex = '#0D9488'
): ColorPalette {
  const preset =
    accentId !== 'custom' ? ACCENT_THEMES.find((p) => p.id === accentId) : undefined;
  const base = preset?.swatch ?? (/^#[0-9a-fA-F]{6}$/.test(customHex) ? customHex : '#0D9488');
  const secondary = preset?.swatchSecondary ?? mixHex(base, '#FFFFFF', 0.22);

  if (isDark) {
    const brightPrimary = mixHex(base, '#FFFFFF', 0.36);
    const darkHeroStart = mixHex(base, '#000000', 0.62);
    const darkHeroMid = mixHex(base, '#000000', 0.34);
    const softDark = mixHex(base, '#071014', 0.72);
    return {
      background: '#071014',
      surface: '#101D23',
      surfaceAlt: '#172931',
      surfaceGlass: 'rgba(16, 29, 35, 0.90)',
      border: '#213842',
      text: '#F2FAF9',
      textSecondary: '#C5D8DD',
      textMuted: '#83A1A9',
      primary: brightPrimary,
      primaryDark: base,
      primaryLight: mixHex(base, '#FFFFFF', 0.55),
      primarySoft: softDark,
      primaryText: '#0A0F14',
      heroGradient: [darkHeroStart, darkHeroMid, base],
      accentGradient: [base, secondary],
      safe: '#34D399',
      safeSoft: '#0D3B2E',
      warning: '#FBBF24',
      warningSoft: '#442C0A',
      danger: '#F87171',
      dangerSoft: '#471515',
      tabBar: '#0D191E',
      shadow: '#000000'
    };
  }

  return {
    background: '#F3F6F8',
    surface: '#FFFFFF',
    surfaceAlt: '#E9EEF1',
    surfaceGlass: 'rgba(255, 255, 255, 0.92)',
    border: '#DCE5E9',
    text: '#0C1B21',
    textSecondary: '#334B54',
    textMuted: '#617982',
    primary: base,
    primaryDark: mixHex(base, '#000000', 0.22),
    primaryLight: mixHex(base, '#FFFFFF', 0.28),
    primarySoft: mixHex(base, '#FFFFFF', 0.88),
    primaryText: '#FFFFFF',
    heroGradient: [mixHex(base, '#000000', 0.44), mixHex(base, '#000000', 0.16), secondary],
    accentGradient: [base, secondary],
    safe: '#059669',
    safeSoft: '#D1FAE5',
    warning: '#D97706',
    warningSoft: '#FEF3C7',
    danger: '#DC2626',
    dangerSoft: '#FEE2E2',
    tabBar: '#FFFFFF',
    shadow: mixHex(base, '#000000', 0.35)
  };
}
