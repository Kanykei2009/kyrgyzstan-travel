"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { BusinessType, DemoUser, Price, RegionSlug, Role, Season } from "@/types";
import { uid } from "@/lib/utils";
import { addDays, changePriceAmount, confirmPrice } from "@/lib/prices/verification";

/**
 * DEMO MODE client state, persisted in localStorage under "kt-demo-v1".
 * Nothing here is sent to a server. Replace with Supabase tables when connecting a backend.
 */

export type FavoriteKind = "destination" | "business" | "region";
export interface Favorite { id: string; kind: FavoriteKind; addedAt: string; }
export interface Trip { id: string; name: string; startDate?: string; notes: string; stops: string[]; createdAt: string; source: "manual" | "ai"; }
export interface MyReview { id: string; targetId: string; rating: 1 | 2 | 3 | 4 | 5; text: string; date: string; }
export interface Activity { id: string; type: string; label: string; at: string; }
export type ModerationStatus = "pending" | "approved" | "rejected" | "needs_changes";
export interface ModerationLogEntry { id: string; at: string; status: ModerationStatus; by: string; note?: string; }
export interface PriceHistoryEntry { id: string; priceId: string; at: string; action: "created" | "changed" | "confirmed"; amount: number; by: string; note?: string; }
export interface OwnedBusiness {
  id: string; ownerId: string; ownerName: string;
  name: string; type: BusinessType; description: string; region: RegionSlug; city: string; address: string;
  lat?: number; lng?: number; phone: string; email: string; website: string; social: string; hours: string;
  priceMin: number; priceMax: number; services: string[]; seasons: Season[]; photos: string[];
  status: ModerationStatus; moderationNote?: string; submittedAt: string; updatedAt: string;
  /** Mirrors the `moderation_requests` table: every status change with who made it. Optional for data saved before v2. */
  moderationLog?: ModerationLogEntry[];
  prices: Price[]; priceHistory: PriceHistoryEntry[];
  views: number[]; // last 7 days, demo statistics
  reviewReplies: Record<string, string>;
}

export type NewBusinessInput = Omit<OwnedBusiness, "id" | "ownerId" | "ownerName" | "status" | "submittedAt" | "updatedAt" | "prices" | "priceHistory" | "views" | "reviewReplies" | "moderationNote" | "moderationLog">;

interface State {
  user: DemoUser | null;
  onboarded: boolean;
  favorites: Favorite[];
  trips: Trip[];
  myReviews: MyReview[];
  activity: Activity[];
  owned: OwnedBusiness[];
  // actions
  setOnboarded: () => void;
  signIn: (u: Omit<DemoUser, "id" | "createdAt"> & { id?: string }) => void;
  signOut: () => void;
  switchRole: (role: Role) => void;
  updateProfile: (p: Partial<Pick<DemoUser, "name" | "country" | "email">>) => void;
  toggleFavorite: (id: string, kind: FavoriteKind, label?: string) => void;
  isFavorite: (id: string) => boolean;
  addTrip: (t: Omit<Trip, "id" | "createdAt">) => string;
  updateTrip: (id: string, patch: Partial<Trip>) => void;
  removeTrip: (id: string) => void;
  addReview: (r: Omit<MyReview, "id" | "date">) => void;
  log: (type: string, label: string) => void;
  submitBusiness: (b: NewBusinessInput) => string;
  updateBusiness: (id: string, patch: Partial<NewBusinessInput>) => void;
  moderate: (id: string, status: ModerationStatus, note?: string) => void;
  changePrice: (bizId: string, priceId: string, amount: number) => void;
  confirmPrices: (bizId: string, verifiedAt?: string) => void;
  replyToReview: (bizId: string, reviewId: string, text: string) => void;
  resetDemo: () => void;
}

const now = () => new Date().toISOString();

/**
 * Same rules as the Supabase RLS policies (supabase/migrations/0001_init.sql):
 * an owner manages only their own listings, administrators may act on any listing,
 * tourists and guests may change nothing.
 */
export function canManageBusiness(user: DemoUser | null, biz: Pick<OwnedBusiness, "ownerId">) {
  if (!user) return false;
  return user.role === "admin" || (user.role === "entrepreneur" && biz.ownerId === user.id);
}

function seedPrice(bizId: string, i: number, label: string, amount: number, daysAgo: number, priceType: Price["priceType"]): Price {
  const verifiedAt = addDays(now(), -daysAgo);
  return { id: `${bizId}-p${i}`, label: { en: label }, amount, currency: "KGS", priceType, lastVerifiedAt: verifiedAt, nextVerificationAt: addDays(verifiedAt, 90), verificationStatus: "verified", verifiedBy: "owner" };
}

