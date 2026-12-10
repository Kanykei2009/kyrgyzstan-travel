"use client";
import { useMemo } from "react";
import { useLocale } from "next-intl";
import type { RegionSlug } from "@/types";
import { KgMap } from "@/components/maps/map";
import { buildMapItems } from "@/lib/maps/items";

export function DestinationMap({ slug, region }: { slug: string; region: RegionSlug }) {
  const locale = useLocale();
  const items = useMemo(() => buildMapItems(locale, { region }), [locale, region]);
  return <KgMap items={items} focusId={slug} highlightRegion={region} />;
}
