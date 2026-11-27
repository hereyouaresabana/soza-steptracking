import { ThemeColors, ThemeId } from '../types';

export const THEMES: Record<ThemeId, ThemeColors> = {
  blush: {
    id: 'blush',
    name: 'warm blush',
    bg: '#fdf6f3',
    card: '#fbe6ec',
    cardSubtle: '#fdf0f4',
    primary: '#7a1f3d',
    secondary: '#b06b83',
    ringProgress: '#97294f',
    ringTrack: '#f6dbe3',
    buttonBg: '#97294f',
    buttonText: '#fdf6f3',
  },
  peach: {
    id: 'peach',
    name: 'petal peach',
    bg: '#fff7f2',
    card: '#fdeee5',
    cardSubtle: '#fff2eb',
    primary: '#78302b',
    secondary: '#b06b65',
    ringProgress: '#a83d36',
    ringTrack: '#f9ded6',
    buttonBg: '#a83d36',
    buttonText: '#fff7f2',
  },
  lavender: {
    id: 'lavender',
    name: 'lilac rose',
    bg: '#faf6fc',
    card: '#f3e8f7',
    cardSubtle: '#f7edf9',
    primary: '#572566',
    secondary: '#9465a3',
    ringProgress: '#7d3394',
    ringTrack: '#eedbf4',
    buttonBg: '#7d3394',
    buttonText: '#faf6fc',
  },
  sakura: {
    id: 'sakura',
    name: 'cherry sakura',
    bg: '#fff5f7',
    card: '#fde3ea',
    cardSubtle: '#fef0f4',
    primary: '#7d1d3b',
    secondary: '#b3647f',
    ringProgress: '#a12c52',
    ringTrack: '#f9d4df',
    buttonBg: '#a12c52',
    buttonText: '#fff5f7',
  },
};

// Deep rose / maroon-based dark themes (no plain black/gray - on-brand velvety luxury)
export const DARK_THEMES: Record<ThemeId, ThemeColors> = {
  blush: {
    id: 'blush',
    name: 'velvet maroon',
    bg: '#1d0813',          // deep rich maroon background
    card: '#301020',        // muted wine/rose card background
    cardSubtle: '#42172b',  // slightly lighter muted wine
    primary: '#fae8ef',     // soft luminous petal white for high contrast
    secondary: '#d48ca5',   // soft dusty rose text accents
    ringProgress: '#ec678e', // luminous rose progress stroke
    ringTrack: '#3d1527',   // deep velvet maroon track
    buttonBg: '#97294f',    // signature rich rose button
    buttonText: '#fae8ef',  // crisp contrast
  },
  peach: {
    id: 'peach',
    name: 'midnight peach',
    bg: '#1f0a10',
    card: '#33121d',
    cardSubtle: '#451a28',
    primary: '#fae8ef',
    secondary: '#db93a4',
    ringProgress: '#f0718f',
    ringTrack: '#401726',
    buttonBg: '#a83d52',
    buttonText: '#fae8ef',
  },
  lavender: {
    id: 'lavender',
    name: 'nocturne lilac',
    bg: '#180816',
    card: '#2c102b',
    cardSubtle: '#3e173d',
    primary: '#fae8f8',
    secondary: '#cc8ecc',
    ringProgress: '#d86fd8',
    ringTrack: '#3b163a',
    buttonBg: '#8a338a',
    buttonText: '#fae8f8',
  },
  sakura: {
    id: 'sakura',
    name: 'shadow sakura',
    bg: '#1e0814',
    card: '#321023',
    cardSubtle: '#451731',
    primary: '#fce6f1',
    secondary: '#d98baa',
    ringProgress: '#f0629c',
    ringTrack: '#40162e',
    buttonBg: '#a12c5b',
    buttonText: '#fce6f1',
  },
};

export function getActiveTheme(themeId: ThemeId = 'blush', isDark: boolean = false): ThemeColors {
  if (isDark) {
    return DARK_THEMES[themeId] || DARK_THEMES.blush;
  }
  return THEMES[themeId] || THEMES.blush;
}
