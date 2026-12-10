"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Send, Sparkles, Bot, User, TriangleAlert, Save, RotateCcw, SlidersHorizontal, MapPin, Wallet } from "lucide-react";
import type { AIResponse, TravelType, TripPreferences } from "@/lib/ai/types";
import type { RegionSlug, Season } from "@/types";
import { destinations } from "@/data/destinations";
import { businesses } from "@/data/businesses";
import { regions } from "@/data/regions";
import { ltx } from "@/lib/i18n/content";
import { formatKGS } from "@/lib/utils";
import { buildMapItems } from "@/lib/maps/items";
import { useApp } from "@/store/app-store";
import { useToast } from "@/store/toast";
import { Link } from "@/i18n/navigation";
import { KgMap } from "@/components/maps/map";
import { Card, Chip, Input, Label, Select } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Msg = { role: "user"; content: string } | { role: "assistant"; content: string; data?: AIResponse };

const EXAMPLES_RU = [
  "Куда поехать на выходные из Бишкека?",
  "У меня бюджет 10 000 сом. Подбери поездку на два дня.",
  "Где можно отдохнуть летом с семьёй?",
  "Покажи красивые озёра Кыргызстана.",
  "Подбери недорогой отель в Караколе.",
  "Составь маршрут по Иссык-Кулю на 3 дня.",
  "Куда лучше поехать зимой?",
  "Какие интересные места есть в Ошской области?",
];
const EXAMPLES_EN = ["Where to go for the weekend from Bishkek?", "Plan a 3-day Issyk-Kul itinerary", "Cheap hotel in Karakol", "Family summer trip, budget 40000 som"];
const TYPES: TravelType[] = ["adventure", "nature", "family", "romantic", "cultural", "historical", "relaxation", "budget", "luxury"];
const INTERESTS = ["lakes", "mountains", "history", "yurts", "waterfalls", "ski", "hot-springs"];

