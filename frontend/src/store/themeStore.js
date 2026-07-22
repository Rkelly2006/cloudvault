import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Drives the `dark` class on <html>; reads system preference on first load.
export const useThemeStore = create(
  persist(
    (set, get) => ({
      theme: 'system', // light | dark | system
      effective: 'light',
      setTheme: (theme) => {
        set({ theme });
        applyTheme(theme, set);
      },
      init: () => applyTheme(get().theme, set),
    }),
    { name: 'cloudvault-theme' }
  )
);

function applyTheme(theme, set) {
  const sysDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const effective = theme === 'system' ? (sysDark ? 'dark' : 'light') : theme;
  document.documentElement.classList.toggle('dark', effective === 'dark');
  set({ effective });
}
