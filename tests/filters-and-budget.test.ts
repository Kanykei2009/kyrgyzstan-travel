import { describe, expect, it } from "vitest";
import { businesses } from "@/data/businesses";
import { filterBusinesses } from "@/lib/filters/business";
import { calcBudget } from "@/lib/planner/budget";
import { registerSchema, businessSchema } from "@/lib/validation/schemas";

describe("business catalog filters", () => {
  it("all demo businesses are flagged as demo and carry no invented phone numbers", () => {
    for (const b of businesses) {
      expect(b.isDemo).toBe(true);
      expect((b as { phone?: string }).phone ?? "").toBe("");
    }
  });
  it("filters by region and type", () => {
    const r = filterBusinesses(businesses, { region: "issyk-kul", types: ["hotel"] });
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((b) => b.region === "issyk-kul" && b.type === "hotel")).toBe(true);
  });
  it("price range filter keeps overlapping ranges", () => {
    const r = filterBusinesses(businesses, { minPrice: 2000, maxPrice: 4000 });
    expect(r.every((b) => b.priceTo >= 2000 && b.priceFrom <= 4000)).toBe(true);
  });
  it("sorts cheapest / most expensive / highest rated", () => {
    const cheap = filterBusinesses(businesses, {}, "cheapest");
    for (let i = 1; i < cheap.length; i++) expect(cheap[i].priceFrom).toBeGreaterThanOrEqual(cheap[i - 1].priceFrom);
    const exp = filterBusinesses(businesses, {}, "expensive");
    for (let i = 1; i < exp.length; i++) expect(exp[i].priceTo).toBeLessThanOrEqual(exp[i - 1].priceTo);
    const rated = filterBusinesses(businesses, {}, "rated");
    for (let i = 1; i < rated.length; i++) expect(rated[i].rating).toBeLessThanOrEqual(rated[i - 1].rating);
  });
  it("does not mutate the source list", () => {
    const before = businesses.map((b) => b.id).join();
    filterBusinesses(businesses, {}, "cheapest");
    expect(businesses.map((b) => b.id).join()).toBe(before);
  });
});

describe("budget calculator", () => {
  it("one room per two people, food for nights + 1 days", () => {
    const b = calcBudget({ nights: 3, people: 3, room: 2000, food: 1000, transport: 5000, activities: 2000, other: 1000 });
    expect(b.accommodation).toBe(3 * 2000 * 2);
    expect(b.food).toBe(1000 * 3 * 4);
    expect(b.total).toBe(12000 + 12000 + 8000);
    expect(b.perPerson).toBe(Math.round(32000 / 3));
  });
});

describe("form validation", () => {
  const base = { name: "Aida", email: "aida@example.com", password: "secret123", confirmPassword: "secret123", country: "KG", role: "tourist" as const, terms: true };
  it("accepts a valid registration", () => expect(registerSchema.safeParse(base).success).toBe(true));
  it("rejects mismatched passwords, weak passwords and unaccepted terms", () => {
    expect(registerSchema.safeParse({ ...base, confirmPassword: "other123" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, password: "abcdefgh", confirmPassword: "abcdefgh" }).success).toBe(false);
    expect(registerSchema.safeParse({ ...base, terms: false }).success).toBe(false);
  });
  it("business form rejects coordinates outside Kyrgyzstan and max < min price", () => {
    const biz = { name: "Test", type: "hotel", description: "A long enough description here.", region: "naryn", city: "Naryn", address: "Street 1",
      lat: "", lng: "", phone: "", email: "", website: "", social: "", hours: "", priceMin: 1000, priceMax: 2000, services: [], seasons: ["summer"] };
    expect(businessSchema.safeParse(biz).success).toBe(true);
    expect(businessSchema.safeParse({ ...biz, lat: 55 }).success).toBe(false);
    expect(businessSchema.safeParse({ ...biz, priceMax: 500 }).success).toBe(false);
  });
});
