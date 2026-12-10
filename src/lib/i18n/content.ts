import type { LocalizedText } from "@/types";

/** Returns editorial text for a locale, falling back to English and flagging the fallback. */
export function lt(text: LocalizedText | undefined, locale: string): { text: string; fallback: boolean } {
  if (!text) return { text: "", fallback: false };
  const own = (text as Record<string, string | undefined>)[locale];
  if (own) return { text: own, fallback: false };
  if (locale === "ky" && text.ru) return { text: text.ru, fallback: true };
  return { text: text.en, fallback: locale !== "en" };
}

export function ltx(text: LocalizedText | undefined, locale: string) {
  return lt(text, locale).text;
}
