// Soft pastel regions — Queens / premium puzzle readability
export const theme = {
  ink: '#1A120B',
  inkDeep: '#0E0A07',
  cream: '#FFF8F0',
  creamMuted: 'rgba(255, 248, 240, 0.7)',
  creamDim: 'rgba(255, 248, 240, 0.45)',
  surface: 'rgba(39, 27, 16, 0.94)',
  surfaceSoft: 'rgba(49, 35, 24, 0.80)',
  surfaceAlt: 'rgba(24, 16, 10, 0.94)',
  surfaceMuted: 'rgba(255, 248, 240, 0.12)',
  borderSoft: 'rgba(255, 220, 170, 0.18)',
  textPrimary: '#FFF8F0',
  textSecondary: '#D9C9AE',
  textMuted: 'rgba(255, 248, 240, 0.6)',
  spacing: {
    xs: 4,
    s: 8,
    m: 12,
    l: 16,
    xl: 20,
    xxl: 24,
  },
  radius: {
    sm: 10,
    md: 16,
    lg: 22,
    xl: 28,
    xxl: 32,
  },
  fontSize: {
    hero: 28,
    title: 20,
    subtitle: 16,
    body: 14,
    label: 12,
    caption: 11,
  },
  fontWeight: {
    regular: '400',
    medium: '600',
    semibold: '700',
    bold: '900',
  },
  // Expanded type scale — display for hero moments, rest mirror fontSize above.
  type: {
    display: { fontSize: 34, fontWeight: '900', letterSpacing: 0.2 },
    hero: { fontSize: 28, fontWeight: '900', letterSpacing: 0.2 },
    title: { fontSize: 20, fontWeight: '800', letterSpacing: -0.2 },
    subtitle: { fontSize: 16, fontWeight: '700', letterSpacing: 0 },
    body: { fontSize: 14, fontWeight: '500', letterSpacing: 0 },
    label: { fontSize: 12, fontWeight: '800', letterSpacing: 0.6 },
    caption: { fontSize: 11, fontWeight: '700', letterSpacing: 0.4 },
  },
  // Standard motion durations (ms) — keep every screen's animation feel unified.
  motion: {
    fast: 120,
    base: 220,
    slow: 420,
    slower: 600,
    enter: 600,
    ambientPan: 42000,
  },
  shadow: {
    soft: {
      shadowColor: '#000',
      shadowOpacity: 0.14,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 5 },
      elevation: 5,
    },
    medium: {
      shadowColor: '#000',
      shadowOpacity: 0.22,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
      elevation: 8,
    },
    heavy: {
      shadowColor: '#000',
      shadowOpacity: 0.28,
      shadowRadius: 24,
      shadowOffset: { width: 0, height: 12 },
      elevation: 12,
    },
  },
  glass: 'rgba(28, 20, 14, 0.78)',
  glassSoft: 'rgba(40, 28, 18, 0.62)',
  glassHeavy: 'rgba(18, 12, 8, 0.92)',
  glassEdge: 'rgba(255, 220, 170, 0.22)',
  glassEdgeStrong: 'rgba(255, 220, 170, 0.4)',
  accent: '#2F9E6B',
  accentBright: '#4ADE80',
  accentDim: '#1F7A52',
  accentGlow: 'rgba(47, 158, 107, 0.4)',
  copper: '#E8A04A',
  copperSoft: 'rgba(232, 160, 74, 0.28)',
  danger: '#EF4444',
  success: '#2F9E6B',
  successSoft: 'rgba(47, 158, 107, 0.2)',
  heart: '#EF4444',
  hint: '#3B82F6',
  bg: '#0E0A07',
  bgAlt: '#1C140E',
  panel: 'rgba(28, 20, 14, 0.78)',
  panelLight: 'rgba(40, 28, 18, 0.62)',
  border: 'rgba(255, 220, 170, 0.22)',
  text: '#FFF8F0',
  textDim: 'rgba(255, 248, 240, 0.65)',

  // Wood / parchment kitchen-hub palette
  woodDark: '#2A1B10',
  woodMid: '#4A2F18',
  woodLight: '#6E4626',
  woodGrain: 'rgba(0,0,0,0.18)',
  parchment: '#F3E3C3',
  parchmentDim: 'rgba(243, 227, 195, 0.82)',
  gold: '#FDE68A',
  goldDeep: '#E8A04A',
  lockOverlay: 'rgba(16, 10, 6, 0.62)',
  pathDot: 'rgba(243, 227, 195, 0.4)',

  // Reusable button "species" — every screen should draw CTAs from this set
  // instead of inventing one-off gradients per screen.
  button: {
    primary: {
      colors: ['#FFE7A8', '#FDBA53', '#E8A04A'],
      border: 'rgba(255, 255, 255, 0.4)',
      textColor: '#2C1B0D',
    },
    secondary: {
      colors: ['#6E4626', '#4A2F18', '#2A1B10'],
      border: 'rgba(255, 220, 170, 0.28)',
      textColor: '#FFF8F0',
    },
    ghost: {
      colors: ['rgba(255,248,240,0.08)', 'rgba(255,248,240,0.03)'],
      border: 'rgba(255, 220, 170, 0.28)',
      textColor: '#F3E3C3',
    },
    danger: {
      colors: ['#F87171', '#EF4444', '#B91C1C'],
      border: 'rgba(255, 255, 255, 0.3)',
      textColor: '#FFF8F0',
    },
    success: {
      colors: ['#4ADE80', '#2F9E6B', '#1F7A52'],
      border: 'rgba(255, 255, 255, 0.3)',
      textColor: '#0E0A07',
    },
  },
};

