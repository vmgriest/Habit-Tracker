import { useColorScheme } from 'react-native';

const light = {
  background: '#F5F5F7',
  card: '#FFFFFF',
  text: '#17171C',
  muted: '#62626E',
  border: '#DCDCE3',
  accent: '#4F46E5',
  /** Accent for text and icons. */
  link: '#4F46E5',
  danger: '#C62828',
};

export type Theme = typeof light;

const dark: Theme = {
  background: '#111115',
  card: '#1D1D24',
  text: '#F4F4F7',
  muted: '#A2A2B0',
  border: '#35353F',
  accent: '#6366F1',
  link: '#A5B4FC',
  danger: '#FF7B72',
};

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

// Not named `value`: Reanimated's build plugin treats `.value` in a style as an animated value.
export const HABIT_COLORS = [
  { name: 'Indigo', hex: '#6366F1' },
  { name: 'Green', hex: '#15924B' },
  { name: 'Orange', hex: '#D9580D' },
  { name: 'Pink', hex: '#DB2777' },
  { name: 'Blue', hex: '#0B7FBD' },
  { name: 'Purple', hex: '#9333EA' },
];

export const HABIT_EMOJIS = [
  '💧', '🏃', '📚', '🧘', '💪', '🥗',
  '😴', '✍️', '🎸', '💊', '🧹', '🌱',
  '🚶', '🚴', '🏊', '🏋️', '⚽', '🏀',
  '🍎', '🥦', '🍳', '☕', '🚭', '🦷',
  '🚿', '🧴', '🧠', '🙏', '❤️', '😊',
  '💻', '🎓', '📝', '📖', '🗣️', '⏰',
  '🎨', '🎹', '📷', '🎮', '📵', '🎧',
  '💰', '🛒', '🧺', '🛏️', '🐶', '📞',
];
