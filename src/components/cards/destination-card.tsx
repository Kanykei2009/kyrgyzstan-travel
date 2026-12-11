"use client";
import { useLocale, useTranslations } from "next-intl";
import { MapPin, Map as MapIcon } from "lucide-react";
import { Tilt3D } from "@/components/common/tilt-3d";
import type { Destination } from "@/types";
import { Link } from "@/i18n/navigation";
import { PlaceImage } from "@/components/common/place-image";
import { FavoriteButton } from "@/components/common/favorite-button";
import { Stars } from "@/components/common/stars";
import { Badge } from "@/components/ui/primitives";
import { FallbackNote } from "@/components/common/badges";
import { regions } from "@/data/regions";
import { lt, ltx } from "@/lib/i18n/content";
import { getReviews } from "@/data/reviews";

export function DestinationCard({ d, compact }: { d: Destination; compact?: boolean }) {
  const locale = useLocale();
  const t = useTranslations();
  const region = regions.find((r) => r.slug === d.region)!;
  const desc = lt(d.description, locale);
  const count = getReviews(d.slug).length;
  return (
    <Tilt3D className="rounded-[var(--radius-xl2)]">
    <article className="group flex h-full flex-col rounded-[var(--radius-xl2)] bg-white shadow-soft ring-1 ring-navy/5 transition-shadow hover:shadow-lift [transform-style:preserve-3d]">
      <Link href={`/destinations/${d.slug}`} className="relative block overflow-hidden rounded-t-[var(--radius-xl2)]">
        <PlaceImage photo={d.photo} accent={region.accent} className={compact ? "aspect-[4/3]" : "aspect-[16/11]"} width={640} />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <Badge tone="dark">{t(`categories.${d.categories[0]}`)}</Badge>
          <FavoriteButton id={d.slug} kind="destination" label={ltx(d.name, locale)} />
        </div>
        {d.hidden && <Badge tone="info" className="absolute bottom-3 start-3 bg-white/90">{t("nav.hidden")}</Badge>}
      </Link>
      <div className="depth-1 flex flex-1 flex-col p-4">
        <p className="flex items-center gap-1 text-xs font-semibold text-navy/55"><MapPin className="size-3.5" style={{ color: region.accent }} />{ltx(region.name, locale)} · {ltx(d.locality, locale)}</p>
        <h3 className="mt-1 text-lg font-extrabold leading-tight"><Link href={`/destinations/${d.slug}`} className="hover:text-turquoise-dark">{ltx(d.name, locale)}</Link></h3>
        {!compact && <p className="mt-1.5 line-clamp-2 text-sm text-navy/70">{desc.text}</p>}
        {!compact && <FallbackNote show={desc.fallback} />}
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="flex items-center gap-1.5 text-sm"><Stars value={d.rating} /><strong>{d.rating.toFixed(1)}</strong><span className="text-navy/50">({count})</span></span>
          <Link href={`/map?focus=${d.slug}`} className="inline-flex items-center gap-1 text-xs font-bold text-turquoise-dark hover:underline"><MapIcon className="size-3.5" />{t("common.showOnMap")}</Link>
        </div>
      </div>
    </article>
    </Tilt3D>
  );
}
