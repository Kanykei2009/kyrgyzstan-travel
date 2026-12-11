import type { Business } from "@/types";
import type { OwnedBusiness } from "@/store/app-store";

/**
 * Turns organisations added through the entrepreneur cabinet into catalog entries.
 * Only listings a moderator approved become public — the same rule as the
 * `businesses_public_read` RLS policy (status = 'approved').
 * Ratings start at zero: a new listing has no reviews, and none are invented.
 */
export function toPublicBusiness(o: OwnedBusiness): Business {
  return {
    id: o.id,
    name: o.name,
    type: o.type,
    region: o.region,
    city: { en: o.city },
    address: o.address && o.address !== "Information not available" ? o.address : undefined,
    phone: o.phone || undefined,
    description: { en: o.description },
    coords: o.lat !== undefined && o.lng !== undefined ? [o.lat, o.lng] : [NaN, NaN],
    priceFrom: o.priceMin,
    priceTo: o.priceMax,
    prices: o.prices,
    rating: 0,
    reviewCount: 0,
    popularity: o.views.reduce((a, b) => a + b, 0),
    updatedAt: o.updatedAt.slice(0, 10),
    family: o.services.includes("kids"),
    accessible: o.services.includes("accessible"),
    seasons: o.seasons,
    nearDestinations: [],
    photo: { wiki: [], alt: o.name },
    isDemo: true,
    source: "user",
    customPhoto: o.photos[0],
  };
}

export function publicListings(owned: OwnedBusiness[]): Business[] {
  return owned.filter((o) => o.status === "approved").map(toPublicBusiness);
}

export function hasCoords(b: Pick<Business, "coords">) {
  return Number.isFinite(b.coords[0]) && Number.isFinite(b.coords[1]);
}