async function ask(messages: { role: string; content: string }[], prefs: TripPreferences | undefined, locale: string): Promise<AIResponse> {
  // The static preview (GitHub Pages) has no server, so the demo engine runs in the browser.
  if (process.env.NEXT_PUBLIC_STATIC_EXPORT === "1") {
    const { DemoAIService } = await import("@/lib/ai/demo-engine");
    const service = new DemoAIService();
    const r = await service.chat(messages as never, prefs, locale);
    return { ...r, engine: service.name, live: service.isLive } as AIResponse;
  }
  const res = await fetch("/api/ai/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages, prefs, locale }) });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
}

export function AIAssistant() {
  const t = useTranslations("ai");
  const tc = useTranslations("common");
  const ts = useTranslations("seasons");
  const locale = useLocale();
  const sp = useSearchParams();
  const addTrip = useApp((s) => s.addTrip);
  const push = useToast((s) => s.push);
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "assistant", content: t("welcome") }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ start: "Bishkek", destination: "" as RegionSlug | "", budget: "", travelers: "2", days: "3", season: "" as Season | "", travelType: "" as TravelType | "", interests: [] as string[] });
  const endRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const latest = [...msgs].reverse().find((m): m is Extract<Msg, { role: "assistant" }> & { data: AIResponse } => m.role === "assistant" && !!m.data)?.data;

  const send = async (text: string, prefs?: TripPreferences) => {
    if (!text.trim() || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: text }];
    setMsgs(next);
    setInput("");
    setBusy(true);
    try {
      const data = await ask(next.map((m) => ({ role: m.role, content: m.content })), prefs, locale);
      setMsgs([...next, { role: "assistant", content: data.intro, data }]);
    } catch {
      setMsgs([...next, { role: "assistant", content: t("error") }]);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [msgs, busy]);

  useEffect(() => {
    if (started.current) return;
    const q = sp.get("q");
    if (q) { started.current = true; send(q); return; }
    if (sp.get("auto")) {
      started.current = true;
      const prefs: TripPreferences = { budget: Number(sp.get("budget")) || undefined, days: Number(sp.get("days")) || undefined, travelers: Number(sp.get("travelers")) || undefined, season: (sp.get("season") as Season) || undefined, destination: (sp.get("region") as RegionSlug) || undefined, start: "Bishkek" };
      send(describe(prefs), prefs);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function describe(p: TripPreferences) {
    const ru = locale === "ru" || locale === "ky";
    const parts = [
      ru ? "Составь маршрут" : "Plan a trip",
      p.destination ? `${ru ? "в" : "to"} ${ltx(regions.find((r) => r.slug === p.destination)!.name, locale)}` : "",
      p.days ? (ru ? `на ${p.days} дн.` : `for ${p.days} days`) : "",
      p.travelers ? (ru ? `для ${p.travelers} чел.` : `for ${p.travelers} people`) : "",
      p.budget ? (ru ? `бюджет ${p.budget} сом` : `budget ${p.budget} som`) : "",
      p.season ? (ru ? `сезон: ${p.season}` : `season: ${p.season}`) : "",
    ];
    return parts.filter(Boolean).join(", ");
  }

  const submitForm = (e: React.FormEvent) => {
    e.preventDefault();
    const prefs: TripPreferences = { start: form.start || undefined, destination: form.destination || undefined, budget: Number(form.budget) || undefined, travelers: Number(form.travelers) || undefined, days: Number(form.days) || undefined, season: form.season || undefined, travelType: form.travelType || undefined, interests: form.interests };
    setShowForm(false);
    send(describe(prefs) + (prefs.travelType ? `, ${prefs.travelType}` : "") + (prefs.interests?.length ? `, ${prefs.interests.join(", ")}` : ""), prefs);
  };

  const mapItems = useMemo(() => {
    if (!latest) return [];
    const ids = new Set(latest.places.map((p) => p.id));
    return buildMapItems(locale).filter((i) => ids.has(i.id));
  }, [latest, locale]);

  const saveTrip = (d: AIResponse) => {
    const stops = d.itinerary?.flatMap((x) => x.stops) ?? d.places.filter((p) => p.kind === "destination").map((p) => p.id);
    addTrip({ name: d.intro.slice(0, 60), notes: d.sections.map((s) => `${s.title}:\n- ${s.bullets.join("\n- ")}`).join("\n\n"), stops, source: "ai" });
    push(t("tripSaved"));
  };

  const examples = locale === "ru" || locale === "ky" ? EXAMPLES_RU : [...EXAMPLES_EN, ...EXAMPLES_RU.slice(0, 2)];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
      <Card className="flex h-[calc(100svh-180px)] min-h-[560px] flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-navy/10 px-4 py-3">
          <p className="flex items-center gap-2 text-sm font-bold"><span className="grid size-8 place-items-center rounded-full bg-turquoise text-white"><Sparkles className="size-4" /></span>{t("title")} <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">DEMO</span></p>
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" onClick={() => setShowForm((s) => !s)} aria-expanded={showForm}><SlidersHorizontal />{t("plannerTitle")}</Button>
            <Button variant="ghost" size="sm" onClick={() => setMsgs([{ role: "assistant", content: t("welcome") }])}><RotateCcw /><span className="sr-only sm:not-sr-only">{t("clear")}</span></Button>
          </div>
        </div>
        {showForm && (
          <form onSubmit={submitForm} className="grid gap-3 border-b border-navy/10 bg-mist p-4 sm:grid-cols-4">
            <div className="sm:col-span-2"><Label htmlFor="ai-start">{t("start")}</Label><Input id="ai-start" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></div>
            <div className="sm:col-span-2"><Label htmlFor="ai-dest">{t("destination")}</Label><Select id="ai-dest" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value as RegionSlug })}><option value="">{t("anyRegion")}</option>{regions.map((r) => <option key={r.slug} value={r.slug}>{ltx(r.name, locale)}</option>)}</Select></div>
            <div><Label htmlFor="ai-budget">{t("budget")}</Label><Input id="ai-budget" type="number" min={0} step={500} value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} /></div>
            <div><Label htmlFor="ai-trav">{t("travelersLabel")}</Label><Input id="ai-trav" type="number" min={1} max={30} value={form.travelers} onChange={(e) => setForm({ ...form, travelers: e.target.value })} /></div>
            <div><Label htmlFor="ai-days">{t("duration")}</Label><Input id="ai-days" type="number" min={1} max={21} value={form.days} onChange={(e) => setForm({ ...form, days: e.target.value })} /></div>
            <div><Label htmlFor="ai-season">{t("season")}</Label><Select id="ai-season" value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value as Season })}><option value="">—</option>{(["spring", "summer", "autumn", "winter"] as const).map((s) => <option key={s} value={s}>{ts(s)}</option>)}</Select></div>
            <div className="sm:col-span-4"><Label>{t("travelType")}</Label><div className="flex flex-wrap gap-1.5">{TYPES.map((ty) => <Chip key={ty} active={form.travelType === ty} onClick={() => setForm({ ...form, travelType: form.travelType === ty ? "" : ty })}>{t(`types.${ty}`)}</Chip>)}</div></div>
            <div className="sm:col-span-4"><Label>{t("interests")}</Label><div className="flex flex-wrap gap-1.5">{INTERESTS.map((i) => <Chip key={i} active={form.interests.includes(i)} onClick={() => setForm({ ...form, interests: form.interests.includes(i) ? form.interests.filter((x) => x !== i) : [...form.interests, i] })}>{t(`interestOptions.${i}`)}</Chip>)}</div></div>
            <Button type="submit" className="sm:col-span-4"><Sparkles />{t("plan")}</Button>
          </form>
        )}
        <div className="flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
          {msgs.map((m, i) => (
            <div key={i} className={cn("flex gap-3", m.role === "user" && "flex-row-reverse")}>
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-full", m.role === "user" ? "bg-navy text-white" : "bg-turquoise/15 text-turquoise-dark")}>{m.role === "user" ? <User className="size-4" /> : <Bot className="size-4" />}</span>
              <div className={cn("max-w-[88%] rounded-2xl px-4 py-3 text-[15px]", m.role === "user" ? "bg-navy text-white" : "bg-mist")}>
                <p className="font-semibold">{m.content}</p>
                {m.role === "assistant" && m.data && <Answer d={m.data} onSave={() => saveTrip(m.data!)} />}
              </div>
            </div>
          ))}
          {busy && <div className="flex gap-3"><span className="grid size-8 place-items-center rounded-full bg-turquoise/15 text-turquoise-dark"><Bot className="size-4" /></span><p className="animate-pulse rounded-2xl bg-mist px-4 py-3 text-sm text-navy/60">{t("thinking")}</p></div>}
          {msgs.length === 1 && (
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-navy/50">{t("examples")}</p>
              <div className="flex flex-wrap gap-2">{examples.map((q) => <button key={q} onClick={() => send(q)} className="rounded-full border border-navy/15 bg-white px-3.5 py-2 text-start text-sm hover:border-turquoise cursor-pointer">{q}</button>)}</div>
            </div>
          )}
          <div ref={endRef} />
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t border-navy/10 p-3">
          <label htmlFor="ai-input" className="sr-only">{t("placeholder")}</label>
          <Input id="ai-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder={t("placeholder")} maxLength={2000} autoComplete="off" />
          <Button type="submit" size="icon" disabled={busy || !input.trim()} aria-label={t("send")} className="shrink-0"><Send className="rtl:rotate-180" /></Button>
        </form>
      </Card>

      <div className="space-y-4">
        <Card className="overflow-hidden">
          <p className="flex items-center gap-2 px-4 py-3 text-sm font-bold"><MapPin className="size-4 text-turquoise" />{t("onMap")}</p>
          <div className="h-72"><KgMap items={mapItems} showRegions={!mapItems.length} bounds={mapItems.length ? boundsOf(mapItems.map((i) => i.coords)) : undefined} /></div>
        </Card>
        {latest?.budget && <BudgetCard b={latest.budget} />}
        <p className="flex gap-2 rounded-2xl bg-amber-50 p-3 text-xs text-amber-900 ring-1 ring-amber-200"><TriangleAlert className="size-4 shrink-0" />{t("demoNotice")}</p>
      </div>
    </div>
  );

  function Answer({ d, onSave }: { d: AIResponse; onSave: () => void }) {
    return (
      <div className="mt-3 space-y-4 text-sm">
        {d.sections.map((s) => (
          <div key={s.title}>
            <p className="font-bold text-navy">{s.title}</p>
            <ul className="mt-1 list-disc space-y-1 ps-5 text-navy/80">{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
          </div>
        ))}
        {d.itinerary && (
          <div>
            <p className="font-bold">{t("itinerary")}</p>
            <ol className="mt-2 space-y-2">
              {d.itinerary.map((day) => (
                <li key={day.day} className="rounded-xl bg-white p-3">
                  <p className="text-xs font-bold text-turquoise-dark">{day.day}. {day.title}</p>
                  <p className="mt-1 flex flex-wrap gap-1.5">{day.stops.map((s) => { const x = destinations.find((y) => y.slug === s); return x && <Link key={s} href={`/destinations/${s}`} className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold hover:bg-turquoise/15">{ltx(x.name, locale)}</Link>; })}</p>
                </li>
              ))}
            </ol>
          </div>
        )}
        <div className="flex flex-wrap gap-1.5">
          {d.places.slice(0, 8).map((p) => {
            const dd = p.kind === "destination" ? destinations.find((x) => x.slug === p.id) : undefined;
            const bb = p.kind === "business" ? businesses.find((x) => x.id === p.id) : undefined;
            return <Link key={p.id} href={dd ? `/destinations/${p.id}` : `/places/${p.id}`} className="rounded-full border border-navy/10 bg-white px-2.5 py-1 text-xs font-semibold hover:border-turquoise">{dd ? ltx(dd.name, locale) : `${bb?.name} (demo)`}</Link>;
          })}
        </div>
        {d.budget && <p className="flex items-center gap-1.5 font-semibold"><Wallet className="size-4 text-turquoise" />{t("budgetTitle")}: {formatKGS(d.budget.total, locale)} ({formatKGS(d.budget.perPerson, locale)} {t("perPerson")})</p>}
        <ul className="space-y-1 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">{d.warnings.map((w) => <li key={w} className="flex gap-1.5"><TriangleAlert className="mt-0.5 size-3.5 shrink-0" />{w}</li>)}</ul>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="soft" onClick={onSave}><Save />{t("saveTrip")}</Button>
          {d.followUps.slice(0, 2).map((f) => <Button key={f} size="sm" variant="outline" onClick={() => send(f)}>{f}</Button>)}
        </div>
      </div>
    );
  }

  function BudgetCard({ b }: { b: NonNullable<AIResponse["budget"]> }) {
    const max = Math.max(...b.lines.map((l) => l.amount));
    return (
      <Card className="p-4">
        <p className="flex items-center gap-2 text-sm font-bold"><Wallet className="size-4 text-turquoise" />{t("budgetTitle")}</p>
        <p className="mt-1 text-xs text-navy/50">{tc("days", { count: b.days })} · {tc("travelers", { count: b.travelers })}</p>
        <ul className="mt-3 space-y-2">
          {b.lines.map((l) => (
            <li key={l.key}>
              <div className="flex justify-between text-xs"><span>{t(`budgetLines.${l.key}`)}</span><span className="font-bold tabular-nums">{formatKGS(l.amount, locale)}</span></div>
              <div className="mt-1 h-2 rounded-full bg-mist"><div className="h-full rounded-full bg-turquoise" style={{ width: `${(l.amount / max) * 100}%` }} /></div>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-navy/10 pt-3 font-extrabold"><span>{t("total")}</span><span className="tabular-nums">{formatKGS(b.total, locale)}</span></div>
        {b.userBudget && <p className={cn("mt-1 text-xs font-semibold", b.fits ? "text-emerald-700" : "text-orange-700")}>{t("yourBudget")}: {formatKGS(b.userBudget, locale)}</p>}
        <p className="mt-2 text-[11px] text-navy/50">DEMO DATA</p>
      </Card>
    );
  }
}

function boundsOf(points: [number, number][]): [[number, number], [number, number]] {
  const lats = points.map((p) => p[0]); const lngs = points.map((p) => p[1]);
  const pad = 0.3;
  return [[Math.min(...lats) - pad, Math.min(...lngs) - pad], [Math.max(...lats) + pad, Math.max(...lngs) + pad]];
}
