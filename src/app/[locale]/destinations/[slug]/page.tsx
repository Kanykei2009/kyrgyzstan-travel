import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { MapPin, Navigation, Phone, Clock, Ticket, CalendarRange, Car, Timer, Map as MapIcon, Star } from "lucide-react";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { destinations, getDestination } from "@/data/destinations";
import { regions } from "@/data/regions";
import { businesses } from "@/data/businesses";
import { getReviews } from "@/data/reviews";
import { lt, ltx } from "@/lib/i18n/content";
import { PageHeader } from "@/components/common/page-header";
import { Container, Card, Badge } from "@/components/ui/primitives";
import { FavoriteButton } from "@/components/common/favorite-button";
import { FallbackNote } from "@/components/common/badges";
import { BusinessCard } from "@/components/cards/business-card";
import { DestinationCard } from "@/components/cards/destination-card";
import { ReviewsSection } from "@/components/reviews/reviews-section";
import { DestinationMap } from "./destination-map";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => destinations.map((d) => ({ locale, slug: d.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const d = getDestination(slug);
  return d ? { title: ltx(d.name, locale), description: ltx(d.description, locale) } : {};
}

export default async function DestinationPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const d = getDestination(slug);
  if (!d) notFound();
  const t = await getTranslations();
  const r = regions.find((x) => x.slug === d.region)!;
  const na = t("common.infoNA");
  const near = businesses.filter((b) => b.nearDestinations.includes(d.slug)).slice(0, 4);
  const similar = destinations.filter((x) => x.slug !== d.slug && x.region === d.region).slice(0, 3);
  const desc = lt(d.description, locale);
  const facts = [
    { icon: MapPin, label: t("explore.fields.region"), value: ltx(r.name, locale) },
    { icon: MapPin, label: t("explore.fields.locality"), value: ltx(d.locality, locale) },
    { icon: Navigation, label: t("explore.fields.location"), value: ltx(d.location, locale) },
    { icon: MapIcon, label: t("explore.fields.coords"), value: `${d.coords[0].toFixed(4)}, ${d.coords[1].toFixed(4)} (${t("common.approxCoords")})` },
    { icon: Phone, label: t("explore.fields.phone"), value: d.phone ?? na },
    { icon: Clock, label: t("explore.fields.hours"), value: d.hours ? ltx(d.hours, locale) : na },
    { icon: Ticket, label: t("explore.fields.fee"), value: d.entryFee ? ltx(d.entryFee, locale) : na },
    { icon: CalendarRange, label: t("explore.fields.season"), value: d.seasons.map((s) => t(`seasons.${s}`)).join(", ") },
    { icon: Car, label: t("explore.fields.howToGet"), value: d.howToGet ? ltx(d.howToGet, locale) : na },
    { icon: Timer, label: t("explore.fields.duration"), value: d.visitDuration ? ltx(d.visitDuration, locale) : na },
  ];
  return (
    <>
      <PageHeader title={ltx(d.name, locale)} subtitle={ltx(d.locality, locale)} photo={d.photo} accent={r.accent}
        eyebrow={<div className="flex flex-wrap gap-2">{d.categories.map((c) => <Badge key={c} tone="dark">{t(`categories.${c}`)}</Badge>)}</div>}>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-2 text-sm font-bold backdrop-blur"><Star className="size-4 fill-amber-400 text-amber-400" />{d.rating.toFixed(1)}</span>
          <FavoriteButton id={d.slug} kind="destination" label={ltx(d.name, locale)} withText className="text-navy" />
          <Link href={`/map?focus=${d.slug}`} className="inline-flex h-11 items-center gap-2 rounded-full bg-turquoise px-5 text-sm font-semibold text-white hover:bg-turquoise-dark"><MapIcon className="size-4" />{t("common.showOnMap")}</Link>
        </div>
      </PageHeader>
      <Container className="grid gap-10 py-12 lg:grid-cols-[1fr_380px]">
        <div className="space-y-12">
          <section>
            <p className="text-xl leading-relaxed text-navy/85">{desc.text}</p>
            <FallbackNote show={desc.fallback} />
          </section>
          <section>
            <h2 className="mb-4 text-2xl font-extrabold">{t("regions.sections.map")}</h2>
            <div className="h-[360px] overflow-hidden rounded-[1.5rem] shadow-soft ring-1 ring-navy/10"><DestinationMap slug={d.slug} region={d.region} /></div>
            <p className="mt-2 text-xs text-navy/50">{t("map.coordsNote")}</p>
          </section>
          {near.length > 0 && (
            <section>
              <h2 className="mb-4 text-2xl font-extrabold">{t("explore.nearby")}</h2>
              <div className="grid gap-4 sm:grid-cols-2">{near.map((b) => <BusinessCard key={b.id} b={b} />)}</div>
            </section>
          )}
          <section>
            <h2 className="mb-4 text-2xl font-extrabold">{t("reviews.title")}</h2>
            <ReviewsSection reviews={getReviews(d.slug)} targetId={d.slug} />
          </section>
          {similar.length > 0 && (
            <section>
              <h2 className="mb-4 text-2xl font-extrabold">{ltx(r.name, locale)}</h2>
              <div className="grid gap-4 sm:grid-cols-3">{similar.map((x) => <DestinationCard key={x.slug} d={x} compact />)}</div>
            </section>
          )}
        </div>
        <aside>
          <Card className="sticky top-24 p-5">
            <dl className="divide-y divide-navy/5">
              {facts.map((f) => (
                <div key={f.label} className="flex gap-3 py-3">
                  <f.icon className="mt-0.5 size-4 shrink-0 text-turquoise" />
                  <div><dt className="text-xs font-semibold text-navy/50">{f.label}</dt><dd className={`text-sm ${f.value === na ? "italic text-navy/45" : "text-navy"}`}>{f.value}</dd></div>
                </div>
              ))}
            </dl>
            <Link href={`/regions/${r.slug}`} className="mt-3 flex h-11 items-center justify-center rounded-full bg-navy text-sm font-bold text-white hover:bg-navy-soft">{t("regions.open")}: {ltx(r.name, locale)}</Link>
          </Card>
        </aside>
      </Container>
    </>
  );
}
