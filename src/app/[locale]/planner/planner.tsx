"use client";
import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CalendarHeart, Calculator, ClipboardList, Car, Sparkles } from "lucide-react";
import { destinations } from "@/data/destinations";
import { ltx } from "@/lib/i18n/content";
import { formatKGS } from "@/lib/utils";
import { calcBudget } from "@/lib/planner/budget";
import { useApp } from "@/store/app-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { useToast } from "@/store/toast";
import { Link } from "@/i18n/navigation";
import { Card, Chip, Input, Label } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { DemoBadge } from "@/components/common/badges";
import { DestinationCard } from "@/components/cards/destination-card";

/** Indicative one-way drive times from Bishkek, hours (editorial estimate — verify). */
const DRIVE: Record<string, number> = { "ala-archa": 1, "burana-tower": 1.5, kegeti: 1.5, "issyk-ata": 1.5, konorchek: 2, "chong-kemin": 2.5, "issyk-kul-lake": 4, "cholpon-ata-petroglyphs": 4, "grigoriev-gorge": 4, "semenov-gorge": 4, "skazka-canyon": 4 };

export function Planner() {
  const t = useTranslations();
  const tp = useTranslations("planner");
  const locale = useLocale();
  const hydrated = useHydrated();
  const user = useApp((s) => s.user);
  const addTrip = useApp((s) => s.addTrip);
  const push = useToast((s) => s.push);
  const [v, setV] = useState({ nights: 2, people: 2, room: 2500, food: 1200, transport: 6000, activities: 4000, other: 1500 });
  const r = useMemo(() => calcBudget(v), [v]);
  const weekend = destinations.filter((d) => DRIVE[d.slug] !== undefined).sort((a, b) => DRIVE[a.slug] - DRIVE[b.slug]);
  const [picked, setPicked] = useState<string[]>([]);
  const [name, setName] = useState("");
  const num = (k: keyof typeof v) => ({ value: v[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: Math.max(0, Number(e.target.value) || 0) }) });
  const lines = [["accommodation", r.accommodation], ["food", r.food], ["transport", r.transport], ["activities", r.activities], ["other", r.other]] as const;

  return (
    <div className="space-y-14">
      <section id="weekend">
        <h2 className="flex items-center gap-2 text-2xl font-extrabold"><CalendarHeart className="size-6 text-turquoise" />{tp("weekend")}</h2>
        <p className="mt-1 text-navy/65">{tp("weekendText")}</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {weekend.slice(0, 8).map((d) => (
            <div key={d.slug} className="relative"><DestinationCard d={d} compact /><span className="absolute end-3 top-14 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold shadow-soft"><Car className="size-3.5" />{tp("drive", { hours: DRIVE[d.slug] })}</span></div>
          ))}
        </div>
      </section>

      <section id="calculator" className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="flex items-center gap-2 text-2xl font-extrabold"><Calculator className="size-6 text-turquoise" />{tp("calculator")}</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div><Label htmlFor="c-n">{tp("nights")}</Label><Input id="c-n" type="number" min={0} max={30} {...num("nights")} /></div>
            <div><Label htmlFor="c-p">{tp("people")}</Label><Input id="c-p" type="number" min={1} max={30} {...num("people")} /></div>
            <div><Label htmlFor="c-r">{tp("accommodationNight")}</Label><Input id="c-r" type="number" min={0} step={100} {...num("room")} /></div>
            <div><Label htmlFor="c-f">{tp("foodDay")}</Label><Input id="c-f" type="number" min={0} step={100} {...num("food")} /></div>
            <div><Label htmlFor="c-t">{tp("transportTotal")}</Label><Input id="c-t" type="number" min={0} step={100} {...num("transport")} /></div>
            <div><Label htmlFor="c-a">{tp("activitiesTotal")}</Label><Input id="c-a" type="number" min={0} step={100} {...num("activities")} /></div>
            <div><Label htmlFor="c-o">{tp("otherTotal")}</Label><Input id="c-o" type="number" min={0} step={100} {...num("other")} /></div>
          </div>
        </Card>
        <Card className="flex flex-col bg-navy p-6 text-white">
          <p className="text-sm text-white/60">{tp("groupTotal")}</p>
          <p className="text-5xl font-extrabold tabular-nums">{formatKGS(r.total, locale)}</p>
          <p className="mt-1 text-white/80">{tp("perPersonTotal")}: <strong className="tabular-nums">{formatKGS(r.perPerson, locale)}</strong></p>
          <ul className="mt-6 space-y-3">
            {lines.map(([k, val]) => (
              <li key={k}><div className="flex justify-between text-sm"><span>{t(`ai.budgetLines.${k}`)}</span><span className="tabular-nums">{formatKGS(val, locale)}</span></div><div className="mt-1 h-2 rounded-full bg-white/10"><div className="h-full rounded-full bg-turquoise" style={{ width: `${r.total ? (val / r.total) * 100 : 0}%` }} /></div></li>
            ))}
          </ul>
          <p className="mt-auto pt-6 text-xs text-white/50">{t("common.notLive")} · {t("common.demoData")}</p>
        </Card>
      </section>

      <section id="plan">
        <h2 className="flex items-center gap-2 text-2xl font-extrabold"><ClipboardList className="size-6 text-turquoise" />{tp("myPlan")}</h2>
        <p className="mt-1 text-navy/65">{tp("planHint")}</p>
        <Card className="mt-5 p-6">
          <div className="flex flex-wrap gap-1.5">{destinations.map((d) => <Chip key={d.slug} active={picked.includes(d.slug)} onClick={() => setPicked((p) => p.includes(d.slug) ? p.filter((x) => x !== d.slug) : [...p, d.slug])}>{ltx(d.name, locale)}</Chip>)}</div>
          <form className="mt-5 flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); if (!name.trim() || !picked.length) return; addTrip({ name: name.trim(), notes: "", stops: picked, source: "manual" }); setPicked([]); setName(""); push(t("common.saved")); }}>
            <div className="min-w-60 flex-1"><Label htmlFor="plan-name">{t("tourist.tripName")}</Label><Input id="plan-name" value={name} onChange={(e) => setName(e.target.value)} required /></div>
            {hydrated && user ? <Button type="submit" disabled={!picked.length}>{tp("createPlan")} ({picked.length})</Button> : <Button asChild variant="outline"><Link href="/login">{t("common.goToLogin")}</Link></Button>}
            <Button asChild variant="soft"><Link href="/ai-assistant"><Sparkles />{t("nav.ai")}</Link></Button>
          </form>
          <div className="mt-3"><DemoBadge label={t("common.demoMode")} /></div>
        </Card>
      </section>
    </div>
  );
}
