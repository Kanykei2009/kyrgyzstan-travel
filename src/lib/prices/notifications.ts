import type { Price } from "@/types";
import { REMINDER_WINDOW_DAYS, daysUntilDue, getPriceStatus } from "./verification";

export interface PriceNotification {
  businessId: string;
  priceId: string;
  kind: "expired" | "due_soon" | "unconfirmed_change";
  daysLeft: number;
}

/**
 * Pure function that the future scheduled job will call (e.g. a Supabase Edge Function
 * triggered daily by pg_cron) to create rows in `notifications` and send emails.
 * In DEMO MODE the entrepreneur dashboard calls it in the browser.
 */
export function findPriceNotifications(items: { businessId: string; prices: Price[] }[], now: Date = new Date()): PriceNotification[] {
  const out: PriceNotification[] = [];
  for (const { businessId, prices } of items) {
    for (const p of prices) {
      const status = getPriceStatus(p, now);
      if (status === "demo") continue;
      const daysLeft = daysUntilDue(p, now);
      if (status === "pending_confirmation") out.push({ businessId, priceId: p.id, kind: "unconfirmed_change", daysLeft });
      else if (status === "needs_verification") out.push({ businessId, priceId: p.id, kind: "expired", daysLeft });
      else if (daysLeft <= REMINDER_WINDOW_DAYS) out.push({ businessId, priceId: p.id, kind: "due_soon", daysLeft });
    }
  }
  return out;
}
