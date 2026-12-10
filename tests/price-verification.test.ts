import { describe, expect, it } from "vitest";
import type { Price } from "@/types";
import { VERIFICATION_PERIOD_DAYS, aggregateStatus, addDays, changePriceAmount, confirmPrice, daysUntilDue, getPriceStatus } from "@/lib/prices/verification";
import { findPriceNotifications } from "@/lib/prices/notifications";

const NOW = new Date("2026-06-01T12:00:00Z");
const ago = (d: number) => addDays(NOW.toISOString(), -d);
const price = (over: Partial<Price> = {}): Price => ({
  id: "p1", label: { en: "Double room" }, amount: 3000, currency: "KGS", priceType: "per_night",
  verificationStatus: "verified", lastVerifiedAt: ago(10), nextVerificationAt: addDays(ago(10), 90), verifiedBy: "owner", ...over,
} as Price);

describe("90-day price verification", () => {
  it("demo prices are never shown as verified, even with a fresh date", () => {
    expect(getPriceStatus(price({ verificationStatus: "demo", lastVerifiedAt: ago(1) }), NOW)).toBe("demo");
  });
  it("a price confirmed within 90 days is recently verified", () => {
    expect(getPriceStatus(price({ lastVerifiedAt: ago(0) }), NOW)).toBe("recently_verified");
    expect(getPriceStatus(price({ lastVerifiedAt: ago(VERIFICATION_PERIOD_DAYS) }), NOW)).toBe("recently_verified");
  });
  it("a price older than 90 days needs verification", () => {
    expect(getPriceStatus(price({ lastVerifiedAt: ago(VERIFICATION_PERIOD_DAYS + 1) }), NOW)).toBe("needs_verification");
    expect(getPriceStatus(price({ lastVerifiedAt: null }), NOW)).toBe("needs_verification");
  });
  it("changing the amount does not verify it — it waits for confirmation", () => {
    const changed = changePriceAmount(price({ lastVerifiedAt: ago(200) }), 3500);
    expect(changed.amount).toBe(3500);
    expect(getPriceStatus(changed, NOW)).toBe("pending_confirmation");
    expect(changed.lastVerifiedAt).toBe(ago(200));
  });
  it("same amount is a no-op", () => {
    const p = price();
    expect(changePriceAmount(p, p.amount)).toBe(p);
  });
  it("explicit confirmation sets verifier, date and next due date (+90 days)", () => {
    const c = confirmPrice(changePriceAmount(price(), 4000), "owner", NOW);
    expect(c.verificationStatus).toBe("verified");
    expect(c.verifiedBy).toBe("owner");
    expect(c.lastVerifiedAt).toBe(NOW.toISOString());
    expect(c.nextVerificationAt).toBe(addDays(NOW.toISOString(), 90));
    expect(getPriceStatus(c, NOW)).toBe("recently_verified");
  });
  it("confirmation date cannot be in the future", () => {
    const c = confirmPrice(price(), "moderator", NOW, addDays(NOW.toISOString(), 5));
    expect(c.lastVerifiedAt).toBe(NOW.toISOString());
    const past = confirmPrice(price(), "moderator", NOW, ago(3));
    expect(past.lastVerifiedAt).toBe(ago(3));
  });
  it("daysUntilDue counts down from 90", () => {
    expect(daysUntilDue(price({ lastVerifiedAt: ago(80) }), NOW)).toBe(10);
  });
  it("aggregate status reports the worst price", () => {
    expect(aggregateStatus([price(), price({ id: "p2", lastVerifiedAt: ago(120) })], NOW)).toBe("needs_verification");
    expect(aggregateStatus([price({ verificationStatus: "demo" })], NOW)).toBe("demo");
  });
});

describe("price notifications (for the future scheduled job)", () => {
  it("creates expired, due-soon and unconfirmed-change notifications, skipping demo and fresh prices", () => {
    const n = findPriceNotifications([{ businessId: "b1", prices: [
      price({ id: "expired", lastVerifiedAt: ago(100) }),
      price({ id: "soon", lastVerifiedAt: ago(85) }),
      price({ id: "fresh", lastVerifiedAt: ago(5) }),
      price({ id: "changed", verificationStatus: "pending_confirmation" }),
      price({ id: "demo", verificationStatus: "demo" }),
    ] }], NOW);
    expect(n.map((x) => [x.priceId, x.kind])).toEqual([["expired", "expired"], ["soon", "due_soon"], ["changed", "unconfirmed_change"]]);
  });
});
