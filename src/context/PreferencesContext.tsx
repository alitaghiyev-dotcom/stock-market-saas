'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Language, ThemeMode, TRANSLATIONS } from '../lib/i18n';

interface PreferencesContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  t: (typeof TRANSLATIONS)['en'] | (typeof TRANSLATIONS)['tr'];
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

const LANG_KEY = 'pulsetrade_lang';
const THEME_KEY = 'pulsetrade_theme';

export const PreferencesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>('en');
  const [theme, setThemeState] = useState<ThemeMode>('dark');
  const [hydrated, setHydrated] = useState(false);

  // Hydrate saved preferences asynchronously on mount
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const savedLang = localStorage.getItem(LANG_KEY);
        const savedTheme = localStorage.getItem(THEME_KEY);
        if (savedLang === 'en' || savedLang === 'tr') {
          setLangState(savedLang);
        }
        if (savedTheme === 'dark' || savedTheme === 'light') {
          setThemeState(savedTheme);
        }
      } catch {
        // Ignore storage errors
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Sync DOM theme class and lang attribute
  useEffect(() => {
    if (!hydrated) return;
    try {
      document.documentElement.classList.toggle('dark', theme === 'dark');
      document.documentElement.style.colorScheme = theme;
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore DOM/storage errors
    }
  }, [theme, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      document.documentElement.lang = lang;
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore DOM/storage errors
    }
  }, [lang, hydrated]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return (
    <PreferencesContext.Provider
      value={{
        lang,
        setLang,
        theme,
        setTheme,
        toggleTheme,
        t: TRANSLATIONS[lang],
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
};

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within a PreferencesProvider');
  }
  return ctx;
}
