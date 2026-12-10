/**
 * Weather and road conditions are separate data sources to be connected later
 * (e.g. a weather API and official road-status feeds). Nothing is fetched in DEMO MODE,
 * and the UI states that forecasts and availability are not real-time.
 */
export interface WeatherProvider {
  forecast(lat: number, lon: number): Promise<{ date: string; tempC: number; summary: string }[]>;
}
export interface RoadStatusProvider {
  status(routeId: string): Promise<{ open: boolean; note?: string; checkedAt: string }>;
}
export const weatherProvider: WeatherProvider | null = null;
export const roadStatusProvider: RoadStatusProvider | null = null;
