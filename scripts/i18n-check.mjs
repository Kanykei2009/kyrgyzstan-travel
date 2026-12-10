// Reports translation coverage per locale against messages/en.json and writes
// src/i18n/coverage.json (used by the language selector to mark partial translations).
// Usage: npm run i18n:check   (exit code 1 if a locale has keys that do not exist in English)
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const locales = ["ky", "ru", "en", "zh", "ko", "ja", "ar", "fr", "it", "de", "es", "tr", "hi", "pt", "nl"];
const flat = (o, p = "") =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? flat(v, `${p}${k}.`) : [`${p}${k}`]));
const placeholders = (s) => [...new Set([...String(s).matchAll(/\{(\w+)\s*[,}]/g)].map((m) => m[1]))].sort().join(",");
const get = (o, key) => key.split(".").reduce((a, k) => a?.[k], o);

const en = JSON.parse(readFileSync(join(root, "messages/en.json"), "utf8"));
const enKeys = flat(en);
const coverage = {};
let failed = false;
for (const l of locales) {
  const msgs = JSON.parse(readFileSync(join(root, `messages/${l}.json`), "utf8"));
  const keys = flat(msgs);
  const unknown = keys.filter((k) => !enKeys.includes(k));
  const badVars = keys.filter((k) => enKeys.includes(k) && placeholders(get(msgs, k)) !== placeholders(get(en, k)));
  const pct = Math.round((keys.filter((k) => enKeys.includes(k)).length / enKeys.length) * 100);
  coverage[l] = pct;
  console.log(`${l.padEnd(3)} ${String(pct).padStart(3)}%  ${keys.length}/${enKeys.length} keys` +
    (unknown.length ? `  UNKNOWN: ${unknown.slice(0, 5).join(", ")}` : "") +
    (badVars.length ? `  PLACEHOLDER MISMATCH: ${badVars.slice(0, 5).join(", ")}` : ""));
  if (unknown.length || badVars.length) failed = true;
}
writeFileSync(join(root, "src/i18n/coverage.json"), JSON.stringify(coverage, null, 2) + "\n");
process.exit(failed ? 1 : 0);
