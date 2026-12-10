import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "./routing";
import { deepMerge } from "@/lib/i18n/merge";
import en from "../../messages/en.json";

// Every locale is merged on top of English, so a missing key falls back to English
// instead of showing a raw key. `npm run i18n:check` reports coverage per locale.
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const own = locale === "en" ? {} : (await import(`../../messages/${locale}.json`)).default;
  return { locale, messages: deepMerge(en, own), timeZone: "Asia/Bishkek" };
});
