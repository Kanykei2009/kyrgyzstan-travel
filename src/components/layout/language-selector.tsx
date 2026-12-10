"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, Globe } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { localeNames, locales, type Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import coverage from "@/i18n/coverage.json";
import reviewStatus from "@/i18n/review-status.json";

const pct = (l: Locale) => (coverage as Record<string, number>)[l] ?? 0;
/** True while a locale's texts are machine-drafted and not yet proofread by a native speaker (src/i18n/review-status.json). */
const isMachine = (l: Locale) => (reviewStatus as Record<string, string>)[l] !== "reviewed";
const anyPartial = locales.some((l) => pct(l) < 100);
const anyMachine = locales.some(isMachine);

/** Switches language while keeping the current page and query string. The choice is stored in the KT_LOCALE cookie. */
export function LanguageSelector({ variant = "light", align = "end" }: { variant?: "light" | "dark"; align?: "start" | "end" }) {
  const t = useTranslations("nav");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, []);

  const change = (l: Locale) => {
    setOpen(false);
    const qs = window.location.search.slice(1);
    start(() => router.replace(`${pathname}${qs ? `?${qs}` : ""}${window.location.hash}`, { locale: l, scroll: false }));
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("language")}
        className={cn("inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold transition-colors cursor-pointer",
          variant === "dark" ? "text-white hover:bg-white/10" : "text-navy hover:bg-navy/5", pending && "opacity-60")}
      >
        <Globe className="size-4" />
        <span className="uppercase">{locale}</span>
      </button>
      {open && (
        <ul role="listbox" aria-label={t("language")}
          className={cn("absolute z-[1100] mt-2 grid max-h-[70vh] w-64 grid-cols-1 overflow-auto rounded-2xl bg-white p-2 text-navy shadow-lift ring-1 ring-navy/10 sm:w-80 sm:grid-cols-2", align === "end" ? "end-0" : "start-0", variant === "dark" && "bottom-full mb-2")}>
          {anyPartial && <li className="col-span-full px-3 pb-1 pt-0.5 text-[11px] text-navy/50">{t("partialTranslation")} (%)</li>}
          {anyMachine && <li className="col-span-full px-3 pb-1 pt-0.5 text-[11px] text-navy/50">AI — {t("machineTranslation")}</li>}
          {locales.map((l) => (
            <li key={l}>
              <button type="button" role="option" aria-selected={l === locale} lang={l} onClick={() => change(l)}
                className={cn("flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-start text-sm hover:bg-mist cursor-pointer", l === locale && "bg-turquoise/10 font-bold text-turquoise-dark")}>
                <span>{localeNames[l]}</span>
                <span className="flex items-center gap-1 text-xs uppercase text-navy/40">
                  {pct(l) < 100 && <span title={t("partialTranslation")} className="rounded bg-sand/60 px-1 text-[10px] normal-case text-navy/60">{pct(l)}%</span>}
                  {isMachine(l) && <span title={t("machineTranslation")} className="rounded bg-navy/5 px-1 text-[10px] text-navy/50">AI</span>}
                  {l}{l === locale && <Check className="size-3.5 text-turquoise" />}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