/** Sandbox data for a new demo entrepreneur: one listing with expired prices, one current. */
export function seedEntrepreneur(user: DemoUser): OwnedBusiness[] {
  const base = { ownerId: user.id, ownerName: user.name, phone: "", email: user.email, website: "", social: "", photos: [], reviewReplies: {}, moderationNote: undefined };
  const a = `own_${uid("a")}`;
  const b = `own_${uid("b")}`;
  return [
    {
      ...base, id: a, name: "Demo Lakeside Guest House", type: "guesthouse", description: "Sample listing created for your demo account.", region: "issyk-kul", city: "Cholpon-Ata",
      address: "Information not available", lat: 42.65, lng: 77.08, hours: "24/7", priceMin: 2500, priceMax: 4500, services: ["wifi", "breakfast", "parking"], seasons: ["summer", "autumn"],
      status: "approved", submittedAt: addDays(now(), -200), updatedAt: addDays(now(), -120),
      prices: [seedPrice(a, 0, "Double room, per night", 2500, 120, "per_night"), seedPrice(a, 1, "Family room, per night", 4500, 120, "per_night")],
      priceHistory: [{ id: uid("h"), priceId: `${a}-p0`, at: addDays(now(), -120), action: "confirmed", amount: 2500, by: user.name }],
      views: [34, 41, 28, 52, 47, 60, 55],
    },
    {
      ...base, id: b, name: "Demo Mountain Café", type: "cafe", description: "Sample café listing for your demo account.", region: "chuy", city: "Ala-Archa gorge",
      address: "Information not available", lat: 42.6, lng: 74.49, hours: "10:00–20:00", priceMin: 400, priceMax: 1200, services: ["terrace", "vegetarian"], seasons: ["spring", "summer", "autumn", "winter"],
      status: "approved", submittedAt: addDays(now(), -90), updatedAt: addDays(now(), -20),
      prices: [seedPrice(b, 0, "Average check, lunch", 600, 20, "avg_check"), seedPrice(b, 1, "Average check, dinner", 1100, 80, "avg_check")],
      priceHistory: [{ id: uid("h"), priceId: `${b}-p0`, at: addDays(now(), -20), action: "confirmed", amount: 600, by: user.name }],
      views: [12, 18, 15, 22, 19, 25, 30],
    },
  ];
}

/** Submissions from other (fictional) demo entrepreneurs so the moderation queue is not empty. */
function seedQueue(): OwnedBusiness[] {
  const mk = (id: string, name: string, type: BusinessType, region: RegionSlug, city: string, desc: string): OwnedBusiness => ({
    id, ownerId: "demo-other", ownerName: "Demo entrepreneur", name, type, description: desc, region, city, address: "Information not available",
    phone: "", email: "", website: "", social: "", hours: "", priceMin: 1500, priceMax: 3000, services: [], seasons: ["summer"], photos: [],
    status: "pending", submittedAt: addDays(now(), -2), updatedAt: addDays(now(), -2), prices: [], priceHistory: [], views: [0, 0, 0, 0, 0, 0, 0], reviewReplies: {},
  });
  return [
    mk("queue_1", "Demo Kel-Suu Expedition", "tour-company", "naryn", "Naryn", "Three-day jeep trips to Kel-Suu (demo submission)."),
    mk("queue_2", "Demo Talas Bean Kitchen", "restaurant", "talas", "Talas", "Family restaurant with bean dishes (demo submission)."),
  ];
}

const initial = { user: null, onboarded: false, favorites: [], trips: [], myReviews: [], activity: [], owned: seedQueue() };

