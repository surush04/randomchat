import { createContext, useContext, useState, ReactNode } from 'react';
import { Language, t, TranslationKey, ERROR_KEY_MAP } from './translations';

const STORAGE_KEY = 'language';

function getInitialLanguage(): Language {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'ru' || stored === 'en' || stored === 'tg') return stored;
  if (stored === 'uk') return 'ru';
  const browser = navigator.language.slice(0, 2);
  if (browser === 'en') return 'en';
  if (browser === 'tg') return 'tg';
  return 'ru';
}

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey, params?: Record<string, string>) => string;
  tError: (code: string, fallback: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage);

  function setLanguage(lang: Language) {
    localStorage.setItem(STORAGE_KEY, lang);
    setLanguageState(lang);
  }

  function translate(key: TranslationKey, params?: Record<string, string>) {
    return t(language, key, params);
  }

  function tError(code: string, fallback: TranslationKey) {
    const key = ERROR_KEY_MAP[code];
    return key ? t(language, key) : t(language, fallback);
  }

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage, t: translate, tError }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
