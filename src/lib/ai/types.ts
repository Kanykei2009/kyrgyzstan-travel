import type { RegionSlug, Season } from "@/types";

export type TravelType =
  | "adventure" | "nature" | "family" | "romantic" | "cultural" | "historical" | "relaxation" | "budget" | "luxury";

export interface TripPreferences {
  start?: string;
  destination?: RegionSlug;
  budget?: number; // KGS, total for the group
  travelers?: number;
  days?: number;
  season?: Season;
  travelType?: TravelType;
  interests?: string[];
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AIPlaceRef {
  kind: "destination" | "business";
  id: string;
}

export interface BudgetLine { key: "transport" | "accommodation" | "food" | "activities" | "other"; amount: number; }

export interface AIResponse {
  lang: "ru" | "en";
  intro: string;
  sections: { title: string; bullets: string[] }[];
  places: AIPlaceRef[];
  itinerary?: { day: number; title: string; stops: string[] }[];
  budget?: { total: number; perPerson: number; travelers: number; days: number; lines: BudgetLine[]; userBudget?: number; fits?: boolean };
  warnings: string[];
  followUps: string[];
  prefs: TripPreferences;
  /** Which engine produced the answer. "demo" = local rule-based engine, no external AI. */
  source: "demo" | "llm";
}

/**
 * Contract for any assistant implementation. The DEMO engine implements it locally;
 * a production implementation would call an LLM server-side (API route), grounded on the
 * platform database via tool calls, and must keep the same honest-answer rules.
 */
export interface AIService {
  readonly name: string;
  readonly isLive: boolean;
  chat(messages: ChatMessage[], prefs?: TripPreferences, uiLocale?: string): Promise<AIResponse>;
}
