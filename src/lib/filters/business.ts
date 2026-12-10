import type { Business, BusinessType, RegionSlug, Season } from "@/types";

export type BusinessSort = "cheapest" | "expensive" | "rated" | "popular" | "updated";
export interface BusinessFilter {
  region?: RegionSlug | ""; city?: string; minPrice?: number; maxPrice?: number; minRating?: number;
  types?: BusinessType[]; accessible?: boolean; season?: Season | ""; family?: boolean; near?: string; q?: string;
}

/** Pure filtering + sorting used by the catalogs (and unit-tested). */
export function filterBusinesses(list: Business[], f: BusinessFilter, sort: BusinessSort = "popular") {
  const q = f.q?.trim().toLowerCase();
  const out = list.filter((b) =>
    (!f.region || b.region === f.region) &&
    (!f.city || b.city.en === f.city) &&
    (f.minPrice === undefined || Number.isNaN(f.minPrice) || b.priceTo >= f.minPrice) &&
    (f.maxPrice === undefined || Number.isNaN(f.maxPrice) || b.priceFrom <= f.maxPrice) &&
    (!f.minRating || b.rating >= f.minRating) &&
    (!f.types?.length || f.types.includes(b.type)) &&
    (!f.accessible || b.accessible) &&
    (!f.season || b.seasons.includes(f.season)) &&
    (!f.family || b.family) &&
    (!f.near || b.nearDestinations.includes(f.near)) &&
    (!q || b.name.toLowerCase().includes(q) || b.city.en.toLowerCase().includes(q)));
  const cmp: Record<BusinessSort, (a: Business, b: Business) => number> = {
    cheapest: (a, b) => a.priceFrom - b.priceFrom,
    expensive: (a, b) => b.priceTo - a.priceTo,
    rated: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
    popular: (a, b) => b.popularity - a.popularity,
    updated: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
  };
  return [...out].sort(cmp[sort]);
}
