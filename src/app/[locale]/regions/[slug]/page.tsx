import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { MapPin, Landmark, Mountain, Building2, Users, ScrollText, Compass, CalendarRange, Image as ImageIcon } from "lucide-react";
import type { BusinessType, Season } from "@/types";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { regions, getRegion } from "@/data/regions";
import { destinations } from "@/data/destinations";
import { businesses } from "@/data/businesses";
import { regionReviews } from "@/data/reviews";
import { lt, ltx } from "@/lib/i18n/content";
import { PageHeader } from "@/components/common/page-header";
import { Container, Card, Badge } from "@/components/ui/primitives";
import { EditorialBadge, FallbackNote } from "@/components/common/badges";
import { FavoriteButton } from "@/components/common/favorite-button";
import { DestinationCard } from "@/components/cards/destination-card";
import { BusinessCard } from "@/components/cards/business-card";
import { PlaceImage } from "@/components/common/place-image";
import { ReviewsSection } from "@/components/reviews/reviews-section";
import { RegionMap } from "./region-map";
import { SectionNav } from "./section-nav";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => regions.map((r) => ({ locale, slug: r.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const r = getRegion(slug);
  return r ? { title: ltx(r.name, locale), description: ltx(r.summary, locale) } : {};
}

function Prose({ title, id, icon: Icon, text, locale, editorial }: { title: string; id: string; icon: typeof MapPin; text: Parameters<typeof lt>[0]; locale: string; editorial?: boolean }) {
  const v = lt(text, locale);
  return (
    <section id={id} className="scroll-mt-32">
      <h2 className="flex items-center gap-2 text-2xl font-extrabold"><Icon className="size-6 text-turquoise" />{title}</h2>
      {editorial && <div className="mt-2"><EditorialBadge /></div>}
      <p className="mt-3 text-[17px] leading-relaxed text-navy/80">{v.text}</p>
      <FallbackNote show={v.fallback} />
    </section>
  );
}

export default async function RegionPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const r = getRegion(slug);
  if (!r) notFound();
  const t = await getTranslations();
  const s = (k: string) => t(`regions.sections.${k}`);
  const dests = destinations.filter((d) => d.region === r.slug);
  const biz = businesses.filter((b) => b.region === r.slug);
  const byType = (types: BusinessType[]) => biz.filter((b) => types.includes(b.type));
  const monuments = dests.filter((d) => d.categories.some((c) => c === "historical" || c === "cultural-heritage"));
  const nature = dests.filter((d) => d.categories.some((c) => ["nature", "lakes", "mountains", "waterfalls", "national-parks"].includes(c)));
  const reviews = regionReviews(dests.map((d) => d.slug));

  const bizSections: { id: string; title: string; types: BusinessType[] }[] = [
    { id: "hotels", title: s("hotels"), types: ["hotel"] },
    { id: "hostels", title: s("hostels"), types: ["hostel"] },
    { id: "guesthouses", title: s("guesthouses"), types: ["guesthouse"] },
    { id: "restaurants", title: s("restaurants"), types: ["restaurant"] },
    { id: "cafes", title: s("cafes"), types: ["cafe"] },
    { id: "recreation", title: s("recreation"), types: ["recreation"] },
    { id: "yurts", title: s("yurts"), types: ["yurt-camp"] },
  ];
  const nav = [
    ["about", s("about")], ["history", s("history")], ["culture", s("culture")], ["monuments", s("monuments")], ["nature", s("nature")],
    ["towns", s("towns")], ["hotels", s("hotels")], ["restaurants", s("restaurants")], ["yurts", s("yurts")], ["excursions", s("excursions")],
    ["seasonal", s("seasonal")], ["gallery", s("gallery")], ["map", s("map")], ["reviews", s("reviews")],
  ] as [string, string][];

  return (
    <>
      <PageHeader title={ltx(r.name, locale)} subtitle={ltx(r.tagline, locale)} photo={r.cover} accent={r.accent}
        eyebrow={<span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: r.accent }}><MapPin className="size-3.5" />{ltx(r.center, locale)}</span>}>
        <div className="mt-6 flex flex-wrap gap-3"><FavoriteButton id={r.slug} kind="region" label={ltx(r.name, locale)} withText className="text-navy" /></div>
      </PageHeader>
      <SectionNav items={nav} accent={r.accent} />

      <Container className="grid gap-14 py-12 lg:grid-cols-[1fr_320px]">
        <div className="space-y-14">
          <section id="about" className="scroll-mt-32">
            <h2 className="text-2xl font-extrabold">{s("about")}</h2>
            <p className="mt-3 text-xl leading-relaxed text-navy/85">{ltx(r.summary, locale)}</p>
            <FallbackNote show={lt(r.summary, locale).fallback} />
          </section>
          <Prose id="history" title={s("history")} icon={ScrollText} text={r.history} locale={locale} editorial />
          <Prose id="name" title={s("nameOrigin")} icon={ScrollText} text={r.nameOrigin} locale={locale} editorial />
          <Prose id="geography" title={s("geography")} icon={Mountain} text={r.geography} locale={locale} />
          <Prose id="culture" title={s("culture")} icon={Users} text={r.culture} locale={locale} editorial />

          <section id="people" className="scroll-mt-32">
            <h2 className="flex items-center gap-2 text-2xl font-extrabold"><Users className="size-6 text-turquoise" />{s("people")}</h2>
            <div className="mt-2"><EditorialBadge /></div>
            {r.people.length ? (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">{r.people.map((p) => <li key={p.name.en}><Card className="p-4"><p className="font-bold">{ltx(p.name, locale)}</p><p className="mt-1 text-sm text-navy/70">{ltx(p.note, locale)}</p></Card></li>)}</ul>
            ) : <p className="mt-3 text-navy/60">{t("regions.noPeople")}</p>}
          </section>

          <section id="monuments" className="scroll-mt-32">
            <h2 className="flex items-center gap-2 text-2xl font-extrabold"><Landmark className="size-6 text-turquoise" />{s("monuments")}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">{monuments.length ? monuments.map((d) => <DestinationCard key={d.slug} d={d} />) : <p className="text-navy/60">{t("regions.noneYet")}</p>}</div>
          </section>

          <section id="museums" className="scroll-mt-32">
            <h2 className="flex items-center gap-2 text-2xl font-extrabold"><Building2 className="size-6 text-turquoise" />{s("museums")}</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">{r.museums.map((m) => <li key={m.name.en}><Card className="p-4"><p className="font-bold">{ltx(m.name, locale)}</p><p className="mt-1 text-sm text-navy/70">{ltx(m.note, locale)}</p><p className="mt-2 text-xs text-navy/45">{t("explore.fields.hours")}: {t("common.infoNA")}</p></Card></li>)}</ul>
          </section>

          <section id="nature" className="scroll-mt-32">
            <h2 className="flex items-center gap-2 text-2xl font-extrabold"><Mountain className="size-6 text-turquoise" />{s("nature")}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">{nature.map((d) => <DestinationCard key={d.slug} d={d} />)}</div>
          </section>

          <section id="towns" className="scroll-mt-32">
            <h2 className="text-2xl font-extrabold">{s("towns")}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">{r.towns.map((x) => <li key={x.en}><Badge className="px-4 py-2 text-sm">{ltx(x, locale)}</Badge></li>)}</ul>
          </section>

          {bizSections.map((sec) => {
            const list = byType(sec.types);
            return (
              <section key={sec.id} id={sec.id} className="scroll-mt-32">
                <h2 className="text-2xl font-extrabold">{sec.title}</h2>
                {list.length ? <div className="mt-4 grid gap-4 sm:grid-cols-2">{list.map((b) => <BusinessCard key={b.id} b={b} />)}</div> : <p className="mt-3 text-navy/60">{t("regions.noneYet")}</p>}
              </section>
            );
          })}

          <section id="excursions" className="scroll-mt-32">
            <h2 className="flex items-center gap-2 text-2xl font-extrabold"><Compass className="size-6 text-turquoise" />{s("excursions")}</h2>
            <ul className="mt-4 space-y-2">{r.excursions.map((e) => <li key={e.en} className="rounded-2xl bg-white p-4 shadow-soft ring-1 ring-navy/5">{ltx(e, locale)}</li>)}</ul>
            {byType(["tour-company", "excursion"]).length > 0 && <div className="mt-4 grid gap-4 sm:grid-cols-2">{byType(["tour-company", "excursion"]).map((b) => <BusinessCard key={b.id} b={b} />)}</div>}
          </section>

          <section id="seasonal" className="scroll-mt-32">
            <h2 className="flex items-center gap-2 text-2xl font-extrabold"><CalendarRange className="size-6 text-turquoise" />{s("seasonal")}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(["spring", "summer", "autumn", "winter"] as Season[]).filter((x) => r.seasonal[x]).map((x) => (
                <Card key={x} className="p-4"><p className="text-sm font-bold" style={{ color: r.accent }}>{t(`seasons.${x}`)}</p><p className="mt-1 text-sm text-navy/80">{ltx(r.seasonal[x], locale)}</p></Card>
              ))}
            </div>
          </section>

          <section id="gallery" className="scroll-mt-32">
            <h2 className="flex items-center gap-2 text-2xl font-extrabold"><ImageIcon className="size-6 text-turquoise" />{s("gallery")}</h2>
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
              {[r.cover, ...r.gallery, ...dests.slice(0, 3).map((d) => d.photo)].slice(0, 6).map((p, i) => (
                <figure key={i} className={i === 0 ? "col-span-2 row-span-2" : ""}>
                  <PlaceImage photo={p} accent={r.accent} className="aspect-square h-full rounded-2xl" width={i === 0 ? 900 : 480} showCredit />
                  <figcaption className="sr-only">{p.alt}</figcaption>
                </figure>
              ))}
            </div>
          </section>

          <section id="map" className="scroll-mt-32">
            <h2 className="text-2xl font-extrabold">{s("map")}</h2>
            <div className="mt-4 h-[420px] overflow-hidden rounded-[1.75rem] shadow-soft ring-1 ring-navy/10"><RegionMap region={r.slug} bounds={r.bounds} /></div>
            <p className="mt-2 text-xs text-navy/50">{t("map.boundaryNote")} {t("map.coordsNote")}</p>
          </section>

          <section id="reviews" className="scroll-mt-32">
            <h2 className="text-2xl font-extrabold">{s("reviews")}</h2>
            <div className="mt-4"><ReviewsSection reviews={reviews} allowWrite={false} /></div>
          </section>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-36 space-y-4">
            <Card className="p-5">
              <p className="text-sm font-bold text-navy/60">{t("regions.open")}</p>
              <ul className="mt-3 space-y-1">
                {regions.map((x) => (
                  <li key={x.slug}><Link href={`/regions/${x.slug}`} aria-current={x.slug === r.slug ? "page" : undefined} className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-mist ${x.slug === r.slug ? "bg-mist" : ""}`}><span className="size-2.5 rounded-full" style={{ background: x.accent }} />{ltx(x.name, locale)}</Link></li>
                ))}
              </ul>
            </Card>
            <Card className="p-5 text-sm text-navy/70"><EditorialBadge /><p className="mt-2">{t("common.editorialHint")}</p></Card>
          </div>
        </aside>
      </Container>
    </>
  );
}
