"use client";
import { useLocale, useTranslations } from "next-intl";
import { MapPin, Phone, Map as MapIcon, MessageCircle, CalendarClock } from "lucide-react";
import type { Business } from "@/types";
import { Link } from "@/i18n/navigation";
import { PlaceImage } from "@/components/common/place-image";
import { FavoriteButton } from "@/components/common/favorite-button";
import { Stars } from "@/components/common/stars";
import { Badge } from "@/components/ui/primitives";
import { DemoBadge, PriceStatusBadge } from "@/components/common/badges";
import { ContactDialog } from "./contact-dialog";
import { regions } from "@/data/regions";
import { ltx } from "@/lib/i18n/content";
import { aggregateStatus } from "@/lib/prices/verification";
import { formatKGS } from "@/lib/utils";
import { hasCoords } from "@/lib/business/public-listings";
import { Tilt3D } from "@/components/common/tilt-3d";

export function BusinessCard({ b, layout = "grid" }: { b: Business; layout?: "grid" | "row" }) {
  const locale = useLocale();
  const t = useTranslations();
  const region = regions.find((r) => r.slug === b.region)!;
  const pt = b.prices[0]?.priceType;
  const user = b.source === "user";
  const href = user ? `/listing?id=${b.id}` : `/places/${b.id}`;
  return (
    <Tilt3D className="rounded-[var(--radius-xl2)]" max={layout === "row" ? 4 : 7}>
    <article className={`group flex h-full overflow-hidden rounded-[var(--radius-xl2)] bg-white shadow-soft ring-1 ring-navy/5 transition-shadow hover:shadow-lift ${layout === "row" ? "flex-col sm:flex-row" : "flex-col"}`}>
      <Link href={href} className={`relative block ${layout === "row" ? "sm:w-64 sm:shrink-0" : ""}`}>
        {b.customPhoto
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={b.customPhoto} alt={b.name} className={`w-full object-cover ${layout === "row" ? "aspect-[16/10] h-full" : "aspect-[16/10]"}`} />
          : <PlaceImage photo={b.photo} accent={region.accent} className={layout === "row" ? "aspect-[16/10] h-full" : "aspect-[16/10]"} width={480} illustrative />}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <Badge tone="dark">{t(`business.types.${b.type}`)}</Badge>
          <FavoriteButton id={b.id} kind="business" label={b.name} />
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex flex-wrap items-center gap-1.5"><DemoBadge />{user && <Badge tone="info">{t("business.userListing")}</Badge>}<PriceStatusBadge status={aggregateStatus(b.prices)} /></div>
        <h3 className="text-lg font-extrabold leading-tight"><Link href={href} className="hover:text-turquoise-dark">{b.name}</Link></h3>
        <p className="line-clamp-2 text-sm text-navy/70">{ltx(b.description, locale)}</p>
        <dl className="grid gap-1 text-xs text-navy/65">
          <div className="flex items-center gap-1.5"><MapPin className="size-3.5 shrink-0" style={{ color: region.accent }} /><dt className="sr-only">{t("business.address")}</dt><dd>{ltx(b.city, locale)}, {ltx(region.name, locale)} · {b.address ?? t("common.infoNA")}</dd></div>
          <div className="flex items-center gap-1.5"><Phone className="size-3.5 shrink-0" /><dt className="sr-only">{t("business.phone")}</dt><dd>{b.phone ?? t("common.infoNA")}</dd></div>
          <div className="flex items-center gap-1.5"><CalendarClock className="size-3.5 shrink-0" /><dt>{t("business.lastPriceCheck")}:</dt><dd>{b.prices[0]?.lastVerifiedAt?.slice(0, 10) ?? t("price.never")} · {t("business.updated")} {b.updatedAt}</dd></div>
        </dl>
        <div className="mt-auto flex items-end justify-between gap-2 border-t border-navy/5 pt-3">
          <div>
            <p className="text-lg font-extrabold text-navy">{formatKGS(b.priceFrom, locale)}<span className="text-sm font-medium text-navy/50"> – {formatKGS(b.priceTo, locale)}</span></p>
            <p className="text-xs text-navy/50">{pt && t(`business.priceTypes.${pt}`)} · <span className="font-bold text-amber-700">{t("common.demoData")}</span></p>
          </div>
          {b.reviewCount > 0 ? <span className="flex items-center gap-1 text-sm"><Stars value={b.rating} /><strong>{b.rating.toFixed(1)}</strong><span className="text-xs text-navy/50">({b.reviewCount})</span></span> : <span className="text-xs text-navy/50">{t("business.noReviewsYet")}</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          <ContactDialog name={b.name} trigger={<span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-navy px-4 text-xs font-bold text-white hover:bg-navy-soft"><MessageCircle className="size-3.5" />{t("common.contact")}</span>} />
          {hasCoords(b) && <Link href={`/map?focus=${b.id}`} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-navy/15 px-4 text-xs font-bold hover:border-turquoise"><MapIcon className="size-3.5" />{t("common.viewOnMap")}</Link>}
        </div>
      </div>
    </article>
    </Tilt3D>
  );
}
