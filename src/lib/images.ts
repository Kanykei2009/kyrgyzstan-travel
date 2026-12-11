"use client";
import { useEffect, useState } from "react";
import type { PhotoRef } from "@/types";

import manifest from "@/data/photo-manifest.json";

/**
 * 1) Bundled photos: `npm run photos` (and the GitHub Pages build) downloads freely licensed photos from
 *    Wikimedia Commons into public/photos and lists them, with author and licence, in photo-manifest.json.
 * 2) Fallback: photos are loaded at runtime from the lead image of the matching Wikipedia article
 * (Wikimedia Commons, various free licences). Each place lists article candidates; if none
 * yields a suitable photo, the UI shows an illustrated placeholder instead of a random image.
 * Production: replace with curated, licensed photos stored in Supabase Storage.
 */
export interface Photo { src: string; page: string; author?: string; license?: string; }

interface ManifestEntry { src: string; srcSmall: string; page: string; author: string; license: string; }
const bundled = manifest as Record<string, ManifestEntry>;
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Photo bundled with the site for the first matching article, if any. */
export function bundledPhoto(ref: PhotoRef, width = 1280): Photo | null {
  for (const w of ref.wiki) {
    const e = bundled[`${w.lang}:${w.title}`];
    if (e) return { src: BASE + (width <= 640 ? e.srcSmall : e.src), page: e.page, author: e.author, license: e.license };
  }
  return null;
}

const memory = new Map<string, Photo | null>();
const inflight = new Map<string, Promise<Photo | null>>();
const BAD = /(flag_of|coat_of_arms|emblem|locator|location_map|_map|map_|\.svg|logo)/i;

function key(ref: PhotoRef) {
  return ref.wiki.map((w) => `${w.lang}:${w.title}`).join("|");
}

async function fetchOne(lang: string, title: string, width: number): Promise<Photo | null> {
  const url = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) return null;
  const data = await res.json();
  const original: string | undefined = data?.originalimage?.source;
  const thumb: string | undefined = data?.thumbnail?.source;
  const src = thumb && /\/\d+px-/.test(thumb) && (data?.originalimage?.width ?? 0) > width ? thumb.replace(/\/\d+px-/, `/${width}px-`) : original ?? thumb;
  if (!src || BAD.test(src)) return null;
  return { src, page: data?.content_urls?.desktop?.page ?? `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(title)}` };
}

export function loadPhoto(ref: PhotoRef, width = 1280): Promise<Photo | null> {
  const local = bundledPhoto(ref, width);
  if (local) return Promise.resolve(local);
  const k = `${key(ref)}@${width}`;
  if (memory.has(k)) return Promise.resolve(memory.get(k) ?? null);
  try {
    const cached = sessionStorage.getItem(`kt-photo:${k}`);
    if (cached) {
      const v = JSON.parse(cached) as Photo | null;
      memory.set(k, v);
      return Promise.resolve(v);
    }
  } catch {}
  if (inflight.has(k)) return inflight.get(k)!;
  const p = (async () => {
    for (const w of ref.wiki) {
      try {
        const photo = await fetchOne(w.lang, w.title, width);
        if (photo) return photo;
      } catch {}
    }
    return null;
  })().then((v) => {
    memory.set(k, v);
    try { sessionStorage.setItem(`kt-photo:${k}`, JSON.stringify(v)); } catch {}
    inflight.delete(k);
    return v;
  });
  inflight.set(k, p);
  return p;
}

export function usePhoto(ref: PhotoRef | undefined, width = 1280) {
  const k = ref ? `${key(ref)}@${width}` : "";
  const [state, setState] = useState<{ k: string; photo: Photo | null; status: "ready" | "missing" } | null>(null);
  useEffect(() => {
    if (!ref) return;
    let alive = true;
    loadPhoto(ref, width).then((photo) => alive && setState({ k, photo, status: photo ? "ready" : "missing" }));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [k]);
  if (!ref) return { photo: null, status: "missing" as const };
  const local = bundledPhoto(ref, width);
  if (local) return { photo: local, status: "ready" as const };
  if (!state || state.k !== k) return { photo: null, status: "loading" as const };
  return state;
}
