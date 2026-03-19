import { createContext, useContext, useState, useEffect } from 'react';
import { translations } from '../i18n/translations';

const LangContext = createContext();

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const l = params.get('lang');
    return ['ru', 'am', 'en'].includes(l) ? l : 'ru';
  });

  useEffect(() => {
    const url = new URL(window.location);
    url.searchParams.set('lang', lang);
    window.history.replaceState({}, '', url);
  }, [lang]);

  const t = (key) => translations[lang]?.[key] ?? translations.ru[key] ?? key;

  const setLanguage = (l) => {
    if (['ru', 'am', 'en'].includes(l)) setLang(l);
  };

  return (
    <LangContext.Provider value={{ lang, setLanguage, t }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang must be used within LangProvider');
  return ctx;
}
