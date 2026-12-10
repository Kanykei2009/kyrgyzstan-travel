"use client";
import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Snowflake, Sun, Leaf, Flower2, Send, Wallet, CalendarDays, Users } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import type { Season } from "@/types";
import { Container, SectionHeading, Chip, Select, Input, Label } from "@/components/ui/primitives";
import { RegionCard } from "@/components/cards/region-card";
import { DestinationCard } from "@/components/cards/destination-card";
import { BusinessCard } from "@/components/cards/business-card";
import { PlaceImage } from "@/components/common/place-image";
import { KgMap } from "@/components/maps/map";
import { DemoBadge } from "@/components/common/badges";
import { regions } from "@/data/regions";
import { destinations } from "@/data/destinations";
import { businesses, stayTypes, foodTypes } from "@/data/businesses";
import { seasonGuides } from "@/data/seasons";
import { stories, experiences } from "@/data/content";
import { buildMapItems } from "@/lib/maps/items";
import { ltx } from "@/lib/i18n/content";
import { formatKGS } from "@/lib/utils";

const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-80px" }, transition: { duration: 0.6 } };

export function MapSection() {
  const t = useTranslations("home");
  const tr = useTranslations("map");
  const locale = useLocale();
  const items = useMemo(() => buildMapItems(locale).filter((i) => i.kind === "destination"), [locale]);
  return (
    <section id="map" className="py-20">
      <Container>
        <SectionHeading title={t("mapTitle")} text={t("mapText")} action={<Link href="/map" className="inline-flex h-11 items-center gap-2 rounded-full bg-navy px-5 text-sm font-bold text-white hover:bg-navy-soft">{t("openMap")}<ArrowRight className="size-4 rtl:rotate-180" /></Link>} />
        <motion.div {...reveal} className="grid gap-4 lg:grid-cols-[1fr_280px]">
          <div className="h-[420px] overflow-hidden rounded-[1.75rem] shadow-soft ring-1 ring-navy/10 sm:h-[520px]"><KgMap items={items} /></div>
          <div className="flex flex-col gap-2">
            <p className="text-sm font-bold text-navy/60">{tr("regions")}</p>
            {regions.map((r) => (
              <Link key={r.slug} href={`/regions/${r.slug}`} className="group flex items-center justify-between rounded-2xl bg-white px-4 py-3 shadow-soft ring-1 ring-navy/5 hover:ring-turquoise">
                <span className="flex items-center gap-3 font-semibold"><span className="size-3 rounded-full" style={{ background: r.accent }} />{ltx(r.name, locale)}</span>
                <ArrowRight className="size-4 text-navy/30 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
              </Link>
            ))}
            <p className="mt-1 text-xs text-navy/50">{tr("boundaryNote")}</p>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}

export function RegionsSection() {
  const t = useTranslations("home");
  return (
    <section className="bg-white py-20">
      <Container>
        <SectionHeading title={t("regionsTitle")} text={t("regionsText")} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {regions.map((r, i) => (
            <motion.div key={r.slug} {...reveal} transition={{ delay: i * 0.05, duration: 0.5 }} className={i === 0 ? "sm:col-span-2 lg:row-span-2" : i === 1 || i === 6 ? "lg:col-span-2" : ""}>
              <RegionCard r={r} index={i} tall={i === 0} />
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function PopularSection() {
  const t = useTranslations("home");
  const tc = useTranslations("common");
  const top = [...destinations].sort((a, b) => b.rating - a.rating).slice(0, 8);
  return (
    <section className="py-20">
      <Container>
        <SectionHeading title={t("popularTitle")} text={t("popularText")} action={<Link href="/destinations" className="font-bold text-turquoise-dark hover:underline">{tc("seeAll")} →</Link>} />
        <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 no-scrollbar sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {top.map((d) => <div key={d.slug} className="w-[78vw] shrink-0 snap-start sm:w-auto"><DestinationCard d={d} /></div>)}
        </div>
      </Container>
    </section>
  );
}

const seasonIcon: Record<Season, typeof Sun> = { spring: Flower2, summer: Sun, autumn: Leaf, winter: Snowflake };

export function SeasonalSection() {
  const t = useTranslations();
  const locale = useLocale();
  const [season, setSeason] = useState<Season>(() => { const m = new Date().getMonth(); return m <= 1 || m === 11 ? "winter" : m <= 4 ? "spring" : m <= 7 ? "summer" : "autumn"; });
  const g = seasonGuides.find((s) => s.season === season)!;
  const places = g.destinations.map((s) => destinations.find((d) => d.slug === s)!).filter(Boolean).slice(0, 4);
  return (
    <section className="relative overflow-hidden bg-navy py-20 text-white">
      <Container>
        <SectionHeading light title={t("home.seasonalTitle")} text={t("home.seasonalText")} action={<Link href="/seasonal" className="font-bold text-sky hover:underline">{t("common.seeAll")} →</Link>} />
        <div className="mb-8 flex flex-wrap gap-2" role="tablist">
          {(["spring", "summer", "autumn", "winter"] as Season[]).map((s) => {
            const Icon = seasonIcon[s];
            return (
              <button key={s} role="tab" aria-selected={season === s} onClick={() => setSeason(s)}
                className={`inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-bold transition-colors cursor-pointer ${season === s ? "bg-white text-navy" : "bg-white/10 text-white hover:bg-white/20"}`}>
                <Icon className="size-4" />{t(`seasons.${s}`)}
              </button>
            );
          })}
        </div>
        <motion.div key={season} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="relative min-h-[320px] overflow-hidden rounded-[1.75rem]">
            <PlaceImage photo={g.photo} className="absolute inset-0" width={1200} showCredit />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/90 to-transparent" />
            <div className="absolute bottom-0 p-6">
              <p className="text-sm text-sand">{ltx(g.months, locale)}</p>
              <ul className="mt-2 flex flex-wrap gap-2">{g.themes.map((th) => <li key={th.en} className="rounded-full bg-white/15 px-3 py-1 text-sm backdrop-blur">{ltx(th, locale)}</li>)}</ul>
              <p className="mt-3 text-sm text-white/80">{t("seasonal.budget")}: {ltx(g.budget, locale)}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {places.map((d) => (
              <Link key={d.slug} href={`/destinations/${d.slug}`} className="group relative min-h-40 overflow-hidden rounded-2xl">
                <PlaceImage photo={d.photo} className="absolute inset-0 transition-transform duration-500 group-hover:scale-105" width={480} />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/85 to-transparent" />
                <span className="absolute bottom-3 start-3 end-3 font-bold leading-tight">{ltx(d.name, locale)}</span>
              </Link>
            ))}
          </div>
        </motion.div>
        <p className="mt-4 text-xs text-white/50">{t("seasonal.liveNotice")}</p>
      </Container>
    </section>
  );
}

export function FindTripSection() {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const [form, setForm] = useState({ budget: "15000", days: "2", travelers: "2", season: "", region: "" });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const p = new URLSearchParams({ budget: form.budget, days: form.days, travelers: form.travelers, ...(form.season && { season: form.season }), ...(form.region && { region: form.region }), auto: "1" });
    router.push(`/ai-assistant?${p.toString()}`);
  };
  return (
    <section className="py-20">
      <Container>
        <div className="grid items-center gap-10 overflow-hidden rounded-[2rem] bg-gradient-to-br from-turquoise to-sky p-6 text-white shadow-lift sm:p-10 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t("home.findTitle")}</h2>
            <p className="mt-3 text-lg text-white/90">{t("home.findText")}</p>
          </div>
          <form onSubmit={submit} className="grid gap-3 rounded-3xl bg-white p-5 text-navy sm:grid-cols-2">
            <div><Label htmlFor="ft-budget"><Wallet className="me-1 inline size-4" />{t("ai.budget")}</Label><Input id="ft-budget" type="number" min={1000} step={500} value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} /></div>
            <div><Label htmlFor="ft-days"><CalendarDays className="me-1 inline size-4" />{t("ai.duration")}</Label><Input id="ft-days" type="number" min={1} max={14} value={form.days} onChange={(e) => setForm({ ...form, days: e.target.value })} /></div>
            <div><Label htmlFor="ft-trav"><Users className="me-1 inline size-4" />{t("ai.travelersLabel")}</Label><Input id="ft-trav" type="number" min={1} max={20} value={form.travelers} onChange={(e) => setForm({ ...form, travelers: e.target.value })} /></div>
            <div><Label htmlFor="ft-season">{t("ai.season")}</Label>
              <Select id="ft-season" value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value })}>
                <option value="">—</option>{(["spring", "summer", "autumn", "winter"] as const).map((s) => <option key={s} value={s}>{t(`seasons.${s}`)}</option>)}
              </Select></div>
            <div className="sm:col-span-2"><Label htmlFor="ft-region">{t("ai.destination")}</Label>
              <Select id="ft-region" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })}>
                <option value="">{t("ai.anyRegion")}</option>{regions.map((r) => <option key={r.slug} value={r.slug}>{ltx(r.name, locale)}</option>)}
              </Select></div>
            <button className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-navy font-bold text-white hover:bg-navy-soft sm:col-span-2 cursor-pointer"><Sparkles className="size-4" />{t("home.findCta")}</button>
          </form>
        </div>
      </Container>
    </section>
  );
}

