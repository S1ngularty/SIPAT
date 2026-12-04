/** The two languages supported by SIPAT. Tagalog is the default. */
export type Language = "tl" | "en";

export const LANGUAGES: readonly Language[] = ["tl", "en"];

export const isLanguage = (value: unknown): value is Language =>
  value === "tl" || value === "en";

/** Values substituted into `{{name}}` placeholders. */
export type TranslationParams = Record<string, string | number>;

export type TranslationEntry = string | ((params: TranslationParams) => string);

/** One key translated into every supported language. */
export type BilingualEntry = Record<Language, TranslationEntry>;

export type TranslationDictionary = Record<string, BilingualEntry>;
