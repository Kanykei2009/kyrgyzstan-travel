import { describe, expect, it } from "vitest";
import { DEMO_USD_RATE, DemoAIService, answer, parseQuery } from "@/lib/ai/demo-engine";
import { destinations } from "@/data/destinations";
import { businesses } from "@/data/businesses";

describe("demo AI query parsing", () => {
  it("parses a Russian request: region, budget, days, travelers, season", () => {
    const p = parseQuery("Хочу поехать на Иссык-Куль летом на 3 дня вдвоём, бюджет 30000 сом");
    expect(p).toMatchObject({ destination: "issyk-kul", days: 3, travelers: 2, season: "summer", budget: 30000 });
  });
  it("parses an English request with a USD budget", () => {
    const p = parseQuery("5 days in Naryn in autumn for 3 people, $500");
    expect(p).toMatchObject({ destination: "naryn", days: 5, travelers: 3, season: "autumn", budget: 500 * DEMO_USD_RATE });
  });
  it("'from Bishkek' is a start point, not the Chüy destination", () => {
    const p = parseQuery("weekend trip from Bishkek");
    expect(p.start).toBe("Bishkek");
    expect(p.destination).toBeUndefined();
    expect(p.days).toBe(2);
  });
});

describe("demo AI answers", () => {
  it("is honest that it is a demo, and only recommends places from the platform data", () => {
    const r = answer("Куда поехать на Иссык-Куль летом на 3 дня?", {}, "ru");
    expect(r.source).toBe("demo");
    expect(r.lang).toBe("ru");
    expect(r.warnings[0]).toMatch(/DEMO/);
    expect(r.places.length).toBeGreaterThan(0);
    const destIds = new Set(destinations.map((d) => d.slug));
    const bizIds = new Set(businesses.map((b) => b.id));
    for (const p of r.places) expect(p.kind === "destination" ? destIds.has(p.id) : bizIds.has(p.id)).toBe(true);
  });
  it("produces a budget for the requested trip and checks it against the user's budget", () => {
    const r = answer("3 days Issyk-Kul summer for 2 people, budget 1000 som", {}, "en");
    expect(r.budget?.days).toBe(3);
    expect(r.budget?.travelers).toBe(2);
    expect(r.budget?.fits).toBe(false);
  });
  it("warns that it cannot check live weather or book", () => {
    const r = answer("What's the weather in Karakol tomorrow?", {}, "en");
    expect(r.warnings.join(" ")).toMatch(/live weather/i);
  });
  it("assumes the current season when none is given and says so", () => {
    const r = answer("Something nice for a family", {}, "en");
    expect(r.warnings.some((w) => /No season given/.test(w))).toBe(true);
  });
  it("service reports it is not a live model", async () => {
    const s = new DemoAIService();
    expect(s.isLive).toBe(false);
    const r = await s.chat([{ role: "user", content: "Naryn in summer" }], {}, "en");
    expect(r.source).toBe("demo");
  });
});
