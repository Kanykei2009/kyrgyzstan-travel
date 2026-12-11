import type { Locale } from "@/i18n/routing";

/** Editorial text. `en` is required; other locales fall back to English with a visible note. */
export type LocalizedText = { en: string } & Partial<Record<Locale, string>>;

export type RegionSlug = "chuy" | "issyk-kul" | "naryn" | "talas" | "jalal-abad" | "osh" | "batken";

export type Season = "spring" | "summer" | "autumn" | "winter";

export type DestinationCategory =
  | "nature" | "mountains" | "lakes" | "waterfalls" | "historical" | "museums" | "national-parks"
  | "cultural-heritage" | "adventure" | "family" | "ski" | "hot-springs" | "yurt-camps" | "city";

export type MapCategory =
  | "attractions" | "hotels" | "hostels" | "restaurants" | "cafes" | "museums" | "nature" | "recreation" | "tours";

/** Wikipedia article candidates used to load a matching photo at runtime (see lib/images). */
export type PhotoRef = { wiki: { lang: "en" | "ru"; title: string }[]; alt: string };

export type CoordStatus = "approximate" | "verified";

export interface Destination {
  slug: string;
  name: LocalizedText;
  region: RegionSlug;
  locality: LocalizedText;
  categories: DestinationCategory[];
  mapCategory: MapCategory;
  description: LocalizedText;
  location: LocalizedText;
  coords: [number, number];
  coordStatus: CoordStatus;
  phone?: string;
  hours?: LocalizedText;
  entryFee?: LocalizedText;
  seasons: Season[];
  howToGet?: LocalizedText;
  visitDuration?: LocalizedText;
  rating: number;
  hidden?: boolean;
  photo: PhotoRef;
}

export type BusinessType =
  | "hotel" | "hostel" | "guesthouse" | "yurt-camp" | "restaurant" | "cafe" | "recreation" | "tour-company" | "excursion";

export type PriceType = "per_night" | "per_person" | "avg_check" | "per_tour" | "per_day";
export type VerificationStatus = "demo" | "verified" | "pending_confirmation";

export interface Price {
  id: string;
  label: LocalizedText;
  amount: number;
  currency: "KGS" | "USD";
  priceType: PriceType;
  lastVerifiedAt: string | null; // ISO date
  nextVerificationAt: string | null;
  verificationStatus: VerificationStatus;
  verifiedBy: "owner" | "moderator" | "demo" | null;
}

export interface Business {
  id: string;
  name: string;
  type: BusinessType;
  region: RegionSlug;
  city: LocalizedText;
  address?: string;
  phone?: string;
  description: LocalizedText;
  coords: [number, number];
  priceFrom: number;
  priceTo: number;
  prices: Price[];
  rating: number;
  reviewCount: number;
  popularity: number;
  updatedAt: string;
  family: boolean;
  accessible: boolean;
  seasons: Season[];
  nearDestinations: string[];
  photo: PhotoRef;
  isDemo: true;
  /** "user" = added in the entrepreneur cabinet (DEMO MODE, this browser only) and approved by a moderator. */
  source?: "seed" | "user";
  /** Photo uploaded by the owner (data URL in DEMO MODE, Supabase Storage URL later). */
  customPhoto?: string;
}

export interface Review {
  id: string;
  targetId: string;
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  date: string;
  text: LocalizedText;
  isDemo: boolean;
  reply?: string;
}

export interface Region {
  slug: RegionSlug;
  name: LocalizedText;
  center: LocalizedText;
  accent: string;
  tagline: LocalizedText;
  summary: LocalizedText;
  history: LocalizedText;
  nameOrigin: LocalizedText;
  geography: LocalizedText;
  culture: LocalizedText;
  people: { name: LocalizedText; note: LocalizedText }[];
  towns: LocalizedText[];
  museums: { name: LocalizedText; note: LocalizedText }[];
  excursions: LocalizedText[];
  seasonal: Partial<Record<Season, LocalizedText>>;
  bounds: [[number, number], [number, number]];
  cover: PhotoRef;
  gallery: PhotoRef[];
}

export type Role = "tourist" | "entrepreneur" | "admin";

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  country: string;
  role: Role;
  createdAt: string;
}
