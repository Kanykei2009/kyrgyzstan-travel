"use client";
import { useEffect, useMemo, useState } from "react";
import { MapContainer, TileLayer, GeoJSON, Marker, Popup, Tooltip, useMap } from "react-leaflet";
import L, { type LatLngBoundsExpression, type PathOptions } from "leaflet";
import type { Feature, FeatureCollection } from "geojson";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { RegionSlug } from "@/types";
import type { MapItem } from "@/lib/maps/items";
import { BOUNDARY_ATTRIBUTION, KG_BOUNDS, TILE_ATTRIBUTION, TILE_URL, categoryColors } from "@/lib/maps/config";
import { regions } from "@/data/regions";
import { ltx } from "@/lib/i18n/content";

const glyph: Record<string, string> = { attractions: "★", hotels: "H", hostels: "B", restaurants: "R", cafes: "C", museums: "M", nature: "▲", recreation: "≈", tours: "T" };

function pin(category: string, active: boolean) {
  const size = active ? 34 : 26;
  return L.divIcon({
    className: "",
    html: `<div class="kt-pin" style="width:${size}px;height:${size}px;background:${categoryColors[category as keyof typeof categoryColors]};${active ? "outline:4px solid rgba(24,183,176,.45)" : ""}">${glyph[category] ?? "•"}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function Controller({ bounds, focus }: { bounds?: LatLngBoundsExpression; focus?: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    if (focus) map.flyTo(focus, 11, { duration: 0.8 });
    else if (bounds) map.flyToBounds(bounds, { padding: [20, 20], duration: 0.8 });
  }, [map, bounds, focus]);
  return null;
}

export interface MapViewProps {
  items: MapItem[];
  showRegions?: boolean;
  highlightRegion?: RegionSlug;
  focusId?: string;
  bounds?: LatLngBoundsExpression;
  className?: string;
  scrollZoom?: boolean;
  onSelect?: (id: string) => void;
}

export default function MapView({ items, showRegions = true, highlightRegion, focusId, bounds, className, scrollZoom = false, onSelect }: MapViewProps) {
  const locale = useLocale();
  const t = useTranslations("map");
  const tc = useTranslations("common");
  const router = useRouter();
  const [geo, setGeo] = useState<FeatureCollection | null>(null);

  useEffect(() => {
    if (!showRegions) return;
    fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/geojson/kyrgyzstan-regions.geojson`).then((r) => r.json()).then(setGeo).catch(() => setGeo(null));
  }, [showRegions]);

  const focus = useMemo(() => items.find((i) => i.id === focusId)?.coords, [items, focusId]);
  const accent = (id: string) => regions.find((r) => r.slug === id)?.accent ?? "#18B7B0";

  const style = (f?: Feature): PathOptions => {
    const id = f?.properties?.id as RegionSlug;
    const on = !highlightRegion || highlightRegion === id;
    return { color: "#123047", weight: highlightRegion === id ? 2.5 : 1, fillColor: accent(id), fillOpacity: on ? 0.22 : 0.05, opacity: on ? 0.8 : 0.3 };
  };

  return (
    <MapContainer bounds={KG_BOUNDS} maxBounds={[[37.5, 66.5], [45, 83]]} minZoom={5} scrollWheelZoom={scrollZoom} className={className} style={{ height: "100%", width: "100%" }} attributionControl>
      <TileLayer url={TILE_URL} attribution={`${TILE_ATTRIBUTION} · ${BOUNDARY_ATTRIBUTION}`} />
      {geo && (
        <GeoJSON
          key={highlightRegion ?? "all"}
          data={geo}
          style={style}
          onEachFeature={(f, layer) => {
            const id = f.properties?.id as RegionSlug;
            const r = regions.find((x) => x.slug === id);
            layer.bindTooltip(`<strong>${r ? ltx(r.name, locale) : id}</strong><br/><span style="opacity:.7">${t("openRegion")} →</span>`, { sticky: true, direction: "top" });
            layer.on({
              mouseover: (e) => e.target.setStyle({ fillOpacity: 0.4, weight: 2 }),
              mouseout: (e) => e.target.setStyle(style(f)),
              click: () => router.push(`/regions/${id}`),
            });
          }}
        />
      )}
      {items.map((i) => (
        <Marker key={i.id} position={i.coords} icon={pin(i.category, i.id === focusId)} eventHandlers={{ click: () => onSelect?.(i.id) }}>
          <Tooltip direction="top" offset={[0, -10]}>{i.name}</Tooltip>
          <Popup>
            <div dir={locale === "ar" ? "rtl" : "ltr"} className="p-4">
              <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: categoryColors[i.category] }}>{t(`categories.${i.category}`)}{i.demo ? ` · ${tc("demoData")}` : ""}</p>
              <p className="mt-1 text-base font-extrabold text-navy">{i.name}</p>
              <p className="text-xs text-navy/60">{i.subtitle}</p>
              <p className="mt-1 text-[11px] text-navy/40">{tc("approxCoords")}: {i.coords[0].toFixed(3)}, {i.coords[1].toFixed(3)}</p>
              <button onClick={() => router.push(i.href)} className="mt-3 inline-flex h-9 items-center rounded-full bg-turquoise px-4 text-xs font-bold text-white hover:bg-turquoise-dark cursor-pointer">{tc("details")} →</button>
            </div>
          </Popup>
        </Marker>
      ))}
      <Controller bounds={bounds} focus={focus} />
    </MapContainer>
  );
}
