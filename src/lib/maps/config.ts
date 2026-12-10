import type { MapCategory } from "@/types";

export const KG_CENTER: [number, number] = [41.3, 74.6];
export const KG_BOUNDS: [[number, number], [number, number]] = [[39.0, 69.0], [43.4, 80.5]];

/** OpenStreetMap standard tiles. For production traffic use a commercial/self-hosted tile service (OSM tile usage policy). */
export const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
export const BOUNDARY_ATTRIBUTION = 'Region boundaries: <a href="https://www.geoboundaries.org">geoBoundaries</a> (ODbL, © OSM contributors), simplified — not official';

export const categoryColors: Record<MapCategory, string> = {
  attractions: "#E4572E", hotels: "#123047", hostels: "#6C5CE7", restaurants: "#D35400", cafes: "#B7791F",
  museums: "#8E44AD", nature: "#18B7B0", recreation: "#2A8FC9", tours: "#2F855A",
};
export const mapCategories = Object.keys(categoryColors) as MapCategory[];
