import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { MapPin, Phone, CalendarClock, Star, ShieldCheck, Users, Accessibility } from "lucide-react";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { businesses, getBusiness } from "@/data/businesses";
import { regions } from "@/data/regions";
import { destinations } from "@/data/destinations";
import { getReviews } from "@/data/reviews";
import { ltx } from "@/lib/i18n/content";
import { formatKGS } from "@/lib/utils";
import { PageHeader } from "@/components/common/page-header";
import { Container, Card, Badge } from "@/components/ui/primitives";
import { DemoBadge, PriceStatusBadge } from "@/components/common/badges";
import { FavoriteButton } from "@/components/common/favorite-button";
import { ContactDialog } from "@/components/cards/contact-dialog";
import { ReviewsSection } from "@/components/reviews/reviews-section";
import { DestinationCard } from "@/components/cards/destination-card";
import { PlaceMap } from "./place-map";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => businesses.map((b) => ({ locale, id: b.id })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { id, locale } = await params;
  const b = getBusiness(id);
  return b ? { title: `${b.name} (demo)`, description: ltx(b.description, locale) } : {};
}

export default async function PlacePage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const b = getBusiness(id);
  if (!b) notFound();
  const t = await getTranslations();
  const r = regions.find((x) => x.slug === b.region)!;
  const near = destinations.filter((d) => b.nearDestinations.includes(d.slug));
  return (
    <>
      <PageHeader title={b.name} subtitle={`${t(`business.types.${b.type}`)} · ${ltx(b.city, locale)}, ${ltx(r.name, locale)}`} photo={b.photo} accent={r.accent}
        eyebrow={<div className="flex flex-wrap gap-2"><DemoBadge /><Badge tone="dark">{t("common.illustrative")}</Badge></div>}>
        <div className="mt-6 flex flex-wrap gap-3">
          <FavoriteButton id={b.id} kind="business" label={b.name} withText className="text-navy" />
          <ContactDialog name={b.name} trigger={<span className="inline-flex h-11 items-center rounded-full bg-turquoise px-5 text-sm font-semibold text-white hover:bg-turquoise-dark">{t("common.contact")}</span>} />
        </div>
      </PageHeader>
      <Container className="grid gap-10 py-12 lg:grid-cols-[1fr_360px]">
        <div className="space-y-12">
          <p className="text-xl leading-relaxed text-navy/85">{ltx(b.description, locale)}</p>
          <section>
            <h2 className="mb-4 text-2xl font-extrabold">{t("business.prices")}</h2>
            <Card className="overflow-hidden">
              <table className="w-full text-sm">
                <tbody className="divide-y divide-navy/5">
                  {b.prices.map((p) => (
                    <tr key={p.id}>
                      <td className="p-4">{ltx(p.label, locale)}<div className="text-xs text-navy/50">{t(`business.priceTypes.${p.priceType}`)}</div></td>
                      <td className="whitespace-nowrap p-4 text-end text-lg font-extrabold tabular-nums">{formatKGS(p.amount, locale)}</td>
                      <td className="p-4 text-end"><PriceStatusBadge price={p} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="border-t border-navy/5 bg-amber-50 p-3 text-xs text-amber-900">{t("business.demoNotice")} {t("price.rule")}</p>
            </Card>
          </section>
          <section>
            <h2 className="mb-4 text-2xl font-extrabold">{t("regions.sections.map")}</h2>
            <div className="h-[340px] overflow-hidden rounded-[1.5rem] shadow-soft ring-1 ring-navy/10"><PlaceMap id={b.id} region={b.region} /></div>
          </section>
          {near.length > 0 && (
            <section>
              <h2 className="mb-4 text-2xl font-extrabold">{t("business.filters.near")}</h2>
              <div className="grid gap-4 sm:grid-cols-3">{near.map((d) => <DestinationCard key={d.slug} d={d} compact />)}</div>
            </section>
          )}
          <section>
            <h2 className="mb-4 text-2xl font-extrabold">{t("reviews.title")}</h2>
            <ReviewsSection reviews={getReviews(b.id)} targetId={b.id} />
          </section>
        </div>
        <aside>
          <Card className="sticky top-24 space-y-3 p-5 text-sm">
            <p className="flex items-center gap-2"><Star className="size-4 fill-amber-400 text-amber-400" /><strong className="text-lg">{b.rating.toFixed(1)}</strong><span className="text-navy/50">· {t("reviews.count", { count: b.reviewCount })} ({t("common.demo")})</span></p>
            <p className="flex gap-2"><MapPin className="size-4 shrink-0 text-turquoise" /><span><span className="block text-xs text-navy/50">{t("business.address")}</span>{b.address ?? <em className="text-navy/45">{t("common.infoNA")}</em>}</span></p>
            <p className="flex gap-2"><Phone className="size-4 shrink-0 text-turquoise" /><span><span className="block text-xs text-navy/50">{t("business.phone")}</span>{b.phone ?? <em className="text-navy/45">{t("common.infoNA")}</em>}</span></p>
            <p className="flex gap-2"><CalendarClock className="size-4 shrink-0 text-turquoise" /><span><span className="block text-xs text-navy/50">{t("business.lastPriceCheck")}</span>{t("price.never")} · {t("business.updated")} {b.updatedAt}</span></p>
            <p className="flex gap-2"><ShieldCheck className="size-4 shrink-0 text-turquoise" /><span><span className="block text-xs text-navy/50">{t("business.infoStatus")}</span><PriceStatusBadge status="demo" /></span></p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Badge tone="info">{t(`business.priceTypes.${b.prices[0].priceType}`)}: {formatKGS(b.priceFrom, locale)}–{formatKGS(b.priceTo, locale)}</Badge>
              {b.family && <Badge><Users className="size-3.5" />{t("business.filters.family")}</Badge>}
              {b.accessible && <Badge><Accessibility className="size-3.5" />{t("business.filters.accessible")}</Badge>}
              {b.seasons.map((s) => <Badge key={s}>{t(`seasons.${s}`)}</Badge>)}
            </div>
            <Link href={`/regions/${r.slug}`} className="mt-2 flex h-11 items-center justify-center rounded-full bg-navy font-bold text-white hover:bg-navy-soft">{ltx(r.name, locale)}</Link>
          </Card>
        </aside>
      </Container>
    </>
  );
}
