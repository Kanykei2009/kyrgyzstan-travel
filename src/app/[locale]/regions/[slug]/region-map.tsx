"use client";
import { useMemo } from "react";
import { useLocale } from "next-intl";
import type { RegionSlug } from "@/types";
import { KgMap } from "@/components/maps/map";
import { buildMapItems } from "@/lib/maps/items";

export function RegionMap({ region, bounds }: { region: RegionSlug; bounds: [[number, number], [number, number]] }) {
  const locale = useLocale();
  const items = useMemo(() => buildMapItems(locale, { region }), [locale, region]);
  return <KgMap items={items} highlightRegion={region} bounds={bounds} />;
}
