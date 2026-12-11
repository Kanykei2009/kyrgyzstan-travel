"use client";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Info } from "lucide-react";
import { useApp } from "@/store/app-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { toPublicBusiness } from "@/lib/business/public-listings";
import { BusinessCard } from "@/components/cards/business-card";
import { PriceStatusBadge } from "@/components/common/badges";
import { Card } from "@/components/ui/primitives";
import { Link } from "@/i18n/navigation";
import { ltx } from "@/lib/i18n/content";
import { formatKGS } from "@/lib/utils";

export function ListingView() {
  const t = useTranslations();
  const locale = useLocale();
  const id = useSearchParams().get("id");
  const hydrated = useHydrated();
  const owned = useApp((s) => s.owned);
  if (!hydrated) return <p className="text-navy/60">{t("common.loading")}</p>;
  const o = owned.find((b) => b.id === id && b.status === "approved");
  if (!o) {
    return (
      <Card className="mx-auto max-w-xl p-8 text-center">
        <p className="font-semibold">{t("business.listingMissing")}</p>
        <Link href="/hotels" className="mt-4 inline-block font-semibold text-turquoise-dark">{t("common.back")}</Link>
      </Card>
    );
  }
  const b = toPublicBusiness(o);
  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <BusinessCard b={b} layout="row" />
      <div className="space-y-4">
        <Card className="flex gap-2 p-4 text-sm text-navy/70"><Info className="size-5 shrink-0 text-turquoise-dark" />{t("business.userListingHint")}</Card>
        <Card className="p-4">
          <h2 className="mb-2 font-extrabold">{t("business.prices")}</h2>
          <ul className="space-y-2 text-sm">
            {b.prices.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2">
                <span>{ltx(p.label, locale)}: <strong>{formatKGS(p.amount, locale)}</strong></span>
                <PriceStatusBadge price={p} />
              </li>
            ))}
          </ul>
        </Card>
        <Card className="space-y-1 p-4 text-sm">
          <p><strong>{t("entrepreneur.form.hours")}:</strong> {o.hours || t("common.infoNA")}</p>
          <p><strong>{t("entrepreneur.form.email")}:</strong> {o.email || t("common.infoNA")}</p>
          <p><strong>{t("entrepreneur.form.website")}:</strong> {o.website || t("common.infoNA")}</p>
        </Card>
      </div>
    </div>
  );
}
