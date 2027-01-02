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

/** Maps the API's English weather condition labels to translation keys. */
const WEATHER_CONDITION_KEYS: Record<string, TranslationKey> = {
  "clear sky": "weather.condition.clearSky",
  "mainly clear": "weather.condition.mainlyClear",
  "partly cloudy": "weather.condition.partlyCloudy",
  overcast: "weather.condition.overcast",
  fog: "weather.condition.fog",
  "depositing rime fog": "weather.condition.rimeFog",
  "light drizzle": "weather.condition.lightDrizzle",
  "moderate drizzle": "weather.condition.moderateDrizzle",
  "dense drizzle": "weather.condition.denseDrizzle",
  "light freezing drizzle": "weather.condition.lightFreezingDrizzle",
  "dense freezing drizzle": "weather.condition.denseFreezingDrizzle",
  "slight rain": "weather.condition.slightRain",
  "moderate rain": "weather.condition.moderateRain",
  "heavy rain": "weather.condition.heavyRain",
  "light freezing rain": "weather.condition.lightFreezingRain",
  "heavy freezing rain": "weather.condition.heavyFreezingRain",
  "slight snow fall": "weather.condition.slightSnowFall",
  "moderate snow fall": "weather.condition.moderateSnowFall",
  "heavy snow fall": "weather.condition.heavySnowFall",
  "snow grains": "weather.condition.snowGrains",
  "slight rain showers": "weather.condition.slightRainShowers",
  "moderate rain showers": "weather.condition.moderateRainShowers",
  "violent rain showers": "weather.condition.violentRainShowers",
  "slight snow showers": "weather.condition.slightSnowShowers",
  "heavy snow showers": "weather.condition.heavySnowShowers",
  thunderstorm: "weather.condition.thunderstorm",
  "thunderstorm with slight hail": "weather.condition.thunderstormSlightHail",
  "thunderstorm with heavy hail": "weather.condition.thunderstormHeavyHail",
  unknown: "weather.condition.unknown",
};

/**
 * Tagalog or English label for a weather condition returned by the API
 * (e.g. `Slight rain showers`). Unknown values are shown unchanged.
 */
export const getWeatherConditionLabel = (
  language: Language,
  condition: string,
): string => {
  const key = WEATHER_CONDITION_KEYS[condition.trim().toLowerCase()];
  return key ? translate(language, key) : condition;
};
