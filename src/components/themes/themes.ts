/**
 * Theme catalogue — mirrors the CSS custom properties in styles/tokens.css.
 * The preview colours here power the Theme Settings swatches.
 */

export interface ThemeDefinition {
  id: string;
  name: string;
  description: string;
  preview: {
    background: string;
    surface: string;
    accent: string;
    text: string;
    staff: string;
  };
}

export const THEMES: ThemeDefinition[] = [
  {
    id: 'gold',
    name: 'Gold on Black',
    description: 'Deep black, elegant gold — the premium ClefSteps signature.',
    preview: {
      background: '#0b0a08',
      surface: '#171410',
      accent: '#d4af37',
      text: '#f4eddc',
      staff: 'rgba(233,214,160,0.62)',
    },
  },
  {
    id: 'light',
    name: 'Classic Light',
    description: 'Warm paper tones with bronze accents — bright and easy on the eye.',
    preview: {
      background: '#faf6ee',
      surface: '#fffdf8',
      accent: '#9a6b1d',
      text: '#241d12',
      staff: 'rgba(41,31,15,0.72)',
    },
  },
  {
    id: 'midnight',
    name: 'Midnight Blue',
    description: 'Deep navy with a cool blue glow. Calm, focused practice.',
    preview: {
      background: '#08111f',
      surface: '#102038',
      accent: '#79b0ff',
      text: '#e8eefb',
      staff: 'rgba(158,194,244,0.55)',
    },
  },
  {
    id: 'emerald',
    name: 'Emerald',
    description: 'Rich green darkness with fresh mint accents.',
    preview: {
      background: '#06120c',
      surface: '#0e241a',
      accent: '#57c98b',
      text: '#e7f4ec',
      staff: 'rgba(150,214,178,0.52)',
    },
  },
  {
    id: 'lavender',
    name: 'Lavender',
    description: 'Soft violet evenings with lilac highlights.',
    preview: {
      background: '#100c1e',
      surface: '#1d1636',
      accent: '#b39dff',
      text: '#efeafc',
      staff: 'rgba(196,180,250,0.55)',
    },
  },
];

export function getTheme(id: string): ThemeDefinition {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0];
}
