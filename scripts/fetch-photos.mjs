// Downloads real, freely licensed photos for every place from Wikimedia Commons and stores them in
// public/photos/, so the site shows them without calling Wikipedia at runtime (works on GitHub Pages).
//
//   node scripts/fetch-photos.mjs            # fetch only what is missing
//   node scripts/fetch-photos.mjs --refresh  # re-pick everything
//
// For each article in scripts/photo-sources.json the photo is chosen in this order:
//   1. a file named in scripts/photo-overrides.json (curated by a person; null = no photo);
//   2. the article's Wikidata "image" (P18) — the representative photo editors chose for the place;
//   3. the article's free lead image;
//   4. a Commons search for the place name + "Kyrgyzstan".
// Maps, flags, emblems, SVG drawings and small images are skipped. Author and licence of every file are
// written to src/data/photo-manifest.json and shown under the photo.
// Needs network access to *.wikipedia.org, www.wikidata.org, commons.wikimedia.org, upload.wikimedia.org.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const UA = "KyrgyzstanTravelPrototype/1.0 (photo fetcher; https://github.com/Kanykei2009/kyrgyzstan-travel)";
const sources = JSON.parse(readFileSync("scripts/photo-sources.json", "utf8"));
const overrides = existsSync("scripts/photo-overrides.json") ? JSON.parse(readFileSync("scripts/photo-overrides.json", "utf8")) : {};
const manifestPath = "src/data/photo-manifest.json";
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : {};
const refresh = process.argv.includes("--refresh");
const BAD = /(flag|coat[_ ]of[_ ]arms|emblem|locator|location[_ ]map|relief[_ ]map|[_ ]map[_ .]|^map|karte|карта|logo|\.svg|\.tif|\.gif|seal[_ ]of|diagram|chart)/i;
mkdirSync("public/photos", { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url, as = "json") {
  for (let i = 0; i < 4; i++) {
    const res = await fetch(url, { headers: { "User-Agent": UA, "Api-User-Agent": UA } });
    if (res.ok) return as === "json" ? res.json() : Buffer.from(await res.arrayBuffer());
    if (res.status === 404) return null;
    await sleep(1500 * (i + 1));
  }
  throw new Error(`GET failed: ${url}`);
}
const strip = (html = "") => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

async function fileInfo(file, width) {
  const title = file.startsWith("File:") ? file : `File:${file}`;
  const u = `https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=${width}`;
  const d = await get(u);
  const page = d && Object.values(d.query?.pages ?? {})[0];
  const ii = page?.imageinfo?.[0];
  if (!ii) return null;
  const m = ii.extmetadata ?? {};
  return {
    title: page.title, mime: ii.mime, width: ii.width, height: ii.height, thumb: ii.thumburl ?? ii.url, page: ii.descriptionurl,
    author: strip(m.Artist?.value) || "Unknown author", license: strip(m.LicenseShortName?.value) || "See file page",
    licenseUrl: m.LicenseUrl?.value ?? ii.descriptionurl, description: strip(m.ImageDescription?.value).slice(0, 300),
  };
}
const good = (i) => i && /image\/(jpeg|png|webp)/.test(i.mime) && i.width >= 900 && !BAD.test(i.title);

async function candidates(lang, title) {
  const out = [];
  const d = await get(`https://${lang}.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageprops|pageimages&piprop=name&titles=${encodeURIComponent(title)}`);
  const page = d && Object.values(d.query?.pages ?? {})[0];
  const qid = page?.pageprops?.wikibase_item;
  if (qid) {
    const e = await get(`https://www.wikidata.org/wiki/Special:EntityData/${qid}.json`);
    for (const c of e?.entities?.[qid]?.claims?.P18 ?? []) out.push(c.mainsnak?.datavalue?.value);
  }
  if (page?.pageprops?.page_image_free) out.push(page.pageprops.page_image_free);
  const q = `${page?.title ?? title} Kyrgyzstan filetype:bitmap`;
  const s = await get(`https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=8&srsearch=${encodeURIComponent(q)}`);
  for (const r of s?.query?.search ?? []) out.push(r.title);
  return [...new Set(out.filter(Boolean))];
}

let added = 0, missing = [];
for (const { lang, title } of sources) {
  const key = `${lang}:${title}`;
  if (manifest[key] && !refresh && !(key in overrides && overrides[key] !== manifest[key].file)) continue;
  try {
    let list;
    if (key in overrides) list = overrides[key] ? [overrides[key]] : [];
    else list = await candidates(lang, title);
    let chosen = null;
    for (const f of list) {
      const info = await fileInfo(f, 1600);
      if (good(info) || (key in overrides && info)) { chosen = info; break; }
    }
    if (!chosen) { delete manifest[key]; missing.push(key); continue; }
    const small = await fileInfo(chosen.title, 640);
    const id = createHash("sha1").update(chosen.title).digest("hex").slice(0, 10);
    const base = `${title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "photo"}-${id}`;
    writeFileSync(`public/photos/${base}.jpg`, await get(chosen.thumb, "buf"));
    writeFileSync(`public/photos/${base}-sm.jpg`, await get(small.thumb, "buf"));
    manifest[key] = {
      file: chosen.title, src: `/photos/${base}.jpg`, srcSmall: `/photos/${base}-sm.jpg`,
      width: chosen.width, height: chosen.height, page: chosen.page,
      author: chosen.author, license: chosen.license, licenseUrl: chosen.licenseUrl, description: chosen.description,
    };
    added++;
    console.log(`ok   ${key} ← ${chosen.title} (${chosen.license})`);
    await sleep(300);
  } catch (e) {
    console.log(`fail ${key}: ${e.message}`);
    missing.push(key);
  }
}
const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(manifestPath, JSON.stringify(sorted, null, 2) + "\n");
console.log(`\n${added} photos added, ${Object.keys(sorted).length} in manifest, ${missing.length} without photo: ${missing.join(", ")}`);