// Lighten (positive percent) or darken (negative percent) a hex color.
// Used to build the light-top-left / dark-bottom-right bevel on each board
// cell so the grid reads as carved tiles instead of flat paint swatches.
export function shade(hex, percent) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const amt = Math.round(255 * percent);
  let r = (num >> 16) + amt;
  let g = ((num >> 8) & 0x00ff) + amt;
  let b = (num & 0x0000ff) + amt;
  r = Math.max(0, Math.min(255, r));
  g = Math.max(0, Math.min(255, g));
  b = Math.max(0, Math.min(255, b));
  return `#${(0x1000000 + r * 0x10000 + g * 0x100 + b).toString(16).slice(1)}`;
}

// Region seams read as an inlaid brass wire set into a carved groove —
// a warm shadow undertone plus a bright gold hairline, never flat black.
export const SEAM_GROOVE = 'rgba(36, 20, 9, 0.6)';
export const SEAM_GOLD = '#F3D28A';
export const SEAM_GOLD_SOFT = 'rgba(243, 210, 138, 0.55)';

// Deprecated flat-black seam tokens — kept only so any stray import doesn't
// crash; Board.js no longer uses these for rendering.
export const SEAM_DARK = SEAM_GROOVE;
export const SEAM_LIGHT = 'rgba(255, 232, 195, 0.16)';

// Jewel-toned, ingredient-inspired palette — saturated enough to read as
// polished inlay stone, still muted enough not to fight the wood/parchment
// world the way saturated neon would.
export const TERRITORY_COLORS = [
  '#7FA05C', // jade
  '#C6693D', // amber rust
  '#4F7FAE', // sapphire
  '#D9AE3A', // topaz
  '#9C5F97', // amethyst
  '#3F9C87', // emerald sea
  '#C85F52', // garnet rose
  '#8A9B3F', // olivine
  '#5A5FA0', // lapis
  '#D68430', // citrine
  '#3F9CB0', // aquamarine
  '#C77FA0', // rose quartz
];

// Strong dark seams so muted regions stay distinct on the board
export const TERRITORY_BORDERS = Array(12).fill('#14110E');
