"use client";
import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { Destination, DestinationCategory, RegionSlug, Season } from "@/types";
import { destinations } from "@/data/destinations";
import { regions } from "@/data/regions";
import { ltx } from "@/lib/i18n/content";
import { Chip, Input, Select } from "@/components/ui/primitives";
import { DestinationCard } from "@/components/cards/destination-card";

export const exploreCategories: DestinationCategory[] = ["nature", "mountains", "lakes", "waterfalls", "historical", "museums", "national-parks", "cultural-heritage", "adventure", "family", "ski", "hot-springs", "yurt-camps"];

export function filterDestinations(list: Destination[], f: { q?: string; cats?: DestinationCategory[]; region?: string; season?: string; hidden?: boolean }, locale = "en") {
  const q = f.q?.trim().toLowerCase();
  return list.filter((d) =>
    (!q || [ltx(d.name, locale), d.name.en, d.name.ru ?? "", ltx(d.locality, locale), d.locality.en].some((s) => s.toLowerCase().includes(q))) &&
    (!f.cats?.length || f.cats.some((c) => d.categories.includes(c))) &&
    (!f.region || d.region === f.region) &&
    (!f.season || d.seasons.includes(f.season as Season)) &&
    (!f.hidden || d.hidden));
}

export function DestinationExplorer({ hiddenOnly = false }: { hiddenOnly?: boolean }) {
  const t = useTranslations();
  const locale = useLocale();
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [cats, setCats] = useState<DestinationCategory[]>(sp.get("category") ? [sp.get("category") as DestinationCategory] : []);
  const [region, setRegion] = useState<RegionSlug | "">((sp.get("region") as RegionSlug) ?? "");
  const [season, setSeason] = useState(sp.get("season") ?? "");
  const [hidden, setHidden] = useState(hiddenOnly);
  const [sort, setSort] = useState<"rating" | "name">("rating");
  const [showFilters, setShowFilters] = useState(false);

  const results = useMemo(() => {
    const r = filterDestinations(destinations, { q, cats, region, season, hidden }, locale);
    return [...r].sort((a, b) => (sort === "rating" ? b.rating - a.rating : ltx(a.name, locale).localeCompare(ltx(b.name, locale), locale)));
  }, [q, cats, region, season, hidden, sort, locale]);

  const toggle = (c: DestinationCategory) => setCats((x) => (x.includes(c) ? x.filter((y) => y !== c) : [...x, c]));
  const reset = () => { setQ(""); setCats([]); setRegion(""); setSeason(""); setHidden(hiddenOnly); };

  return (
    <div>
      <div className="sticky top-16 z-[400] -mx-4 mb-6 bg-mist/95 px-4 py-3 backdrop-blur lg:top-[72px]">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-navy/40" />
            <Input aria-label={t("common.search")} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("explore.searchPlaceholder")} className="ps-10" />
          </div>
          <button onClick={() => setShowFilters((s) => !s)} aria-expanded={showFilters} className="inline-flex h-11 items-center gap-2 rounded-xl border border-navy/15 bg-white px-4 text-sm font-semibold md:hidden cursor-pointer"><SlidersHorizontal className="size-4" />{t("common.filters")}</button>
        </div>
        <div className={`${showFilters ? "grid" : "hidden"} mt-3 gap-3 md:grid md:grid-cols-[1fr_1fr_1fr_auto]`}>
          <Select aria-label={t("common.region")} value={region} onChange={(e) => setRegion(e.target.value as RegionSlug)}>
            <option value="">{t("common.region")}: {t("common.all")}</option>
            {regions.map((r) => <option key={r.slug} value={r.slug}>{ltx(r.name, locale)}</option>)}
          </Select>
          <Select aria-label={t("seasonal.title")} value={season} onChange={(e) => setSeason(e.target.value)}>
            <option value="">{t("business.filters.season")}: {t("common.all")}</option>
            {(["spring", "summer", "autumn", "winter"] as const).map((s) => <option key={s} value={s}>{t(`seasons.${s}`)}</option>)}
          </Select>
          <Select aria-label={t("business.sort.label")} value={sort} onChange={(e) => setSort(e.target.value as "rating" | "name")}>
            <option value="rating">{t("business.sort.rated")}</option><option value="name">A–Z</option>
          </Select>
          <label className="inline-flex h-11 items-center gap-2 rounded-xl border border-navy/15 bg-white px-3 text-sm font-semibold">
            <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} className="size-4 accent-turquoise" />{t("explore.hiddenOnly")}
          </label>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          <Chip active={!cats.length} onClick={() => setCats([])}>{t("common.all")}</Chip>
          {exploreCategories.map((c) => <Chip key={c} active={cats.includes(c)} onClick={() => toggle(c)} className="shrink-0">{t(`categories.${c}`)}</Chip>)}
        </div>
      </div>
      <div className="mb-4 flex items-center justify-between">
        <p className="font-semibold text-navy/70" aria-live="polite">{t("common.results", { count: results.length })}</p>
        {(q || cats.length || region || season) && <button onClick={reset} className="inline-flex items-center gap-1 text-sm font-semibold text-turquoise-dark cursor-pointer"><X className="size-4" />{t("common.reset")}</button>}
      </div>
      {results.length === 0 ? <p className="rounded-2xl bg-white p-10 text-center text-navy/60">{t("common.empty")}</p> : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{results.map((d) => <DestinationCard key={d.slug} d={d} />)}</div>
      )}
    </div>
  );
}
