import type { Business, Destination, Region, Review } from "@/types";
import { regions } from "@/data/regions";
import { destinations } from "@/data/destinations";
import { businesses } from "@/data/businesses";
import { reviews } from "@/data/reviews";

/**
 * Data-access contract. Pages depend on this interface, not on where data lives.
 * `demoRepository` reads bundled demo data. A `supabaseRepository` implementing the same
 * interface should query the tables in supabase/migrations/0001_init.sql.
 */
export interface Repository {
  listRegions(): Promise<Region[]>;
  listDestinations(filter?: { region?: string }): Promise<Destination[]>;
  listBusinesses(filter?: { region?: string; types?: string[] }): Promise<Business[]>;
  listReviews(targetId: string): Promise<Review[]>;
}

export const demoRepository: Repository = {
  async listRegions() { return regions; },
  async listDestinations(f) { return destinations.filter((d) => !f?.region || d.region === f.region); },
  async listBusinesses(f) { return businesses.filter((b) => (!f?.region || b.region === f.region) && (!f?.types || f.types.includes(b.type))); },
  async listReviews(id) { return reviews.filter((r) => r.targetId === id); },
};

export function getRepository(): Repository {
  // Supabase adapter is not implemented in the prototype; DEMO data is always used.
  return demoRepository;
}
