import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { locales, rtlLocales } from "@/i18n/routing";
import { deepMerge } from "@/lib/i18n/merge";
import { lt } from "@/lib/i18n/content";

const dir = join(__dirname, "..", "messages");
const load = (l: string) => JSON.parse(readFileSync(join(dir, `${l}.json`), "utf8"));
const flat = (o: Record<string, unknown>, p = ""): string[] =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? flat(v as Record<string, unknown>, `${p}${k}.`) : [`${p}${k}`]));

describe("translations", () => {
  const en = load("en");
  const enKeys = new Set(flat(en));
  it("has all 15 languages with valid JSON", () => {
    expect(locales).toHaveLength(15);
    for (const l of locales) expect(() => load(l)).not.toThrow();
  });
  it("Arabic is the only RTL locale", () => expect(rtlLocales).toEqual(["ar"]));
  it.each(locales)("%s has no keys missing from English", (l) => {
    for (const k of flat(load(l))) expect(enKeys.has(k), `${l}: ${k}`).toBe(true);
  });
  it("English, Russian and Kyrgyz are complete", () => {
    for (const l of ["en", "ru", "ky"]) expect(flat(load(l)).length).toBe(enKeys.size);
  });
  it("missing keys fall back to English after merging", () => {
    const merged = deepMerge(en, load("fr"));
    expect(flat(merged).length).toBe(enKeys.size);
    expect(merged.hero.title).not.toBe(en.hero.title);
  });
  it("editorial content falls back to English and is flagged", () => {
    expect(lt({ en: "Lake", ru: "Озеро" }, "ru")).toEqual({ text: "Озеро", fallback: false });
    expect(lt({ en: "Lake" }, "ja")).toEqual({ text: "Lake", fallback: true });
    expect(lt({ en: "Lake", ru: "Озеро" }, "ky")).toEqual({ text: "Озеро", fallback: true });
  });
});
