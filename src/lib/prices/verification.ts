import type { Price } from "@/types";

/** A confirmed price is considered current for this many days. */
export const VERIFICATION_PERIOD_DAYS = 90;
/** Owners are reminded this many days before a price expires. */
export const REMINDER_WINDOW_DAYS = 14;

export type PriceStatus = "demo" | "recently_verified" | "needs_verification" | "pending_confirmation";

const DAY = 86_400_000;

export function addDays(iso: string, days: number) {
  return new Date(new Date(iso).getTime() + days * DAY).toISOString();
}

/**
 * Status rules:
 *  - demo data is always "demo" (never presented as verified);
 *  - an edited but unconfirmed price is "pending_confirmation";
 *  - otherwise >90 days since the last confirmation → "needs_verification", else "recently_verified".
 */
export function getPriceStatus(price: Pick<Price, "verificationStatus" | "lastVerifiedAt">, now: Date = new Date()): PriceStatus {
  if (price.verificationStatus === "demo") return "demo";
  if (price.verificationStatus === "pending_confirmation") return "pending_confirmation";
  if (!price.lastVerifiedAt) return "needs_verification";
  const age = (now.getTime() - new Date(price.lastVerifiedAt).getTime()) / DAY;
  return age > VERIFICATION_PERIOD_DAYS ? "needs_verification" : "recently_verified";
}

export function daysSinceVerification(price: Pick<Price, "lastVerifiedAt">, now: Date = new Date()) {
  if (!price.lastVerifiedAt) return null;
  return Math.floor((now.getTime() - new Date(price.lastVerifiedAt).getTime()) / DAY);
}

export function daysUntilDue(price: Pick<Price, "lastVerifiedAt">, now: Date = new Date()) {
  const since = daysSinceVerification(price, now);
  return since === null ? 0 : VERIFICATION_PERIOD_DAYS - since;
}

/** Changing an amount never counts as verification: the price waits for an explicit confirmation. */
export function changePriceAmount(price: Price, amount: number): Price {
  if (price.amount === amount) return price;
  return { ...price, amount, verificationStatus: "pending_confirmation" };
}

/**
 * Explicit confirmation by an authorised owner or moderator. `verifiedAt` may be set to an
 * earlier date (e.g. the day the owner actually checked), but never into the future.
 */
export function confirmPrice(price: Price, by: "owner" | "moderator", now: Date = new Date(), verifiedAt?: string): Price {
  const at = verifiedAt && new Date(verifiedAt) <= now ? new Date(verifiedAt).toISOString() : now.toISOString();
  return { ...price, verificationStatus: "verified", verifiedBy: by, lastVerifiedAt: at, nextVerificationAt: addDays(at, VERIFICATION_PERIOD_DAYS) };
}

/** Worst status among a set of prices — used for business-level badges. */
export function aggregateStatus(prices: Price[], now: Date = new Date()): PriceStatus {
  const order: PriceStatus[] = ["needs_verification", "pending_confirmation", "recently_verified", "demo"];
  const statuses = prices.map((p) => getPriceStatus(p, now));
  return order.find((s) => statuses.includes(s)) ?? "demo";
}
