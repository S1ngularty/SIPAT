import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { translate, type TranslationKey } from "../../i18n/translate";
import type { Language, TranslationParams } from "../../i18n/types";

const LANGUAGE_STORAGE_KEY = "sipat.language";

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  /** Translate a key into the active language. */
  t: (key: TranslationKey, params?: TranslationParams) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const isLanguage = (value: string | null): value is Language =>
  value === "tl" || value === "en";

/**
 * App-wide language choice for the whole UI.
 *
 * Tagalog is the default, matching the app's audience of Filipino farmers. The
 * choice is persisted in local storage (AsyncStorage) so a user who switches to
 * English keeps that setting after closing the app. Every storage access is
 * best-effort so the in-memory value still works on web or if storage fails.
 */
export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language, setLanguageState] = useState<Language>("tl");

  useEffect(() => {
    let isActive = true;

    AsyncStorage.getItem(LANGUAGE_STORAGE_KEY)
      .then((stored) => {
        if (isActive && isLanguage(stored)) {
          setLanguageState(stored);
        }
      })
      .catch(() => undefined);

    return () => {
      isActive = false;
    };
  }, []);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, next).catch(() => undefined);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((current) => {
      const next: Language = current === "tl" ? "en" : "tl";
      AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, next).catch(() => undefined);
      return next;
    });
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: TranslationParams) =>
      translate(language, key, params),
    [language],
  );

  const value = useMemo(
    () => ({ language, setLanguage, toggleLanguage, t }),
    [language, setLanguage, toggleLanguage, t],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextValue => {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used inside a LanguageProvider");
  }

  return context;
};
