import { defineRouting } from "next-intl/routing";

export const locales = ["ky", "ru", "en", "zh", "ko", "ja", "ar", "fr", "it", "de", "es", "tr", "hi", "pt", "nl"] as const;
export type Locale = (typeof locales)[number];

export const rtlLocales: readonly Locale[] = ["ar"];

export const localeNames: Record<Locale, string> = {
  ky: "Кыргызча", ru: "Русский", en: "English", zh: "简体中文", ko: "한국어", ja: "日本語", ar: "العربية",
  fr: "Français", it: "Italiano", de: "Deutsch", es: "Español", tr: "Türkçe", hi: "हिन्दी", pt: "Português", nl: "Nederlands",
};

export const routing = defineRouting({
  locales,
  defaultLocale: "en",
  localePrefix: "always",
  localeCookie: { name: "KT_LOCALE", maxAge: 60 * 60 * 24 * 365 },
});
