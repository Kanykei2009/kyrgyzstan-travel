"use client";
import { useTranslations } from "next-intl";
import { useApp } from "@/store/app-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { destinations } from "@/data/destinations";
import { businesses } from "@/data/businesses";
import { regions } from "@/data/regions";
import { DestinationCard } from "@/components/cards/destination-card";
import { BusinessCard } from "@/components/cards/business-card";
import { RegionCard } from "@/components/cards/region-card";
import { Link } from "@/i18n/navigation";

export function FavoritesList() {
  const t = useTranslations();
  const hydrated = useHydrated();
  const favs = useApp((s) => s.favorites);
  if (!hydrated) return <div className="h-40 animate-pulse rounded-2xl bg-white" />;
  if (!favs.length) return <p className="rounded-2xl bg-white p-10 text-center text-navy/60">{t("tourist.noFavorites")} <Link href="/destinations" className="font-bold text-turquoise-dark">{t("nav.destinations")} →</Link></p>;
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {favs.map((f) => {
        if (f.kind === "destination") { const d = destinations.find((x) => x.slug === f.id); return d && <DestinationCard key={f.id} d={d} />; }
        if (f.kind === "business") { const b = businesses.find((x) => x.id === f.id); return b && <BusinessCard key={f.id} b={b} />; }
        const r = regions.find((x) => x.slug === f.id); return r && <RegionCard key={f.id} r={r} />;
      })}
    </div>
  );
}
