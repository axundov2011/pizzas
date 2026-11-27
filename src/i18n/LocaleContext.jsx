import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { translations } from "./translations";

const LocaleContext = createContext(null);
const storageKey = "react-pizza-language";

const getInitialLocale = () => {
  const saved = window.localStorage.getItem(storageKey);
  return translations[saved] ? saved : "az";
};

export const LocaleProvider = ({ children }) => {
  const [locale, setLocale] = useState(getInitialLocale);
  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t: translations[locale],
    }),
    [locale]
  );

  useEffect(() => {
    window.localStorage.setItem(storageKey, locale);
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
};

export const useLocale = () => {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error("useLocale must be used within LocaleProvider");
  }
  return context;
};