export const useApp = create<State>()(
  persist(
    (set, get) => ({
      ...initial,
      setOnboarded: () => set({ onboarded: true }),
      signIn: (u) => {
        const user: DemoUser = { id: u.id ?? uid("user"), name: u.name, email: u.email, country: u.country, role: u.role, createdAt: now() };
        const owned = get().owned;
        const needsSeed = user.role === "entrepreneur" && !owned.some((b) => b.ownerId === user.id);
        set({ user, onboarded: true, owned: needsSeed ? [...seedEntrepreneur(user), ...owned] : owned });
        get().log("auth", `Signed in as ${user.role}`);
      },
      signOut: () => { get().log("auth", "Signed out"); set({ user: null }); },
      switchRole: (role) => {
        const u = get().user;
        if (!u) return;
        const user = { ...u, role };
        const needsSeed = role === "entrepreneur" && !get().owned.some((b) => b.ownerId === u.id);
        set({ user, owned: needsSeed ? [...seedEntrepreneur(user), ...get().owned] : get().owned });
        get().log("auth", `Role changed to ${role}`);
      },
      updateProfile: (p) => { const u = get().user; if (u) set({ user: { ...u, ...p } }); },
      toggleFavorite: (id, kind, label) => {
        const exists = get().favorites.some((f) => f.id === id);
        set({ favorites: exists ? get().favorites.filter((f) => f.id !== id) : [...get().favorites, { id, kind, addedAt: now() }] });
        get().log("favorite", `${exists ? "Removed" : "Added"} ${label ?? id}`);
      },
      isFavorite: (id) => get().favorites.some((f) => f.id === id),
      addTrip: (t) => { const id = uid("trip"); set({ trips: [{ ...t, id, createdAt: now() }, ...get().trips] }); get().log("trip", `Created trip “${t.name}”`); return id; },
      updateTrip: (id, patch) => set({ trips: get().trips.map((t) => (t.id === id ? { ...t, ...patch } : t)) }),
      removeTrip: (id) => set({ trips: get().trips.filter((t) => t.id !== id) }),
      addReview: (r) => { set({ myReviews: [{ ...r, id: uid("rev"), date: now() }, ...get().myReviews] }); get().log("review", `Reviewed ${r.targetId}`); },
      log: (type, label) => set({ activity: [{ id: uid("act"), type, label, at: now() }, ...get().activity].slice(0, 100) }),
      submitBusiness: (b) => {
        const u = get().user;
        if (!u || u.role !== "entrepreneur") throw new Error("Only entrepreneurs can submit a business");
        const id = `own_${uid("biz")}`;
        const ptype: Price["priceType"] = ["restaurant", "cafe"].includes(b.type) ? "avg_check" : ["tour-company", "excursion"].includes(b.type) ? "per_tour" : "per_night";
        const prices: Price[] = [b.priceMin, b.priceMax].map((amount, i) => ({ id: `${id}-p${i}`, label: i ? { en: "Maximum price", ru: "Максимальная цена" } : { en: "Minimum price", ru: "Минимальная цена" }, amount, currency: "KGS", priceType: ptype, lastVerifiedAt: null, nextVerificationAt: null, verificationStatus: "pending_confirmation", verifiedBy: null }));
        const biz: OwnedBusiness = { ...b, id, ownerId: u.id, ownerName: u.name, status: "pending", submittedAt: now(), updatedAt: now(), prices, priceHistory: prices.map((p) => ({ id: uid("h"), priceId: p.id, at: now(), action: "created" as const, amount: p.amount, by: u.name })), views: [0, 0, 0, 0, 0, 0, 0], reviewReplies: {}, moderationLog: [{ id: uid("m"), at: now(), status: "pending", by: u.name }] };
        set({ owned: [biz, ...get().owned] });
        get().log("business", `Submitted “${b.name}” for moderation`);
        return id;
      },
      updateBusiness: (id, patch) => {
        const u = get().user;
        set({ owned: get().owned.map((b) => {
          if (b.id !== id || !canManageBusiness(u, b)) return b;
          // A listing that was rejected or sent back for changes goes back to the moderation queue after an edit.
          const resubmit = u?.role !== "admin" && (b.status === "needs_changes" || b.status === "rejected");
          return resubmit
            ? { ...b, ...patch, updatedAt: now(), status: "pending" as const, moderationLog: [{ id: uid("m"), at: now(), status: "pending" as const, by: u!.name, note: "resubmitted" }, ...(b.moderationLog ?? [])] }
            : { ...b, ...patch, updatedAt: now() };
        }) });
      },
      moderate: (id, status, note) => {
        const u = get().user;
        if (u?.role !== "admin") return; // moderation is for administrators only
        set({ owned: get().owned.map((b) => (b.id === id ? { ...b, status, moderationNote: note, updatedAt: now(), moderationLog: [{ id: uid("m"), at: now(), status, by: u.name, note }, ...(b.moderationLog ?? [])] } : b)) });
        get().log("moderation", `${status} → ${id}`);
      },
      changePrice: (bizId, priceId, amount) => {
        const u = get().user;
        set({ owned: get().owned.map((b) => b.id !== bizId || !canManageBusiness(u, b) ? b : { ...b, updatedAt: now(), prices: b.prices.map((p) => (p.id === priceId ? changePriceAmount(p, amount) : p)), priceHistory: [{ id: uid("h"), priceId, at: now(), action: "changed" as const, amount, by: u?.name ?? "?" }, ...b.priceHistory] }) });
      },
      confirmPrices: (bizId, verifiedAt) => {
        const u = get().user;
        const by = u?.role === "admin" ? "moderator" : "owner";
        set({ owned: get().owned.map((b) => b.id !== bizId || !canManageBusiness(u, b) ? b : { ...b, updatedAt: now(), prices: b.prices.map((p) => confirmPrice(p, by, new Date(), verifiedAt)), priceHistory: [...b.prices.map((p) => ({ id: uid("h"), priceId: p.id, at: now(), action: "confirmed" as const, amount: p.amount, by: u?.name ?? "?", note: [by === "moderator" ? "moderator" : "", verifiedAt ? `checked on ${verifiedAt.slice(0, 10)}` : ""].filter(Boolean).join(", ") || undefined })), ...b.priceHistory] }) });
        get().log("prices", `Confirmed prices for ${bizId}`);
      },
      replyToReview: (bizId, reviewId, text) => set({ owned: get().owned.map((b) => (b.id === bizId && canManageBusiness(get().user, b) ? { ...b, reviewReplies: { ...b.reviewReplies, [reviewId]: text } } : b)) }),
      resetDemo: () => set({ ...initial, owned: seedQueue() }),
    }),
    { name: "kt-demo-v1", storage: createJSONStorage(() => localStorage), version: 1 },
  ),
);
