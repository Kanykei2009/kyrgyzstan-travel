import { getTranslations, setRequestLocale } from "next-intl/server";
import { CloudOff, Shirt, TriangleAlert, Wallet, CalendarDays, Gauge } from "lucide-react";
import type { Season } from "@/types";
import { seasonGuides } from "@/data/seasons";
import { destinations } from "@/data/destinations";
import { ltx } from "@/lib/i18n/content";
import { PageHeader } from "@/components/common/page-header";
import { Container, Card } from "@/components/ui/primitives";
import { DestinationCard } from "@/components/cards/destination-card";
import { PlaceImage } from "@/components/common/place-image";
import { DemoBadge } from "@/components/common/badges";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const t = await getTranslations({ locale: (await params).locale, namespace: "seasonal" });
  return { title: t("title") };
}

const tint: Record<Season, string> = { spring: "#7BC67E", summer: "#18B7B0", autumn: "#D98A3A", winter: "#73C9E8" };

export default async function SeasonalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  return (
    <>
      <PageHeader title={t("seasonal.title")} subtitle={t("seasonal.subtitle")}>
        <nav className="mt-6 flex flex-wrap gap-2">{seasonGuides.map((g) => <a key={g.season} href={`#${g.season}`} className="rounded-full bg-white/10 px-4 py-2 text-sm font-bold hover:bg-white/20">{t(`seasons.${g.season}`)}</a>)}</nav>
      </PageHeader>
      <Container className="py-8">
        <p className="flex gap-2 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200"><CloudOff className="size-5 shrink-0" />{t("seasonal.liveNotice")}</p>
      </Container>
      {seasonGuides.map((g) => {
        const places = g.destinations.map((s) => destinations.find((d) => d.slug === s)!).filter(Boolean);
        const facts = [
          { icon: CalendarDays, label: t("seasonal.months"), value: ltx(g.months, locale) },
          { icon: Wallet, label: t("seasonal.budget"), value: ltx(g.budget, locale), demo: true },
          { icon: CalendarDays, label: t("seasonal.duration"), value: ltx(g.duration, locale) },
          { icon: Gauge, label: t("seasonal.difficulty"), value: t(`seasonal.${g.difficulty}`) },
        ];
        return (
          <section key={g.season} id={g.season} className="scroll-mt-24 py-12">
            <Container>
              <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
                <div className="relative min-h-[320px] overflow-hidden rounded-[2rem]">
                  <PlaceImage photo={g.photo} accent={tint[g.season]} className="absolute inset-0" width={1200} showCredit />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/85 to-transparent" />
                  <div className="absolute bottom-0 p-6 text-white">
                    <h2 className="text-4xl font-extrabold">{t(`seasons.${g.season}`)}</h2>
                    <ul className="mt-3 flex flex-wrap gap-2">{g.themes.map((th) => <li key={th.en} className="rounded-full bg-white/15 px-3 py-1 text-sm backdrop-blur">{ltx(th, locale)}</li>)}</ul>
                  </div>
                </div>
                <div className="grid content-start gap-3 sm:grid-cols-2">
                  {facts.map((f) => (
                    <Card key={f.label} className="p-4"><p className="flex items-center gap-2 text-xs font-bold text-navy/50"><f.icon className="size-4" style={{ color: tint[g.season] }} />{f.label}</p><p className="mt-1 font-semibold">{f.value}</p>{f.demo && <div className="mt-2"><DemoBadge /></div>}</Card>
                  ))}
                  <Card className="p-4 sm:col-span-2"><p className="flex items-center gap-2 text-xs font-bold text-navy/50"><Shirt className="size-4" style={{ color: tint[g.season] }} />{t("seasonal.clothing")}</p><p className="mt-1">{ltx(g.clothing, locale)}</p></Card>
                  <Card className="border-s-4 p-4 sm:col-span-2" style={{ borderColor: "#f59e0b" }}>
                    <p className="flex items-center gap-2 text-xs font-bold text-navy/50"><TriangleAlert className="size-4 text-amber-500" />{t("seasonal.warnings")}</p>
                    <ul className="mt-1 list-disc space-y-1 ps-5 text-sm">{g.warnings.map((w) => <li key={w.en}>{ltx(w, locale)}</li>)}<li>{t("seasonal.liveNotice")}</li></ul>
                  </Card>
                </div>
              </div>
              <h3 className="mb-4 mt-8 text-xl font-extrabold">{t("seasonal.where")}</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{places.slice(0, 4).map((d) => <DestinationCard key={d.slug} d={d} compact />)}</div>
            </Container>
          </section>
        );
      })}
    </>
  );
}
