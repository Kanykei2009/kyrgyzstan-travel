"use client";
import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Search, Layers, List, X, Info } from "lucide-react";
import type { MapCategory, RegionSlug } from "@/types";
import { KgMap } from "./map";
import { buildMapItems } from "@/lib/maps/items";
import { useApp } from "@/store/app-store";
import { publicListings } from "@/lib/business/public-listings";
import { categoryColors, mapCategories, KG_BOUNDS } from "@/lib/maps/config";
import { regions } from "@/data/regions";
import { ltx } from "@/lib/i18n/content";
import { Link } from "@/i18n/navigation";
import { Input } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export function MapExplorer() {
  const t = useTranslations("map");
  const tc = useTranslations("common");
  const locale = useLocale();
  const sp = useSearchParams();
  const owned = useApp((s) => s.owned);
  const all = useMemo(() => buildMapItems(locale, undefined, publicListings(owned)), [locale, owned]);
  const initialFocus = sp.get("focus") ?? undefined;
  const [q, setQ] = useState("");
  const [cats, setCats] = useState<MapCategory[]>(mapCategories);
  const [region, setRegion] = useState<RegionSlug | "">((sp.get("region") as RegionSlug) ?? "");
  const [focus, setFocus] = useState<string | undefined>(initialFocus);
  const [panel, setPanel] = useState(false);

  const items = useMemo(() => {
    const s = q.trim().toLowerCase();
    return all.filter((i) => cats.includes(i.category) && (!region || i.region === region) && (!s || i.name.toLowerCase().includes(s) || i.subtitle.toLowerCase().includes(s)) || i.id === focus);
  }, [all, cats, region, q, focus]);

  const bounds = region ? regions.find((r) => r.slug === region)!.bounds : KG_BOUNDS;
  const toggle = (c: MapCategory) => setCats((x) => (x.includes(c) ? x.filter((y) => y !== c) : [...x, c]));
  const count = (c: MapCategory) => all.filter((i) => i.category === c && (!region || i.region === region)).length;

  const sidebar = (
    <div className="flex h-full flex-col gap-4 overflow-y-auto p-4">
      <div className="relative">
        <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-navy/40" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("search")} aria-label={t("search")} className="ps-10" />
      </div>
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-navy/50">{t("regions")}</p>
        <div className="flex flex-wrap gap-1.5">
          <button onClick={() => { setRegion(""); setFocus(undefined); }} className={cn("rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer", !region ? "bg-navy text-white" : "bg-mist hover:bg-navy/10")}>{t("allRegions")}</button>
          {regions.map((r) => (
            <button key={r.slug} onClick={() => { setRegion(r.slug); setFocus(undefined); }} className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer", region === r.slug ? "text-white" : "bg-mist hover:bg-navy/10")} style={region === r.slug ? { background: r.accent } : undefined}>
              <span className="size-2 rounded-full" style={{ background: region === r.slug ? "white" : r.accent }} />{ltx(r.name, locale)}
            </button>
          ))}
        </div>
        {region && <Link href={`/regions/${region}`} className="mt-2 inline-block text-xs font-bold text-turquoise-dark hover:underline">{t("openRegion")} →</Link>}
      </div>
      <div>
        <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-navy/50"><Layers className="size-3.5" />{t("legend")} · {t("layers")}</p>
        <ul className="grid grid-cols-2 gap-1.5">
          {mapCategories.map((c) => (
            <li key={c}>
              <button onClick={() => toggle(c)} aria-pressed={cats.includes(c)} className={cn("flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-start text-xs font-semibold transition-opacity cursor-pointer", cats.includes(c) ? "bg-white ring-1 ring-navy/10" : "opacity-40")}>
                <span className="grid size-5 place-items-center rounded-full text-[9px] text-white" style={{ background: categoryColors[c] }} />
                <span className="min-w-0 flex-1 truncate" title={t(`categories.${c}`)}>{t(`categories.${c}`)}</span><span className="text-navy/40">{count(c)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="min-h-0 flex-1">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-navy/50"><List className="size-3.5" />{tc("results", { count: items.length })}</p>
        <ul className="space-y-1">
          {items.slice(0, 60).map((i) => (
            <li key={i.id}>
              <button onClick={() => { setFocus(i.id); setPanel(false); }} className={cn("flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-start hover:bg-white cursor-pointer", focus === i.id && "bg-white ring-1 ring-turquoise")}>
                <span className="mt-1 size-2.5 shrink-0 rounded-full" style={{ background: categoryColors[i.category] }} />
                <span><span className="block text-sm font-bold leading-tight">{i.name}</span><span className="block text-xs text-navy/55">{i.subtitle}{i.demo ? ` · ${tc("demoData")}` : ""}</span></span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p className="flex gap-1.5 rounded-xl bg-white p-2.5 text-[11px] text-navy/60"><Info className="size-3.5 shrink-0" />{t("boundaryNote")} {t("coordsNote")}</p>
    </div>
  );

  return (
    <div className="relative grid h-[calc(100svh-64px)] grid-rows-1 overflow-hidden lg:h-[calc(100svh-72px)] lg:grid-cols-[360px_1fr]">
      <aside className="hidden min-h-0 border-e border-navy/10 bg-mist lg:block">{sidebar}</aside>
      <div className="relative min-h-0">
        <KgMap items={items} focusId={focus} bounds={bounds} scrollZoom onSelect={setFocus} highlightRegion={region || undefined} />
        <button onClick={() => setPanel(true)} className="absolute start-14 top-3 z-[600] inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-bold shadow-soft lg:hidden cursor-pointer"><Layers className="size-4" />{tc("filters")}</button>
      </div>
      {panel && (
        <div className="fixed inset-0 z-[1300] lg:hidden">
          <div className="absolute inset-0 bg-navy/40" onClick={() => setPanel(false)} />
          <div className="absolute inset-x-0 bottom-0 h-[78svh] rounded-t-3xl bg-mist shadow-lift">
            <button onClick={() => setPanel(false)} aria-label={tc("close")} className="absolute end-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-white cursor-pointer"><X className="size-5" /></button>
            {sidebar}
          </div>
        </div>
      )}
    </div>
  );
}
