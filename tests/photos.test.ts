import { describe, expect, it } from "vitest";
import sources from "../scripts/photo-sources.json";
import { destinations } from "@/data/destinations";
import { regions } from "@/data/regions";
import { businesses } from "@/data/businesses";
import { seasonGuides } from "@/data/seasons";
import * as content from "@/data/content";
import type { PhotoRef } from "@/types";

const listed = new Set((sources as { lang: string; title: string }[]).map((s) => `${s.lang}:${s.title}`));
const refs: PhotoRef[] = [];
const walk = (o: unknown) => {
  if (!o || typeof o !== "object") return;
  if (Array.isArray((o as PhotoRef).wiki) && "alt" in (o as object)) refs.push(o as PhotoRef);
  for (const v of Object.values(o as object)) walk(v);
};
walk({ destinations, regions, businesses, seasonGuides, content });

describe("place photos", () => {
  it("every place photo is listed for download in scripts/photo-sources.json", () => {
    const missing = refs.flatMap((r) => r.wiki.map((w) => `${w.lang}:${w.title}`)).filter((k) => !listed.has(k));
    expect([...new Set(missing)]).toEqual([]);
  });
});
