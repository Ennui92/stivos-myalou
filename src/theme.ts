// Warm cream base (ermis.dev family) with Greek track-and-field accents.
// Everything oversized and high contrast: the user is 75+ with reading glasses.

export const colors = {
  cream: '#faf8f4',
  card: '#ffffff',
  border: '#e6e3dc',
  ink: '#231f1a',
  inkSoft: '#5f584d',
  blue: '#1d4e89',
  blueDark: '#16406f',
  blueSoft: '#e3ebf5',
  amber: '#d97706',
  amberSoft: '#f7ead6',
  track: '#c1553a',
  trackSoft: '#f3ded7',
  laurel: '#4a7c59',
  laurelSoft: '#e4efe7',
  good: '#2e7d32',
  goodSoft: '#e2f0e3',
  bad: '#c0392b',
  badSoft: '#f7e3e0',
  yellow: '#e8b90c',
  gold: '#c9a227',
  silver: '#8d979f',
  bronze: '#b0713f',
  white: '#ffffff',
} as const;

// Base sizes before user text scaling. Body text never below 19.
export const type = {
  display: 38,
  h1: 30,
  h2: 25,
  h3: 22,
  body: 20,
  small: 17,
} as const;

export const space = {
  xs: 6,
  s: 10,
  m: 16,
  l: 24,
  xl: 34,
} as const;

export const radius = {
  card: 18,
  button: 16,
  chip: 999,
} as const;

export const shadow = {
  card: {
    shadowColor: '#1c1917',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
} as const;

// Minimum touch target for elderly users (well above the 48dp guideline).
export const TOUCH = 64;

export const stroopColors: Record<string, string> = {
  ΚΟΚΚΙΝΟ: '#c0392b',
  ΜΠΛΕ: '#1d4e89',
  ΠΡΑΣΙΝΟ: '#2e7d32',
  ΚΙΤΡΙΝΟ: '#e8b90c',
};
