"use client";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Check, X, PencilLine, Inbox, CheckCheck } from "lucide-react";
import { useApp, type ModerationStatus } from "@/store/app-store";
import { regions } from "@/data/regions";
import { ltx } from "@/lib/i18n/content";
import { formatKGS } from "@/lib/utils";
import { useToast } from "@/store/toast";
import { DashboardShell, RequireRole } from "./shell";
import { ModerationBadge } from "./entrepreneur-dashboard";
import { Card, Textarea, Badge } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";

export function AdminModeration() {
  return <RequireRole roles={["admin"]}><Inner /></RequireRole>;
}

function Inner() {
  const t = useTranslations();
  const ta = useTranslations("admin");
  const locale = useLocale();
  const owned = useApp((s) => s.owned);
  const moderate = useApp((s) => s.moderate);
  const push = useToast((s) => s.push);
  const [tab, setTab] = useState("queue");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const queue = owned.filter((b) => b.status === "pending");
  const done = owned.filter((b) => b.status !== "pending");
  const list = tab === "queue" ? queue : done;
  const act = (id: string, status: ModerationStatus) => { moderate(id, status, notes[id]?.trim() || undefined); push(`${t(`entrepreneur.status.${status}`)}`); };
  return (
    <DashboardShell title={ta("title")} active={tab} onTab={setTab} header={<p className="text-navy/60">{ta("subtitle")}</p>}
      tabs={[{ id: "queue", label: ta("queue"), icon: Inbox, badge: queue.length }, { id: "processed", label: ta("processed"), icon: CheckCheck }]}>
      {list.length === 0 && <Card className="p-8 text-center text-navy/60">{ta("empty")}</Card>}
      <div className="space-y-4">
        {list.map((b) => (
          <Card key={b.id} className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-lg font-extrabold">{b.name}</p>
                <p className="text-sm text-navy/60">{t(`business.types.${b.type}`)} · {b.city}, {ltx(regions.find((r) => r.slug === b.region)!.name, locale)} · {ta("submittedBy", { name: b.ownerName })} · {new Date(b.submittedAt).toLocaleDateString(locale)}</p>
              </div>
              <ModerationBadge status={b.status} />
            </div>
            <p className="mt-3 text-sm">{b.description}</p>
            <dl className="mt-3 grid gap-x-6 gap-y-1 text-xs text-navy/70 sm:grid-cols-2">
              <div><dt className="inline font-semibold">{t("entrepreneur.form.address")}: </dt><dd className="inline">{b.address || t("common.infoNA")}</dd></div>
              <div><dt className="inline font-semibold">{t("entrepreneur.form.phone")}: </dt><dd className="inline">{b.phone || t("common.infoNA")}</dd></div>
              <div><dt className="inline font-semibold">{t("business.priceRange")}: </dt><dd className="inline">{formatKGS(b.priceMin, locale)} – {formatKGS(b.priceMax, locale)}</dd></div>
              <div><dt className="inline font-semibold">Lat/Lng: </dt><dd className="inline">{b.lat ?? "—"}, {b.lng ?? "—"}</dd></div>
            </dl>
            {b.photos.length > 0 && (
              <div className="mt-3 flex gap-2">
                {b.photos.slice(0, 4).map((p, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={i} src={p} alt="" className="size-16 rounded-lg object-cover" />
                ))}
              </div>
            )}
            {b.ownerId === "demo-other" && <Badge tone="demo" className="mt-3">{t("common.demo")}</Badge>}
            {b.moderationNote && <p className="mt-3 rounded-xl bg-mist p-2.5 text-sm"><strong>{t("entrepreneur.moderatorNote")}:</strong> {b.moderationNote}</p>}
            {tab === "queue" && (
              <div className="mt-4 space-y-3 border-t border-navy/10 pt-4">
                <Textarea aria-label={ta("note")} placeholder={ta("note")} value={notes[b.id] ?? ""} onChange={(e) => setNotes({ ...notes, [b.id]: e.target.value })} className="min-h-16" />
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => act(b.id, "approved")}><Check />{ta("approve")}</Button>
                  <Button variant="outline" onClick={() => act(b.id, "needs_changes")}><PencilLine />{ta("needsChanges")}</Button>
                  <Button variant="danger" onClick={() => act(b.id, "rejected")}><X />{ta("reject")}</Button>
                </div>
              </div>
            )}
            {tab === "processed" && <Button variant="ghost" size="sm" className="mt-3" onClick={() => moderate(b.id, "pending")}>↺ {t("entrepreneur.status.pending")}</Button>}
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}