export function CompareSection() {
  const t = useTranslations("home");
  const locale = useLocale();
  const rows = regions.map((r) => {
    const stays = businesses.filter((b) => b.region === r.slug && stayTypes.includes(b.type));
    const avg = stays.length ? Math.round(stays.reduce((a, b) => a + b.priceFrom, 0) / stays.length) : 0;
    return { r, avg, n: stays.length };
  }).sort((a, b) => a.avg - b.avg);
  const max = Math.max(...rows.map((x) => x.avg));
  return (
    <section className="bg-white py-20">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <SectionHeading title={t("compareTitle")} text={t("compareText")} />
          <DemoBadge />
          <div className="mt-6"><Link href="/compare" className="inline-flex h-11 items-center gap-2 rounded-full bg-navy px-5 text-sm font-bold text-white hover:bg-navy-soft">{t("compareCta")}<ArrowRight className="size-4 rtl:rotate-180" /></Link></div>
        </div>
        <ul className="space-y-3">
          {rows.map(({ r, avg, n }) => (
            <li key={r.slug}>
              <div className="mb-1 flex justify-between text-sm"><span className="font-semibold">{ltx(r.name, locale)}</span><span className="tabular-nums whitespace-nowrap text-navy/70">{avg ? formatKGS(avg, locale) : "—"} <span className="text-xs text-navy/40">({n})</span></span></div>
              <div className="h-3 overflow-hidden rounded-full bg-mist"><motion.div initial={{ width: 0 }} whileInView={{ width: `${max ? (avg / max) * 100 : 0}%` }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="h-full rounded-full" style={{ background: r.accent }} /></div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export function HiddenSection() {
  const t = useTranslations("home");
  const tc = useTranslations("common");
  const list = destinations.filter((d) => d.hidden).slice(0, 4);
  return (
    <section className="py-20">
      <Container>
        <SectionHeading title={t("hiddenTitle")} text={t("hiddenText")} action={<Link href="/hidden" className="font-bold text-turquoise-dark hover:underline">{tc("seeAll")} →</Link>} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{list.map((d) => <DestinationCard key={d.slug} d={d} />)}</div>
      </Container>
    </section>
  );
}

export function StaysSection() {
  const t = useTranslations();
  const [tab, setTab] = useState<"stay" | "food">("stay");
  const list = businesses.filter((b) => (tab === "stay" ? stayTypes : foodTypes).includes(b.type)).sort((a, b) => b.popularity - a.popularity).slice(0, 3);
  return (
    <section className="bg-sand/40 py-20">
      <Container>
        <SectionHeading title={t("home.staysTitle")} text={t("home.staysText")} action={
          <div className="flex gap-2"><Chip active={tab === "stay"} onClick={() => setTab("stay")}>{t("nav.hotels")}</Chip><Chip active={tab === "food"} onClick={() => setTab("food")}>{t("nav.restaurants")}</Chip></div>
        } />
        <div className="grid gap-4 md:grid-cols-3">{list.map((b) => <BusinessCard key={b.id} b={b} />)}</div>
        <p className="mt-4 text-sm text-navy/60">{t("business.demoNotice")}</p>
      </Container>
    </section>
  );
}

export function AiSection() {
  const t = useTranslations();
  const examples = ["Куда поехать на выходные из Бишкека?", "У меня бюджет 10 000 сом. Подбери поездку на два дня.", "Plan a 3-day Issyk-Kul itinerary", "Где можно отдохнуть летом с семьёй?"];
  return (
    <section className="py-20">
      <Container>
        <div className="grid gap-8 overflow-hidden rounded-[2rem] bg-navy p-6 text-white sm:p-10 lg:grid-cols-2">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-turquoise/20 px-3 py-1 text-xs font-bold tracking-widest text-turquoise">{t("ai.title")}</p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{t("ai.subtitle")}</h2>
            <p className="mt-3 text-white/75">{t("home.aiText")}</p>
            <p className="mt-4 rounded-2xl bg-amber-100/10 p-3 text-xs text-amber-100">{t("ai.demoNotice")}</p>
            <Link href="/ai-assistant" className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-turquoise px-6 font-bold hover:bg-turquoise-dark"><Sparkles className="size-4" />{t("home.aiCta")}</Link>
          </div>
          <div className="space-y-3 rounded-3xl bg-white/5 p-4 ring-1 ring-white/10">
            {examples.map((q, i) => (
              <motion.div key={q} {...reveal} transition={{ delay: i * 0.1 }}>
                <Link href={`/ai-assistant?q=${encodeURIComponent(q)}`} className="flex items-center justify-between gap-3 rounded-2xl bg-white/10 px-4 py-3 text-sm hover:bg-white/20">
                  <span>{q}</span><Send className="size-4 shrink-0 text-turquoise rtl:rotate-180" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

export function StoriesSection() {
  const t = useTranslations("home");
  const locale = useLocale();
  return (
    <section className="bg-white py-20">
      <Container>
        <SectionHeading title={t("storiesTitle")} text={t("storiesText")} action={<Link href="/stories" className="font-bold text-turquoise-dark hover:underline">→</Link>} />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {stories.map((s) => (
            <Link key={s.id} href={`/destinations/${s.destination}`} className="group">
              <PlaceImage photo={s.photo} className="aspect-[4/5] rounded-[1.5rem] transition-transform duration-500 group-hover:-translate-y-1" width={480} />
              <p className="mt-3 text-xs text-navy/50">{s.author} · {t("minRead", { count: s.readMin })} · <span className="font-bold text-amber-700">Demo</span></p>
              <h3 className="mt-1 font-extrabold leading-snug group-hover:text-turquoise-dark">{ltx(s.title, locale)}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-navy/65">{ltx(s.excerpt, locale)}</p>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function ExperiencesSection() {
  const t = useTranslations("home");
  const locale = useLocale();
  return (
    <section className="py-20">
      <Container>
        <SectionHeading title={t("experiencesTitle")} text={t("experiencesText")} action={<Link href="/experiences" className="font-bold text-turquoise-dark hover:underline">→</Link>} />
        <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4 no-scrollbar sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-6">
          {experiences.map((e) => (
            <Link key={e.id} href="/experiences" className="group w-56 shrink-0 snap-start sm:w-auto">
              <div className="relative aspect-[3/4] overflow-hidden rounded-[1.5rem]">
                <PlaceImage photo={e.photo} className="absolute inset-0 transition-transform duration-500 group-hover:scale-105" width={400} />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-transparent" />
                <span className="absolute bottom-3 start-3 end-3 text-lg font-extrabold leading-tight text-white">{ltx(e.title, locale)}</span>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
