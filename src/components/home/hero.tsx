"use client";
import { useRef } from "react";
import { useTranslations } from "next-intl";
import { motion, useScroll, useTransform } from "framer-motion";
import { Compass, Sparkles, ChevronDown } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { PlaceImage } from "@/components/common/place-image";
import { destinations } from "@/data/destinations";
import { businesses } from "@/data/businesses";

export function Hero() {
  const t = useTranslations("hero");
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const stats = [
    { n: 7, l: t("statRegions") }, { n: destinations.length, l: t("statPlaces") }, { n: businesses.length, l: t("statStays") }, { n: 15, l: t("statLanguages") },
  ];
  return (
    <section ref={ref} className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-navy text-white">
      <motion.div style={{ y }} className="absolute inset-0 -z-10">
        <PlaceImage photo={{ wiki: [{ lang: "en", title: "Song Kol" }, { lang: "en", title: "Issyk-Kul" }], alt: "Son-Kul lake, Naryn Region" }} accent="#18B7B0" className="h-full w-full" width={1920} priority showCredit />
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/40 to-navy/30" />
      <motion.div style={{ opacity: fade }} className="mx-auto w-full max-w-7xl px-4 pb-16 pt-32 sm:px-6 sm:pb-24 lg:px-8">
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-sand backdrop-blur">
          {t("tagline")}
        </motion.p>
        <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.7 }}
          className="mt-5 max-w-4xl text-5xl font-extrabold leading-[1.02] tracking-tight text-balance sm:text-6xl lg:text-7xl">
          {t("title")}
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.7 }} className="mt-5 max-w-2xl text-lg text-white/85 sm:text-xl">
          {t("subtitle")}
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-8 flex flex-wrap gap-3">
          <Link href="/destinations" className="inline-flex h-14 items-center gap-2 rounded-full bg-turquoise px-7 text-base font-bold shadow-lift transition-transform hover:-translate-y-0.5 hover:bg-turquoise-dark"><Compass className="size-5" />{t("explore")}</Link>
          <Link href="/ai-assistant" className="inline-flex h-14 items-center gap-2 rounded-full border border-white/40 bg-white/10 px-7 text-base font-bold backdrop-blur-md hover:bg-white/20"><Sparkles className="size-5" />{t("ai")}</Link>
        </motion.div>
        <dl className="mt-12 grid max-w-2xl grid-cols-2 gap-4 border-t border-white/15 pt-6 sm:grid-cols-4">
          {stats.map((s) => <div key={s.l}><dt className="text-xs text-white/60">{s.l}</dt><dd className="text-3xl font-extrabold">{s.n}</dd></div>)}
        </dl>
      </motion.div>
      <a href="#map" aria-label="Scroll" className="absolute bottom-6 end-6 hidden size-12 animate-bounce place-items-center rounded-full border border-white/30 text-white/80 sm:grid"><ChevronDown /></a>
    </section>
  );
}
