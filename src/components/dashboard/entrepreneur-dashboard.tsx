"use client";
import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  LayoutDashboard, Building2, PlusCircle, ListChecks, Images, Tags, Star, MessagesSquare, BarChart3, User, Settings,
  BellRing, CheckCircle2, History, ImagePlus, LogOut, RotateCcw,
} from "lucide-react";
import { useApp, type OwnedBusiness } from "@/store/app-store";
import { findPriceNotifications } from "@/lib/prices/notifications";
import { getPriceStatus, daysUntilDue, aggregateStatus } from "@/lib/prices/verification";
import { regions } from "@/data/regions";
import { ltx } from "@/lib/i18n/content";
import { formatKGS } from "@/lib/utils";
import { useToast } from "@/store/toast";
import { Link, useRouter } from "@/i18n/navigation";
import { DashboardShell, RequireRole, useTab } from "./shell";
import { BusinessForm, readImages } from "@/components/forms/business-form";
import { Badge, Card, Input, Label, Select, Textarea } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { PriceStatusBadge } from "@/components/common/badges";
import { LanguageSelector } from "@/components/layout/language-selector";
import type { ModerationStatus } from "@/store/app-store";
import { ModerationHistory } from "./moderation-history";

const statusTone: Record<ModerationStatus, "warn" | "ok" | "danger" | "info"> = { pending: "warn", approved: "ok", rejected: "danger", needs_changes: "info" };

export function ModerationBadge({ status }: { status: ModerationStatus }) {
  const t = useTranslations("entrepreneur.status");
  return <Badge tone={statusTone[status]}>{status === "pending" ? t("pending").toUpperCase() : t(status)}</Badge>;
}

const DEMO_REVIEWS = [
  { id: "own-r1", author: "Aida K.", rating: 5, text: "Very clean and the hosts were helpful." },
  { id: "own-r2", author: "Tom W.", rating: 4, text: "Great location, breakfast could be bigger." },
  { id: "own-r3", author: "Mei L.", rating: 3, text: "Nice place but the Wi-Fi was slow." },
];
const DEMO_MESSAGES = [
  { from: "Sofia R.", text: "Hello! Do you have a family room for 12–14 July?", at: "2 h" },
  { from: "Kenji T.", text: "Is airport transfer possible?", at: "1 d" },
  { from: "Platform moderator", text: "Please add opening hours to your listing.", at: "3 d" },
];

export function EntrepreneurDashboard() {
  return <RequireRole roles={["entrepreneur", "admin"]}><Inner /></RequireRole>;
}

