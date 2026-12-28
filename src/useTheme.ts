import { useLayoutEffect } from 'react';
import type { AppData } from './domain/appData';

const PALETTES = {
  violet: ['#6C5CE7', '#9C90FF'],
  blue: ['#2F6FE4', '#7FB2FF'],
  green: ['#15A05A', '#4ADE80'],
  coral: ['#EA5B33', '#FF9270'],
  pink: ['#DB3E8F', '#FF8FC4'],
  teal: ['#0C8F82', '#5EEAD4'],
} as const;

export function useTheme({ theme, fontSize, palette: paletteName }: AppData['settings']) {
  const isDark = theme
    ? theme === 'dark'
    : window.matchMedia('(prefers-color-scheme: dark)').matches;

  useLayoutEffect(() => {
    const zoom = { sm: 0.92, md: 1, lg: 1.12, xl: 1.24 }[fontSize ?? 'md'];
    document.documentElement.style.setProperty('--fs-mult', String(zoom));
  }, [fontSize]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    const palette = PALETTES[paletteName ?? 'violet'] ?? PALETTES.violet;
    root.style.setProperty('--accent', palette[isDark ? 1 : 0]);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', isDark ? '#14161F' : '#F7F7F3');
    root.style.setProperty('--accent-text', isDark ? '#14161F' : '#FFFFFF');
  }, [isDark, paletteName]);

  return isDark;
}
