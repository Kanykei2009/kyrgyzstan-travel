"use client";
import { useTranslations } from "next-intl";
import { Mail, Mountain } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { LanguageSelector } from "./language-selector";
import { regions } from "@/data/regions";
import { destinations } from "@/data/destinations";
import { useLocale } from "next-intl";
import { ltx } from "@/lib/i18n/content";
import { useToast } from "@/store/toast";

const Social = ({ d, label }: { d: string; label: string }) => (
  <span role="img" aria-label={label} title={`${label} (placeholder)`} className="grid size-10 place-items-center rounded-full bg-white/10 text-white/80">
    <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden><path d={d} /></svg>
  </span>
);
const icons = {
  Instagram: "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4ZM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM12 2c-2.7 0-3 0-4.1.1C4.4 2.3 2.3 4.4 2.1 7.9 2 9 2 9.3 2 12s0 3 .1 4.1c.2 3.5 2.3 5.6 5.8 5.8 1.1.1 1.4.1 4.1.1s3 0 4.1-.1c3.5-.2 5.6-2.3 5.8-5.8.1-1.1.1-1.4.1-4.1s0-3-.1-4.1c-.2-3.5-2.3-5.6-5.8-5.8C15 2 14.7 2 12 2Z",
  Facebook: "M14 8V6.5c0-.7.2-1.2 1.3-1.2H17V2.2C16.7 2.1 15.6 2 14.4 2 11.9 2 10 3.6 10 6.4V8H7.5v3.4H10V22h4V11.4h2.8L17.3 8H14Z",
  YouTube: "M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.8 15.1V8.9l5.7 3.1-5.7 3.1Z",
  Telegram: "M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6.5 13.2l-4.7-1.5c-1-.3-1-1 .2-1.5L20.5 3c.9-.3 1.6.2 1.4 1.3Z",
};

export function Footer() {
  const t = useTranslations("footer");
  const locale = useLocale();
  const push = useToast((s) => s.push);
  const year = new Date().getFullYear();
  const cols = [
    { title: t("explore"), links: regions.map((r) => ({ href: `/regions/${r.slug}`, label: ltx(r.name, locale) })) },
    { title: t("popular"), links: ["issyk-kul-lake", "son-kul", "ala-archa", "sulaiman-too", "arslanbob"].map((slug) => ({ href: `/destinations/${slug}`, label: ltx(destinations.find((d) => d.slug === slug)!.name, locale) })) },
    { title: t("about"), links: [{ href: "/about", label: t("about") }, { href: "/hotels", label: t("stays") }, { href: "/restaurants", label: t("restaurants") }, { href: "/ai-assistant", label: t("ai") }, { href: "/register?role=entrepreneur", label: t("business") }, { href: "/contact", label: t("contact") }, { href: "/privacy", label: t("privacy") }, { href: "/terms", label: t("terms") }] },
  ];
  return (
    <footer className="relative mt-24 overflow-hidden bg-navy text-white">
      <svg viewBox="0 0 1440 120" className="absolute -top-px start-0 w-full text-mist" preserveAspectRatio="none" aria-hidden>
        <path d="M0 0h1440v40c-120 30-240 60-360 40S840 20 720 50 480 110 360 90 120 30 0 60Z" fill="currentColor" />
      </svg>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 pb-10 pt-32 sm:px-6 md:grid-cols-2 lg:grid-cols-5 lg:px-8">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2 text-xl font-extrabold"><span className="grid size-9 place-items-center rounded-xl bg-turquoise"><Mountain className="size-5" /></span>Kyrgyzstan Travel</div>
          <p className="mt-3 max-w-sm text-white/70">Discover Kyrgyzstan. Explore More. Travel Better.</p>
          <form className="mt-6 flex max-w-sm gap-2" onSubmit={(e) => { e.preventDefault(); push(t("subscribeDemo"), "info"); }}>
            <label className="sr-only" htmlFor="footer-email">{t("newsletter")}</label>
            <div className="relative flex-1">
              <Mail className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-white/50" />
              <input id="footer-email" type="email" placeholder="email@example.com" className="h-11 w-full rounded-full bg-white/10 ps-9 pe-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-turquoise" />
            </div>
            <button className="h-11 rounded-full bg-turquoise px-5 text-sm font-semibold hover:bg-turquoise-dark cursor-pointer">{t("subscribe")}</button>
          </form>
          <p className="mt-6 text-xs uppercase tracking-wide text-white/50">{t("social")}</p>
          <div className="mt-2 flex gap-2">{Object.entries(icons).map(([k, d]) => <Social key={k} d={d} label={k} />)}</div>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h3 className="font-bold text-sand">{c.title}</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {c.links.map((l) => <li key={l.href}><Link href={l.href} className="text-white/70 hover:text-white">{l.label}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-white/60 sm:flex-row sm:px-6 lg:px-8">
          <span>{t("rights", { year })} · {t("osm")}</span>
          <LanguageSelector variant="dark" />
        </div>
      </div>
    </footer>
  );
}