function Inner() {
  const t = useTranslations("entrepreneur");
  const user = useApp((s) => s.user)!;
  const owned = useApp((s) => s.owned);
  const mine = useMemo(() => owned.filter((b) => b.ownerId === user.id), [owned, user.id]);
  const notes = useMemo(() => findPriceNotifications(mine.filter((b) => b.status === "approved").map((b) => ({ businessId: b.id, prices: b.prices }))), [mine]);
  const [active, setTab] = useTab("overview");
  const [picked, setSelected] = useState<string>("");
  const selected = mine.some((b) => b.id === picked) ? picked : mine[0]?.id ?? "";
  const go = (id: string) => { setTab(id); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const biz = mine.find((b) => b.id === selected);

  const tabs = [
    { id: "overview", label: t("tabs.overview"), icon: LayoutDashboard, badge: notes.length },
    { id: "businesses", label: t("tabs.businesses"), icon: Building2 },
    { id: "add", label: t("tabs.add"), icon: PlusCircle },
    { id: "listings", label: t("tabs.listings"), icon: ListChecks },
    { id: "photos", label: t("tabs.photos"), icon: Images },
    { id: "prices", label: t("tabs.prices"), icon: Tags, badge: notes.length },
    { id: "reviews", label: t("tabs.reviews"), icon: Star },
    { id: "messages", label: t("tabs.messages"), icon: MessagesSquare, badge: DEMO_MESSAGES.length },
    { id: "stats", label: t("tabs.stats"), icon: BarChart3 },
    { id: "profile", label: t("tabs.profile"), icon: User },
    { id: "settings", label: t("tabs.settings"), icon: Settings },
  ];
  const picker = mine.length > 1 && ["listings", "photos", "prices", "reviews"].includes(active) && (
    <div className="mb-4 max-w-sm"><Label htmlFor="biz-pick">{t("selectBusiness")}</Label>
      <Select id="biz-pick" value={selected} onChange={(e) => setSelected(e.target.value)}>{mine.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select></div>
  );

  return (
    <DashboardShell title={t("title")} tabs={tabs} active={active} onTab={go} header={<Badge tone="demo">DEMO MODE</Badge>}>
      {picker}
      {active === "overview" && <Overview mine={mine} notes={notes.length} go={go} />}
      {active === "businesses" && <Businesses mine={mine} onOpen={(id) => { setSelected(id); go("listings"); }} />}
      {active === "add" && <AddBusiness onDone={(id) => { setSelected(id); go("businesses"); }} />}
      {(["listings", "photos", "prices", "reviews"].includes(active)) && !biz && <Card className="p-8 text-center text-navy/60">{t("noBusinesses")}</Card>}
      {active === "listings" && biz && <EditListing key={biz.id} biz={biz} />}
      {active === "photos" && biz && <Photos biz={biz} />}
      {active === "prices" && biz && <Prices biz={biz} />}
      {active === "reviews" && biz && <Reviews biz={biz} />}
      {active === "messages" && <Messages />}
      {active === "stats" && <Stats mine={mine} />}
      {active === "profile" && <Profile />}
      {active === "settings" && <SettingsTab />}
    </DashboardShell>
  );
}

function Overview({ mine, notes, go }: { mine: OwnedBusiness[]; notes: number; go: (id: string) => void }) {
  const t = useTranslations("entrepreneur");
  const views = mine.reduce((a, b) => a + b.views.reduce((x, y) => x + y, 0), 0);
  return (
    <div className="space-y-5">
      {notes > 0 ? (
        <Card className="flex flex-wrap items-center gap-4 border-s-4 border-orange-400 p-5">
          <BellRing className="size-8 text-orange-500" />
          <div className="flex-1"><p className="font-extrabold">{t("priceAlert", { count: notes })}</p><p className="text-sm text-navy/65">{t("priceAlertText")}</p></div>
          <Button onClick={() => go("prices")}>{t("confirmPrices")}</Button>
        </Card>
      ) : <Card className="flex items-center gap-3 p-5"><CheckCircle2 className="size-6 text-emerald-500" />{t("allGood")}</Card>}
      <div className="grid gap-4 sm:grid-cols-3">
        {[[mine.length, t("listings")], [views, t("totalViews")], [(DEMO_REVIEWS.reduce((a, r) => a + r.rating, 0) / DEMO_REVIEWS.length).toFixed(1), t("avgRating")]].map(([n, l]) => <Card key={String(l)} className="p-5"><p className="text-sm text-navy/55">{l}</p><p className="text-3xl font-extrabold">{n}</p></Card>)}
      </div>
      <Businesses mine={mine} onOpen={() => go("listings")} />
      <p className="text-xs text-navy/50">{t("statsDemo")}</p>
    </div>
  );
}

function Businesses({ mine, onOpen }: { mine: OwnedBusiness[]; onOpen: (id: string) => void }) {
  const t = useTranslations();
  const locale = useLocale();
  if (!mine.length) return <Card className="p-8 text-center text-navy/60">{t("entrepreneur.noBusinesses")}</Card>;
  return (
    <div className="grid gap-3">
      {mine.map((b) => (
        <Card key={b.id} className="flex flex-wrap items-center gap-4 p-4">
          <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-mist">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {b.photos[0] ? <img src={b.photos[0]} alt="" className="size-full object-cover" /> : <Building2 className="size-6 text-navy/30" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-extrabold">{b.name}</p>
            <p className="text-sm text-navy/60">{t(`business.types.${b.type}`)} · {b.city}, {ltx(regions.find((r) => r.slug === b.region)!.name, locale)}</p>
            {b.moderationNote && <p className="mt-1 text-xs text-navy/70"><strong>{t("entrepreneur.moderatorNote")}:</strong> {b.moderationNote}</p>}
            <ModerationHistory log={b.moderationLog} />
          </div>
          <div className="flex flex-wrap items-center gap-2"><ModerationBadge status={b.status} />{b.prices.length > 0 && <PriceStatusBadge status={aggregateStatus(b.prices)} />}</div>
          <Button variant="outline" size="sm" onClick={() => onOpen(b.id)}>{t("common.edit")}</Button>
        </Card>
      ))}
    </div>
  );
}

function AddBusiness({ onDone }: { onDone: (id: string) => void }) {
  const t = useTranslations("entrepreneur");
  const submit = useApp((s) => s.submitBusiness);
  const push = useToast((s) => s.push);
  return (
    <Card className="p-6">
      <h2 className="mb-1 text-xl font-extrabold">{t("tabs.add")}</h2>
      <p className="mb-5 text-sm text-navy/60">{t("photosHint")}</p>
      <BusinessForm submitLabel={t("form.submit")} onSubmit={(v, photos) => {
        const id = submit({ ...v, lat: v.lat === "" ? undefined : v.lat, lng: v.lng === "" ? undefined : v.lng, photos });
        push(t("submitted"));
        onDone(id);
      }} />
    </Card>
  );
}

function EditListing({ biz }: { biz: OwnedBusiness }) {
  const t = useTranslations("entrepreneur");
  const tc = useTranslations("common");
  const update = useApp((s) => s.updateBusiness);
  const push = useToast((s) => s.push);
  return (
    <Card className="p-6">
      <div className="mb-5 flex flex-wrap items-center gap-2"><h2 className="text-xl font-extrabold">{biz.name}</h2><ModerationBadge status={biz.status} /></div>
      <BusinessForm submitLabel={t("form.editSave")} photos={biz.photos}
        defaultValues={{ name: biz.name, type: biz.type, description: biz.description.length >= 20 ? biz.description : `${biz.description} `.padEnd(20, "."), region: biz.region, city: biz.city, address: biz.address, lat: biz.lat ?? "", lng: biz.lng ?? "", phone: biz.phone, email: biz.email, website: biz.website, social: biz.social, hours: biz.hours, priceMin: biz.priceMin, priceMax: biz.priceMax, services: biz.services, seasons: biz.seasons }}
        onSubmit={(v, photos) => { update(biz.id, { ...v, lat: v.lat === "" ? undefined : v.lat, lng: v.lng === "" ? undefined : v.lng, photos }); push(tc("saved")); }} />
    </Card>
  );
}

function Photos({ biz }: { biz: OwnedBusiness }) {
  const t = useTranslations();
  const update = useApp((s) => s.updateBusiness);
  return (
    <Card className="p-6">
      <h2 className="text-xl font-extrabold">{t("entrepreneur.tabs.photos")} · {biz.name}</h2>
      <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-navy/15 bg-mist p-8 font-semibold text-navy/60 hover:border-turquoise">
        <ImagePlus className="size-6" />{t("entrepreneur.uploadPhotos")}
        <input type="file" accept="image/*" multiple className="sr-only" onChange={async (e) => update(biz.id, { photos: [...biz.photos, ...(await readImages(e.target.files))].slice(0, 8) })} />
      </label>
      <p className="mt-2 text-xs text-navy/50">{t("entrepreneur.photosHint")}</p>
      {biz.photos.length === 0 ? <p className="mt-6 text-navy/60">{t("entrepreneur.noPhotos")}</p> : (
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {biz.photos.map((p, i) => (
            <li key={i} className="group relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p} alt="" className="aspect-square w-full rounded-2xl object-cover" />
              <Button size="sm" variant="danger" className="absolute bottom-2 end-2" onClick={() => update(biz.id, { photos: biz.photos.filter((_, j) => j !== i) })}>{t("common.delete")}</Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function Prices({ biz }: { biz: OwnedBusiness }) {
  const t = useTranslations("entrepreneur");
  const locale = useLocale();
  const changePrice = useApp((s) => s.changePrice);
  const confirmPrices = useApp((s) => s.confirmPrices);
  const push = useToast((s) => s.push);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [agree, setAgree] = useState(false);
  const [checkedOn, setCheckedOn] = useState(() => new Date().toISOString().slice(0, 10));
  const pending = biz.status !== "approved";
  return (
    <div className="space-y-5">
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[620px] text-sm">
          <thead className="bg-mist text-xs uppercase text-navy/50"><tr><th className="p-3 text-start">{t("priceItem")}</th><th className="p-3 text-end">KGS</th><th className="p-3">{t("newAmount")}</th><th className="p-3 text-start">{t("priceStatus")}</th></tr></thead>
          <tbody className="divide-y divide-navy/5">
            {biz.prices.map((p) => {
              const st = getPriceStatus(p);
              const due = daysUntilDue(p);
              return (
                <tr key={p.id}>
                  <td className="p-3"><p className="font-semibold">{ltx(p.label, locale)}</p><p className="text-xs text-navy/50">{p.lastVerifiedAt ? `${p.lastVerifiedAt.slice(0, 10)} · ${p.verifiedBy}` : "—"}</p></td>
                  <td className="whitespace-nowrap p-3 text-end font-bold tabular-nums">{formatKGS(p.amount, locale)}</td>
                  <td className="p-3">
                    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const v = Number(draft[p.id]); if (v >= 0 && draft[p.id] !== "") { changePrice(biz.id, p.id, v); setDraft({ ...draft, [p.id]: "" }); } }}>
                      <Input type="number" min={0} aria-label={t("newAmount")} value={draft[p.id] ?? ""} onChange={(e) => setDraft({ ...draft, [p.id]: e.target.value })} className="h-9 w-28" />
                      <Button size="sm" variant="outline" type="submit">{t("changePrice")}</Button>
                    </form>
                  </td>
                  <td className="p-3"><PriceStatusBadge status={st} />{st === "recently_verified" && <p className="mt-1 text-xs text-navy/50">{t("dueIn", { count: due })}</p>}{st === "needs_verification" && <p className="mt-1 text-xs text-orange-700">{t("overdue")}</p>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
      <Card className="p-5">
        <h3 className="flex items-center gap-2 font-extrabold"><CheckCircle2 className="size-5 text-turquoise" />{t("confirmPrices")}</h3>
        <p className="mt-1 text-sm text-navy/65">{t("priceAlertText")}</p>
        <form className="mt-4 grid gap-3 sm:grid-cols-[200px_1fr]" onSubmit={(e) => { e.preventDefault(); if (!agree) return; confirmPrices(biz.id, new Date(checkedOn).toISOString()); setAgree(false); push(t("allGood")); }}>
          <div><Label htmlFor="checked-on">{t("checkedOn")}</Label><Input id="checked-on" type="date" max={new Date().toISOString().slice(0, 10)} value={checkedOn} onChange={(e) => setCheckedOn(e.target.value)} /></div>
          <label className="flex items-start gap-2 self-end text-sm"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 size-4 accent-turquoise" />{t("confirmCheckbox")}</label>
          <Button type="submit" disabled={!agree || pending} className="w-fit">{t("confirmPrices")}</Button>
          {pending && <p className="self-center text-xs text-navy/55">{t("status.pending")}</p>}
        </form>
      </Card>
      <Card className="p-5">
        <h3 className="flex items-center gap-2 font-extrabold"><History className="size-5 text-turquoise" />{t("history")}</h3>
        <ul className="mt-3 divide-y divide-navy/5 text-sm">
          {biz.priceHistory.slice(0, 20).map((h) => {
            const p = biz.prices.find((x) => x.id === h.priceId);
            return <li key={h.id} className="flex flex-wrap justify-between gap-2 py-2"><span><strong>{p ? ltx(p.label, locale) : h.priceId}</strong> — {formatKGS(h.amount, locale)} · {t(`historyActions.${h.action}`)}{h.note ? ` (${h.note})` : ""}</span><span className="text-xs text-navy/50">{new Date(h.at).toLocaleDateString(locale)} · {h.by}</span></li>;
          })}
        </ul>
      </Card>
    </div>
  );
}

function Reviews({ biz }: { biz: OwnedBusiness }) {
  const t = useTranslations();
  const reply = useApp((s) => s.replyToReview);
  const [draft, setDraft] = useState<Record<string, string>>({});
  return (
    <div className="space-y-3">
      {DEMO_REVIEWS.map((r) => (
        <Card key={r.id} className="p-4">
          <p className="font-bold">{r.author} <span className="text-amber-500">{"★".repeat(r.rating)}</span> <Badge tone="demo">{t("reviews.demoLabel")}</Badge></p>
          <p className="mt-1 text-sm">{r.text}</p>
          {biz.reviewReplies[r.id] ? <p className="mt-2 rounded-xl bg-mist p-2.5 text-sm"><strong>{t("reviews.ownerReply")}:</strong> {biz.reviewReplies[r.id]}</p> : (
            <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (draft[r.id]?.trim()) reply(biz.id, r.id, draft[r.id].trim()); }}>
              <Textarea aria-label={t("entrepreneur.reply")} placeholder={t("entrepreneur.replyPlaceholder")} value={draft[r.id] ?? ""} onChange={(e) => setDraft({ ...draft, [r.id]: e.target.value })} className="min-h-11" />
              <Button type="submit" variant="outline">{t("entrepreneur.reply")}</Button>
            </form>
          )}
        </Card>
      ))}
    </div>
  );
}

function Messages() {
  const t = useTranslations("entrepreneur");
  return (
    <Card className="divide-y divide-navy/5">
      <p className="bg-amber-50 p-3 text-xs text-amber-900">{t("messagesDemo")}</p>
      {DEMO_MESSAGES.map((m) => <div key={m.text} className="flex gap-3 p-4"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-sand font-bold">{m.from[0]}</span><div className="flex-1"><p className="font-bold">{m.from} <span className="text-xs font-normal text-navy/50">· {m.at}</span></p><p className="text-sm text-navy/75">{m.text}</p></div></div>)}
    </Card>
  );
}

function Stats({ mine }: { mine: OwnedBusiness[] }) {
  const t = useTranslations("entrepreneur");
  const days = Array.from({ length: 7 }, (_, i) => mine.reduce((a, b) => a + (b.views[i] ?? 0), 0));
  const max = Math.max(1, ...days);
  return (
    <Card className="p-6">
      <h2 className="font-extrabold">{t("views7")}</h2>
      <div className="mt-6 flex h-48 items-end gap-3" role="img" aria-label={days.join(", ")}>
        {days.map((v, i) => <div key={i} className="flex flex-1 flex-col items-center gap-1"><span className="text-xs font-bold tabular-nums">{v}</span><div className="w-full rounded-t-lg bg-turquoise" style={{ height: `${(v / max) * 100}%`, minHeight: 4 }} /><span className="text-xs text-navy/50">D{i + 1}</span></div>)}
      </div>
      <p className="mt-4 text-xs text-navy/50">{t("statsDemo")}</p>
    </Card>
  );
}

function Profile() {
  const t = useTranslations();
  const user = useApp((s) => s.user)!;
  const update = useApp((s) => s.updateProfile);
  const push = useToast((s) => s.push);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  return (
    <Card className="p-6">
      <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); update({ name, email }); push(t("common.saved")); }}>
        <div><Label htmlFor="ep-name">{t("auth.name")}</Label><Input id="ep-name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} /></div>
        <div><Label htmlFor="ep-email">{t("auth.email")}</Label><Input id="ep-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
        <Button type="submit" className="w-fit">{t("common.save")}</Button>
      </form>
    </Card>
  );
}

function SettingsTab() {
  const t = useTranslations();
  const router = useRouter();
  const { signOut, resetDemo } = useApp();
  return (
    <Card className="space-y-5 p-6">
      <div><Label>{t("nav.language")}</Label><LanguageSelector align="start" /></div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" asChild><Link href="/get-started">{t("nav.changeRole")}</Link></Button>
        <Button variant="outline" onClick={() => { signOut(); router.push("/"); }}><LogOut />{t("nav.logout")}</Button>
        <Button variant="danger" onClick={() => { resetDemo(); router.push("/"); }}><RotateCcw />{t("tourist.resetDemo")}</Button>
      </div>
    </Card>
  );
}
