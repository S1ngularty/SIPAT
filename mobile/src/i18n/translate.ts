import { translations } from "./translations";
import type { Language, TranslationParams } from "./types";

/** Every key defined in the central dictionary. */
export type TranslationKey = keyof typeof translations;

/**
 * Resolve a translation for the given language.
 *
 * Unknown keys fall back to the key itself so a missing entry is visible during
 * development without crashing the app.
 */
export const translate = (
  language: Language,
  key: TranslationKey,
  params: TranslationParams = {},
): string => {
  const entry = translations[key];

  if (!entry) return key;

  const value = entry[language] ?? entry.tl;

  if (typeof value === "function") return value(params);

  return value.replace(/\{\{(\w+)\}\}/g, (_match, name: string) =>
    String(params[name] ?? ""),
  );
};

/** Human label for the language itself, always in the active language. */
export const getLanguageLabel = (
  language: Language,
  value: Language,
): string => translate(language, value === "tl" ? "common.tagalog" : "common.english");

/** Tagalog or English label for a preferred-crop value (`tomato`, `pepper`, …). */
export const getCropLabel = (language: Language, value: string): string => {
  const key = `crop.${value.trim().toLowerCase()}` as TranslationKey;
  return translations[key] ? translate(language, key) : value;
};
