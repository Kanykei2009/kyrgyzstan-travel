"use client";
import { BadgeCheck, Clock, FlaskConical, PenLine, TriangleAlert, Languages } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Price } from "@/types";
import { getPriceStatus, type PriceStatus } from "@/lib/prices/verification";
import { Badge } from "@/components/ui/primitives";

export function PriceStatusBadge({ price, status: given }: { price?: Price; status?: PriceStatus }) {
  const t = useTranslations("price");
  const status = given ?? (price ? getPriceStatus(price) : "demo");
  const map = {
    demo: { tone: "demo" as const, Icon: FlaskConical },
    recently_verified: { tone: "ok" as const, Icon: BadgeCheck },
    needs_verification: { tone: "warn" as const, Icon: TriangleAlert },
    pending_confirmation: { tone: "info" as const, Icon: Clock },
  }[status];
  return <Badge tone={map.tone} title={t("rule")}><map.Icon className="size-3.5" />{t(status)}</Badge>;
}

export function DemoBadge({ label }: { label?: string }) {
  const t = useTranslations("common");
  return <Badge tone="demo"><FlaskConical className="size-3.5" />{label ?? t("demoData")}</Badge>;
}

export function EditorialBadge() {
  const t = useTranslations("common");
  return <Badge tone="warn" title={t("editorialHint")}><PenLine className="size-3.5" />{t("editorial")}</Badge>;
}

export function FallbackNote({ show }: { show: boolean }) {
  const t = useTranslations("common");
  if (!show) return null;
  return <span className="inline-flex items-center gap-1 text-[11px] font-medium text-navy/50"><Languages className="size-3" />{t("fallback")}</span>;
}
