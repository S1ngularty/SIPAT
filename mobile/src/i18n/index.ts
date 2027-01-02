import { useCallback } from "react";
import { useLanguage } from "../modules/language/LanguageProvider";
import { translate, type TranslationKey } from "./translate";
import type { TranslationParams } from "./types";

export {
  translate,
  getCropLabel,
  getLanguageLabel,
  getWeatherConditionLabel,
} from "./translate";
export type { TranslationKey } from "./translate";
export type {
  Language,
  TranslationParams,
  BilingualEntry,
  TranslationDictionary,
} from "./types";
export { LANGUAGES, isLanguage } from "./types";
export { translations } from "./translations";

/**
 * Translation helper bound to the active language.
 *
 * ```ts
 * const { t } = useTranslation();
 * <Text>{t("home.recentDiagnoses")}</Text>
 * ```
 */
export const useTranslation = () => {
  const { language, setLanguage, toggleLanguage } = useLanguage();

  const t = useCallback(
    (key: TranslationKey, params?: TranslationParams) =>
      translate(language, key, params),
    [language],
  );

  return { t, language, setLanguage, toggleLanguage };
};
