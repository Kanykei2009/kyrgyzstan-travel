// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { useApp, canManageBusiness, type NewBusinessInput } from "@/store/app-store";
import { publicListings, hasCoords } from "@/lib/business/public-listings";
import { getPriceStatus } from "@/lib/prices/verification";
import { filterBusinesses } from "@/lib/filters/business";

const input: NewBusinessInput = {
  name: "Test Yurt Camp", type: "yurt-camp", description: "A test yurt camp used only in unit tests.", region: "naryn", city: "Kochkor",
  address: "", lat: 41.03, lng: 75.1, phone: "", email: "", website: "", social: "", hours: "", priceMin: 2000, priceMax: 3500,
  services: ["kids"], seasons: ["summer"], photos: [],
};

const signInAs = (role: "tourist" | "entrepreneur" | "admin", id: string = role) =>
  useApp.getState().signIn({ id, name: `Demo ${role}`, email: `${role}@example.com`, country: "KG", role });

beforeEach(() => {
  localStorage.clear();
  useApp.getState().resetDemo();
  useApp.setState({ user: null });
});

describe("entrepreneur → moderation → public catalog", () => {
  it("a new organisation starts as PENDING MODERATION with unconfirmed prices and is not public", () => {
    signInAs("entrepreneur", "owner-1");
    const id = useApp.getState().submitBusiness(input);
    const biz = useApp.getState().owned.find((b) => b.id === id)!;
    expect(biz.status).toBe("pending");
    expect(biz.moderationLog?.[0].status).toBe("pending");
    expect(biz.prices.every((p) => getPriceStatus(p) === "pending_confirmation")).toBe(true);
    expect(publicListings(useApp.getState().owned).some((b) => b.id === id)).toBe(false);
  });

  it("only an administrator can moderate", () => {
    signInAs("entrepreneur", "owner-1");
    const id = useApp.getState().submitBusiness(input);
    useApp.getState().moderate(id, "approved");
    expect(useApp.getState().owned.find((b) => b.id === id)!.status).toBe("pending");

    signInAs("admin", "admin-1");
    useApp.getState().moderate(id, "approved", "Looks good");
    const biz = useApp.getState().owned.find((b) => b.id === id)!;
    expect(biz.status).toBe("approved");
    expect(biz.moderationLog?.map((e) => e.status)).toEqual(["approved", "pending"]);
  });

  it("an approved organisation appears in the catalog without invented ratings", () => {
    signInAs("entrepreneur", "owner-1");
    const id = useApp.getState().submitBusiness(input);
    signInAs("admin", "admin-1");
    useApp.getState().moderate(id, "approved");
    const pub = publicListings(useApp.getState().owned).find((b) => b.id === id)!;
    expect(pub.source).toBe("user");
    expect(pub.rating).toBe(0);
    expect(pub.reviewCount).toBe(0);
    expect(pub.family).toBe(true);
    expect(hasCoords(pub)).toBe(true);
    expect(filterBusinesses([pub], { region: "naryn", types: ["yurt-camp"], maxPrice: 2500 }).map((b) => b.id)).toEqual([id]);
  });

  it("editing a listing sent back for changes returns it to the moderation queue", () => {
    signInAs("entrepreneur", "owner-1");
    const id = useApp.getState().submitBusiness(input);
    signInAs("admin", "admin-1");
    useApp.getState().moderate(id, "needs_changes", "Add photos");
    signInAs("entrepreneur", "owner-1");
    useApp.getState().updateBusiness(id, { description: "Updated description with more details." });
    const biz = useApp.getState().owned.find((b) => b.id === id)!;
    expect(biz.status).toBe("pending");
    expect(biz.moderationLog?.[0].note).toBe("resubmitted");
  });
});

describe("ownership rules (same as Supabase RLS)", () => {
  it("tourists and other entrepreneurs cannot change someone else's organisation", () => {
    signInAs("entrepreneur", "owner-1");
    const id = useApp.getState().submitBusiness(input);
    const before = useApp.getState().owned.find((b) => b.id === id)!;

    signInAs("tourist", "tourist-1");
    useApp.getState().updateBusiness(id, { name: "Hacked" });
    useApp.getState().changePrice(id, before.prices[0].id, 1);
    signInAs("entrepreneur", "owner-2");
    useApp.getState().updateBusiness(id, { name: "Hacked" });
    useApp.getState().confirmPrices(id);

    const after = useApp.getState().owned.find((b) => b.id === id)!;
    expect(after.name).toBe("Test Yurt Camp");
    expect(after.prices[0].amount).toBe(2000);
    expect(after.prices[0].verificationStatus).toBe("pending_confirmation");
  });

  it("tourists cannot submit organisations", () => {
    signInAs("tourist", "tourist-1");
    expect(() => useApp.getState().submitBusiness(input)).toThrow();
  });

  it("canManageBusiness mirrors the policy", () => {
    const biz = { ownerId: "owner-1" };
    expect(canManageBusiness(null, biz)).toBe(false);
    expect(canManageBusiness({ id: "owner-1", role: "entrepreneur" } as never, biz)).toBe(true);
    expect(canManageBusiness({ id: "owner-2", role: "entrepreneur" } as never, biz)).toBe(false);
    expect(canManageBusiness({ id: "owner-1", role: "tourist" } as never, biz)).toBe(false);
    expect(canManageBusiness({ id: "x", role: "admin" } as never, biz)).toBe(true);
  });
});

describe("price confirmation flow", () => {
  it("owner edits a price → awaiting confirmation; confirming records history and resets the 90-day clock", () => {
    signInAs("entrepreneur", "owner-1");
    const seeded = useApp.getState().owned.find((b) => b.ownerId === "owner-1" && b.prices.some((p) => getPriceStatus(p) === "needs_verification"))!;
    expect(seeded).toBeDefined();
    const pid = seeded.prices[0].id;
    useApp.getState().changePrice(seeded.id, pid, 2700);
    let biz = useApp.getState().owned.find((b) => b.id === seeded.id)!;
    expect(getPriceStatus(biz.prices[0])).toBe("pending_confirmation");
    expect(biz.priceHistory[0]).toMatchObject({ action: "changed", amount: 2700 });

    useApp.getState().confirmPrices(seeded.id);
    biz = useApp.getState().owned.find((b) => b.id === seeded.id)!;
    expect(biz.prices.every((p) => getPriceStatus(p) === "recently_verified")).toBe(true);
    expect(biz.prices[0].verifiedBy).toBe("owner");
    expect(biz.priceHistory.filter((h) => h.action === "confirmed").length).toBeGreaterThanOrEqual(2);
  });

  it("a moderator confirmation is recorded as moderator", () => {
    signInAs("entrepreneur", "owner-1");
    const seeded = useApp.getState().owned.find((b) => b.ownerId === "owner-1")!;
    signInAs("admin", "admin-1");
    useApp.getState().confirmPrices(seeded.id);
    const biz = useApp.getState().owned.find((b) => b.id === seeded.id)!;
    expect(biz.prices.every((p) => p.verifiedBy === "moderator")).toBe(true);
    expect(biz.priceHistory[0].note).toContain("moderator");
  });
});
