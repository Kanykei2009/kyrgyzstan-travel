import type { Business, BusinessType, MapCategory, RegionSlug } from "@/types";
import { destinations } from "@/data/destinations";
import { businesses } from "@/data/businesses";
import { regions } from "@/data/regions";
import { ltx } from "@/lib/i18n/content";

export interface MapItem {
  id: string;
  kind: "destination" | "business";
  name: string;
  subtitle: string;
  region: RegionSlug;
  category: MapCategory;
  coords: [number, number];
  href: string;
  demo: boolean;
}

export const businessMapCategory: Record<BusinessType, MapCategory> = {
  hotel: "hotels", guesthouse: "hotels", "yurt-camp": "hotels", hostel: "hostels", recreation: "recreation",
  restaurant: "restaurants", cafe: "cafes", "tour-company": "tours", excursion: "tours",
};

/** `extra` = approved listings from the entrepreneur cabinet (DEMO MODE, localStorage). Listings without coordinates are skipped. */
export function buildMapItems(locale: string, filter?: { region?: RegionSlug }, extra: Business[] = []): MapItem[] {
  const rn = (slug: RegionSlug) => ltx(regions.find((r) => r.slug === slug)!.name, locale);
  const d: MapItem[] = destinations.map((x) => ({
    id: x.slug, kind: "destination", name: ltx(x.name, locale), subtitle: `${ltx(x.locality, locale)}`, region: x.region,
    category: x.mapCategory, coords: x.coords, href: `/destinations/${x.slug}`, demo: false,
  }));
  const b: MapItem[] = businesses.map((x) => ({
    id: x.id, kind: "business", name: x.name, subtitle: `${ltx(x.city, locale)} · ${rn(x.region)}`, region: x.region,
    category: businessMapCategory[x.type], coords: x.coords, href: `/places/${x.id}`, demo: true,
  }));
  const u: MapItem[] = extra.filter((x) => Number.isFinite(x.coords[0]) && Number.isFinite(x.coords[1])).map((x) => ({
    id: x.id, kind: "business", name: x.name, subtitle: `${ltx(x.city, locale)} · ${rn(x.region)}`, region: x.region,
    category: businessMapCategory[x.type], coords: x.coords, href: `/listing?id=${x.id}`, demo: true,
  }));
  return [...d, ...b, ...u].filter((i) => !filter?.region || i.region === filter.region);
}
