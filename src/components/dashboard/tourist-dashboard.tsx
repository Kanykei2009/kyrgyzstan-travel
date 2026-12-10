"use client";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { User, Heart, Map as MapIcon, ListChecks, Star, Activity, Settings, Plus, Trash2, Sparkles, LogOut, RotateCcw } from "lucide-react";
import { useApp } from "@/store/app-store";
import { destinations } from "@/data/destinations";
import { businesses, foodTypes } from "@/data/businesses";
import { regions } from "@/data/regions";
import { ltx } from "@/lib/i18n/content";
import { countryName } from "@/data/countries";
import { Link, useRouter } from "@/i18n/navigation";
import { useToast } from "@/store/toast";
import { DashboardShell, RequireRole, useTab } from "./shell";
import { DestinationCard } from "@/components/cards/destination-card";
import { BusinessCard } from "@/components/cards/business-card";
import { RegionCard } from "@/components/cards/region-card";
import { Card, Input, Label, Select, Textarea, Badge } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { LanguageSelector } from "@/components/layout/language-selector";

export function TouristDashboard() {
  return <RequireRole roles={["tourist", "entrepreneur", "admin"]}><Inner /></RequireRole>;
}

function Inner() {
  const t = useTranslations();
  const tt = useTranslations("tourist");
  const locale = useLocale();
  const router = useRouter();
  const push = useToast((s) => s.push);
  const s = useApp();
  const [active, setTab] = useTab("profile");
  const go = (id: string) => { setTab(id); };
  const user = s.user!;

  const favD = s.favorites.filter((f) => f.kind === "destination").map((f) => destinations.find((d) => d.slug === f.id)).filter(Boolean);
  const favB = s.favorites.filter((f) => f.kind === "business").map((f) => businesses.find((b) => b.id === f.id)).filter(Boolean);
  const favR = s.favorites.filter((f) => f.kind === "region").map((f) => regions.find((r) => r.slug === f.id)).filter(Boolean);
  const hotels = favB.filter((b) => !foodTypes.includes(b!.type));
  const food = favB.filter((b) => foodTypes.includes(b!.type));

  const tabs = [
    { id: "profile", label: tt("tabs.profile"), icon: User },
    { id: "favorites", label: tt("tabs.favorites"), icon: Heart, badge: s.favorites.length },
    { id: "trips", label: tt("tabs.trips"), icon: MapIcon, badge: s.trips.length },
    { id: "plans", label: tt("tabs.plans"), icon: ListChecks },
    { id: "reviews", label: tt("tabs.reviews"), icon: Star },
    { id: "activity", label: tt("tabs.activity"), icon: Activity },
    { id: "settings", label: tt("tabs.settings"), icon: Settings },
  ];

  return (
    <DashboardShell title={tt("title")} tabs={tabs} active={active} onTab={go} header={<Badge tone="demo">{t("common.demoMode")}</Badge>}>
      {active === "profile" && <Profile />}
      {active === "favorites" && (
        <div className="space-y-10">
          {s.favorites.length === 0 && <Card className="p-8 text-center text-navy/60">{tt("noFavorites")} <Link href="/destinations" className="font-bold text-turquoise-dark">{t("nav.destinations")} →</Link></Card>}
          {favD.length > 0 && <section><h2 className="mb-3 text-xl font-extrabold">{tt("savedDestinations")}</h2><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{favD.map((d) => <DestinationCard key={d!.slug} d={d!} compact />)}</div></section>}
          {hotels.length > 0 && <section><h2 className="mb-3 text-xl font-extrabold">{tt("savedHotels")}</h2><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{hotels.map((b) => <BusinessCard key={b!.id} b={b!} />)}</div></section>}
          {food.length > 0 && <section><h2 className="mb-3 text-xl font-extrabold">{tt("savedRestaurants")}</h2><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{food.map((b) => <BusinessCard key={b!.id} b={b!} />)}</div></section>}
          {favR.length > 0 && <section><h2 className="mb-3 text-xl font-extrabold">{tt("savedRegions")}</h2><div className="grid gap-4 sm:grid-cols-2">{favR.map((r) => <RegionCard key={r!.slug} r={r!} />)}</div></section>}
        </div>
      )}
      {(active === "trips" || active === "plans") && <Trips planMode={active === "plans"} />}
      {active === "reviews" && (
        <div className="space-y-3">
          {s.myReviews.length === 0 && <Card className="p-8 text-center text-navy/60">{t("reviews.none")}</Card>}
          {s.myReviews.map((r) => {
            const d = destinations.find((x) => x.slug === r.targetId); const b = businesses.find((x) => x.id === r.targetId);
            return <Card key={r.id} className="p-4"><p className="font-bold"><Link href={d ? `/destinations/${d.slug}` : `/places/${b?.id}`} className="hover:text-turquoise-dark">{d ? ltx(d.name, locale) : b?.name}</Link> · <span className="text-amber-500">{"★".repeat(r.rating)}</span></p><p className="mt-1 text-sm">{r.text}</p><p className="mt-1 text-xs text-navy/50">{r.date.slice(0, 10)} · {t("reviews.yours")}</p></Card>;
          })}
        </div>
      )}
      {active === "activity" && (
        <Card className="divide-y divide-navy/5">
          {s.activity.length === 0 && <p className="p-6 text-navy/60">{tt("noActivity")}</p>}
          {s.activity.map((a) => <div key={a.id} className="flex items-center justify-between gap-3 p-3 text-sm"><span>{a.label}</span><time className="shrink-0 text-xs text-navy/50">{new Date(a.at).toLocaleString(locale)}</time></div>)}
        </Card>
      )}
      {active === "settings" && (
        <Card className="space-y-5 p-6">
          <div><Label>{t("nav.language")}</Label><LanguageSelector align="start" /></div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" asChild><Link href="/get-started">{t("nav.changeRole")}</Link></Button>
            <Button variant="outline" onClick={() => { s.signOut(); push(t("auth.loggedOut"), "info"); router.push("/"); }}><LogOut />{t("nav.logout")}</Button>
          </div>
          <div className="border-t border-navy/10 pt-5">
            <p className="text-sm text-navy/60">{tt("resetConfirm")}</p>
            <Button variant="danger" className="mt-3" onClick={() => { s.resetDemo(); router.push("/"); }}><RotateCcw />{tt("resetDemo")}</Button>
          </div>
        </Card>
      )}
    </DashboardShell>
  );

  function Profile() {
    const [name, setName] = useState(user.name);
    const [country, setCountry] = useState(user.country);
    return (
      <Card className="p-6">
        <div className="flex items-center gap-4">
          <span className="grid size-16 place-items-center rounded-2xl bg-sand text-2xl font-extrabold">{user.name.slice(0, 1).toUpperCase()}</span>
          <div><p className="text-xl font-extrabold">{user.name}</p><p className="text-sm text-navy/60">{user.email} · {countryName(user.country, locale)} · {user.role}</p><p className="text-xs text-navy/45">{tt("memberSince")} {new Date(user.createdAt).toLocaleDateString(locale)}</p></div>
        </div>
        <form className="mt-6 grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); s.updateProfile({ name, country }); push(t("common.saved")); }}>
          <div><Label htmlFor="p-name">{t("auth.name")}</Label><Input id="p-name" value={name} onChange={(e) => setName(e.target.value)} minLength={2} required /></div>
          <div><Label htmlFor="p-country">{t("auth.country")}</Label><Input id="p-country" value={country} onChange={(e) => setCountry(e.target.value.toUpperCase().slice(0, 5))} /></div>
          <Button type="submit" className="w-fit">{t("common.save")}</Button>
        </form>
        <div className="mt-6 grid grid-cols-3 gap-3 text-center">
          {[[s.favorites.length, tt("tabs.favorites")], [s.trips.length, tt("tabs.trips")], [s.myReviews.length, tt("tabs.reviews")]].map(([n, l]) => <div key={l} className="rounded-2xl bg-mist p-3"><p className="text-2xl font-extrabold">{n}</p><p className="text-xs text-navy/60">{l}</p></div>)}
        </div>
      </Card>
    );
  }

  function Trips({ planMode }: { planMode: boolean }) {
    const [name, setName] = useState("");
    const [date, setDate] = useState("");
    const [notes, setNotes] = useState("");
    const list = planMode ? s.trips.filter((x) => x.source === "ai") : s.trips;
    return (
      <div className="space-y-6">
        {!planMode && (
          <Card className="p-5">
            <h2 className="flex items-center gap-2 text-lg font-extrabold"><Plus className="size-5" />{tt("newTrip")}</h2>
            <form className="mt-3 grid gap-3 sm:grid-cols-[1fr_180px_auto]" onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; s.addTrip({ name: name.trim(), startDate: date || undefined, notes, stops: [], source: "manual" }); setName(""); setNotes(""); push(t("common.saved")); }}>
              <div><Label htmlFor="trip-name">{tt("tripName")}</Label><Input id="trip-name" value={name} onChange={(e) => setName(e.target.value)} required /></div>
              <div><Label htmlFor="trip-date">{tt("startDate")}</Label><Input id="trip-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
              <Button type="submit" className="self-end">{t("common.save")}</Button>
              <div className="sm:col-span-3"><Label htmlFor="trip-notes">{tt("notes")}</Label><Textarea id="trip-notes" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
            </form>
          </Card>
        )}
        {list.length === 0 && <Card className="p-8 text-center text-navy/60">{tt("noTrips")} <Link href="/ai-assistant" className="font-bold text-turquoise-dark">{t("nav.ai")} →</Link></Card>}
        {list.map((trip) => (
          <Card key={trip.id} className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div><h3 className="text-lg font-extrabold">{trip.name}</h3><p className="text-xs text-navy/50">{trip.startDate ?? "—"} {trip.source === "ai" && <Badge tone="info" className="ms-1"><Sparkles className="size-3" />{tt("fromAi")}</Badge>}</p></div>
              <Button variant="ghost" size="sm" onClick={() => s.removeTrip(trip.id)} aria-label={t("common.delete")}><Trash2 />{t("common.delete")}</Button>
            </div>
            <p className="mt-3 text-xs font-bold uppercase text-navy/50">{tt("stops")}</p>
            <ol className="mt-1 flex flex-wrap gap-2">
              {trip.stops.map((st, i) => { const d = destinations.find((x) => x.slug === st); return d && <li key={st + i} className="flex items-center gap-1 rounded-full bg-mist px-3 py-1 text-sm"><span className="text-navy/40">{i + 1}.</span><Link href={`/destinations/${d.slug}`} className="hover:underline">{ltx(d.name, locale)}</Link><button aria-label={t("common.delete")} onClick={() => s.updateTrip(trip.id, { stops: trip.stops.filter((_, j) => j !== i) })} className="ms-1 text-navy/40 hover:text-red-600 cursor-pointer">×</button></li>; })}
            </ol>
            <div className="mt-3 flex flex-wrap gap-2">
              <Select aria-label={tt("addStop")} className="w-auto" value="" onChange={(e) => e.target.value && s.updateTrip(trip.id, { stops: [...trip.stops, e.target.value] })}>
                <option value="">+ {tt("addStop")}</option>
                {[...favD.map((d) => d!), ...destinations.filter((d) => !favD.includes(d))].map((d) => <option key={d.slug} value={d.slug}>{ltx(d.name, locale)}</option>)}
              </Select>
            </div>
            <Label htmlFor={`n-${trip.id}`} className="mt-4">{tt("notes")}</Label>
            <Textarea id={`n-${trip.id}`} defaultValue={trip.notes} onBlur={(e) => s.updateTrip(trip.id, { notes: e.target.value })} />
          </Card>
        ))}
      </div>
    );
  }
}
