"use client";
import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, X, FlaskConical, LayoutGrid, Rows3 } from "lucide-react";
import type { BusinessType, RegionSlug, Season } from "@/types";
import { businesses } from "@/data/businesses";
import { regions } from "@/data/regions";
import { destinations } from "@/data/destinations";
import { ltx } from "@/lib/i18n/content";
import { filterBusinesses, type BusinessSort } from "@/lib/filters/business";
import { useApp } from "@/store/app-store";
import { publicListings } from "@/lib/business/public-listings";
import { Chip, Input, Label, Select } from "@/components/ui/primitives";
import { BusinessCard } from "@/components/cards/business-card";
import { PriceStatusBadge } from "@/components/common/badges";
import { cn } from "@/lib/utils";

export function BusinessCatalog({ types }: { types: BusinessType[] }) {
  const t = useTranslations();
  const locale = useLocale();
  const sp = useSearchParams();
  const owned = useApp((s) => s.owned);
  // Seed demo businesses + organisations added in the entrepreneur cabinet and approved by a moderator.
  const scoped = useMemo(() => [...businesses, ...publicListings(owned)].filter((b) => types.includes(b.type)), [types, owned]);
  const [region, setRegion] = useState<RegionSlug | "">((sp.get("region") as RegionSlug) ?? "");
  const [city, setCity] = useState("");
  const [minPrice, setMin] = useState("");
  const [maxPrice, setMax] = useState("");
  const [minRating, setRating] = useState(0);
  const [selTypes, setTypes] = useState<BusinessType[]>(sp.get("type") ? [sp.get("type") as BusinessType] : []);
  const [accessible, setAccessible] = useState(false);
  const [family, setFamily] = useState(false);
  const [season, setSeason] = useState<Season | "">("");
  const [near, setNear] = useState("");
  const [sort, setSort] = useState<BusinessSort>("popular");
  const [layout, setLayout] = useState<"grid" | "row">("grid");
  const [open, setOpen] = useState(false);

  const cities = useMemo(() => [...new Set(scoped.filter((b) => !region || b.region === region).map((b) => b.city.en))].sort(), [scoped, region]);
  const nearOptions = useMemo(() => destinations.filter((d) => scoped.some((b) => b.nearDestinations.includes(d.slug))), [scoped]);
  const results = useMemo(() => filterBusinesses(scoped, { region, city, minPrice: minPrice ? +minPrice : undefined, maxPrice: maxPrice ? +maxPrice : undefined, minRating, types: selTypes, accessible, family, season, near }, sort),
    [scoped, region, city, minPrice, maxPrice, minRating, selTypes, accessible, family, season, near, sort]);
  const reset = () => { setRegion(""); setCity(""); setMin(""); setMax(""); setRating(0); setTypes([]); setAccessible(false); setFamily(false); setSeason(""); setNear(""); };
  const tf = (k: string) => t(`business.filters.${k}`);

  const filters = (
    <div className="space-y-4">
      {types.length > 1 && (
        <div><Label>{tf("type")}</Label><div className="flex flex-wrap gap-1.5">{types.map((ty) => <Chip key={ty} active={selTypes.includes(ty)} onClick={() => setTypes((x) => x.includes(ty) ? x.filter((y) => y !== ty) : [...x, ty])}>{t(`business.types.${ty}`)}</Chip>)}</div></div>
      )}
      <div><Label htmlFor="f-region">{t("common.region")}</Label>
        <Select id="f-region" value={region} onChange={(e) => { setRegion(e.target.value as RegionSlug); setCity(""); }}><option value="">{t("common.all")}</option>{regions.map((r) => <option key={r.slug} value={r.slug}>{ltx(r.name, locale)}</option>)}</Select></div>
      <div><Label htmlFor="f-city">{t("common.city")}</Label>
        <Select id="f-city" value={city} onChange={(e) => setCity(e.target.value)}><option value="">{tf("anyCity")}</option>{cities.map((c) => { const b = scoped.find((x) => x.city.en === c)!; return <option key={c} value={c}>{ltx(b.city, locale)}</option>; })}</Select></div>
      <div className="grid grid-cols-2 gap-2">
        <div><Label htmlFor="f-min">{tf("minPrice")}</Label><Input id="f-min" type="number" min={0} inputMode="numeric" value={minPrice} onChange={(e) => setMin(e.target.value)} placeholder="0" /></div>
        <div><Label htmlFor="f-max">{tf("maxPrice")}</Label><Input id="f-max" type="number" min={0} inputMode="numeric" value={maxPrice} onChange={(e) => setMax(e.target.value)} placeholder="∞" /></div>
      </div>
      <div><Label>{tf("minRating")}</Label><div className="flex flex-wrap gap-1.5">{[0, 3, 4, 4.5].map((r) => <Chip key={r} active={minRating === r} onClick={() => setRating(r)}>{r ? `${r}+ ★` : t("common.all")}</Chip>)}</div></div>
      <div><Label htmlFor="f-season">{tf("season")}</Label>
        <Select id="f-season" value={season} onChange={(e) => setSeason(e.target.value as Season)}><option value="">{t("common.all")}</option>{(["spring", "summer", "autumn", "winter"] as const).map((s) => <option key={s} value={s}>{t(`seasons.${s}`)}</option>)}</Select></div>
      <div><Label htmlFor="f-near">{tf("near")}</Label>
        <Select id="f-near" value={near} onChange={(e) => setNear(e.target.value)}><option value="">{t("common.all")}</option>{nearOptions.map((d) => <option key={d.slug} value={d.slug}>{ltx(d.name, locale)}</option>)}</Select></div>
      <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="size-4 accent-turquoise" checked={family} onChange={(e) => setFamily(e.target.checked)} />{tf("family")}</label>
      <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="size-4 accent-turquoise" checked={accessible} onChange={(e) => setAccessible(e.target.checked)} />{tf("accessible")}</label>
      <button onClick={reset} className="inline-flex items-center gap-1 text-sm font-semibold text-turquoise-dark cursor-pointer"><X className="size-4" />{t("common.reset")}</button>
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      <aside className="hidden lg:block"><div className="sticky top-24 rounded-[var(--radius-xl2)] bg-white p-5 shadow-soft ring-1 ring-navy/5">{filters}</div></aside>
      <div>
        <div className="mb-5 flex gap-2 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200"><FlaskConical className="size-5 shrink-0" /><div><p className="font-semibold">{t("business.demoNotice")}</p><p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">{t("price.rule")} <PriceStatusBadge status="demo" /><PriceStatusBadge status="recently_verified" /><PriceStatusBadge status="needs_verification" /></p></div></div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="font-semibold text-navy/70" aria-live="polite">{t("common.results", { count: results.length })}</p>
          <div className="flex items-center gap-2">
            <button onClick={() => setOpen(true)} className="inline-flex h-11 items-center gap-2 rounded-xl border border-navy/15 bg-white px-4 text-sm font-semibold lg:hidden cursor-pointer"><SlidersHorizontal className="size-4" />{t("common.filters")}</button>
            <Select aria-label={t("business.sort.label")} value={sort} onChange={(e) => setSort(e.target.value as BusinessSort)} className="w-auto">
              {(["cheapest", "expensive", "rated", "popular", "updated"] as BusinessSort[]).map((s) => <option key={s} value={s}>{t(`business.sort.${s}`)}</option>)}
            </Select>
            <div className="hidden rounded-xl border border-navy/15 bg-white p-1 sm:flex">
              <button aria-label="Grid" aria-pressed={layout === "grid"} onClick={() => setLayout("grid")} className={cn("grid size-9 place-items-center rounded-lg cursor-pointer", layout === "grid" && "bg-mist")}><LayoutGrid className="size-4" /></button>
              <button aria-label="List" aria-pressed={layout === "row"} onClick={() => setLayout("row")} className={cn("grid size-9 place-items-center rounded-lg cursor-pointer", layout === "row" && "bg-mist")}><Rows3 className="size-4" /></button>
            </div>
          </div>
        </div>
        {results.length === 0 ? <p className="rounded-2xl bg-white p-10 text-center text-navy/60">{t("common.empty")}</p> : (
          <div className={layout === "grid" ? "grid gap-5 sm:grid-cols-2 xl:grid-cols-3" : "grid gap-4"}>{results.map((b) => <BusinessCard key={b.id} b={b} layout={layout} />)}</div>
        )}
      </div>
      {open && (
        <div className="fixed inset-0 z-[1300] lg:hidden">
          <div className="absolute inset-0 bg-navy/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85svh] overflow-y-auto rounded-t-3xl bg-white p-5 shadow-lift">
            <div className="mb-3 flex items-center justify-between"><p className="text-lg font-extrabold">{t("common.filters")}</p><button onClick={() => setOpen(false)} aria-label={t("common.close")} className="grid size-9 place-items-center rounded-full bg-mist cursor-pointer"><X className="size-5" /></button></div>
            {filters}
            <button onClick={() => setOpen(false)} className="mt-5 h-12 w-full rounded-full bg-turquoise font-bold text-white cursor-pointer">{t("common.results", { count: results.length })}</button>
          </div>
        </div>
      )}
    </div>
  );
}
