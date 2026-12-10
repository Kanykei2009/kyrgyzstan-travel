"use client";
import dynamic from "next/dynamic";
import type { MapViewProps } from "./map-view";

// Leaflet touches `window`, so the map is client-only.
const MapView = dynamic(() => import("./map-view"), {
  ssr: false,
  loading: () => <div className="grid h-full w-full animate-pulse place-items-center bg-sky/20 text-sm text-navy/50">Loading map…</div>,
});

export function KgMap(props: MapViewProps) {
  return <MapView {...props} />;
}
