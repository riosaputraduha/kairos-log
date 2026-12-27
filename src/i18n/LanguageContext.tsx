import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { LOCALE_OPTIONS, type Locale } from './types';
import { translations, type Translations } from './translations';

interface LanguageContextValue {
  locale: Locale;
  intlLocale: string;
  t: Translations;
  setLocale: (locale: Locale) => void;
}

const STORAGE_KEY = 'kairos_locale';
const LanguageContext = createContext<LanguageContextValue | null>(null);

function detectInitialLocale(): Locale {
  const saved = localStorage.getItem(STORAGE_KEY) as Locale | null;
  if (saved && saved in translations) return saved;
  const browserLang = navigator.language.slice(0, 2) as Locale;
  return browserLang in translations ? browserLang : 'en';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(detectInitialLocale);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    localStorage.setItem(STORAGE_KEY, next);
  };

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const intlLocale = LOCALE_OPTIONS.find((opt) => opt.code === locale)?.intl ?? 'en-US';

  return (
    <LanguageContext.Provider value={{ locale, intlLocale, t: translations[locale], setLocale }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}