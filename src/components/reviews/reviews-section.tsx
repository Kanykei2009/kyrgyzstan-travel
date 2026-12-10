"use client";
import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FlaskConical, MessageSquareReply } from "lucide-react";
import type { Review } from "@/types";
import { useApp } from "@/store/app-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { useToast } from "@/store/toast";
import { Stars } from "@/components/common/stars";
import { Badge, Card, Label, Select, Textarea } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { ltx } from "@/lib/i18n/content";

type Row = { id: string; author: string; rating: number; date: string; text: string; demo: boolean; mine?: boolean; reply?: string };

export function ReviewsSection({ reviews, targetId, allowWrite = true }: { reviews: Review[]; targetId?: string; allowWrite?: boolean }) {
  const t = useTranslations("reviews");
  const tc = useTranslations("common");
  const locale = useLocale();
  const hydrated = useHydrated();
  const user = useApp((s) => s.user);
  const mine = useApp((s) => s.myReviews);
  const addReview = useApp((s) => s.addReview);
  const push = useToast((s) => s.push);
  const [sort, setSort] = useState<"newest" | "highest" | "lowest">("newest");
  const [filter, setFilter] = useState(0);
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [text, setText] = useState("");

  const rows: Row[] = useMemo(() => {
    const base: Row[] = reviews.map((r) => ({ id: r.id, author: r.author, rating: r.rating, date: r.date, text: ltx(r.text, locale), demo: r.isDemo, reply: r.reply }));
    const own: Row[] = hydrated && targetId ? mine.filter((m) => m.targetId === targetId).map((m) => ({ id: m.id, author: user?.name ?? "You", rating: m.rating, date: m.date.slice(0, 10), text: m.text, demo: true, mine: true })) : [];
    let all = [...own, ...base];
    if (filter) all = all.filter((r) => r.rating === filter);
    return all.sort((a, b) => (sort === "newest" ? b.date.localeCompare(a.date) : sort === "highest" ? b.rating - a.rating : a.rating - b.rating));
  }, [reviews, mine, hydrated, targetId, filter, sort, locale, user]);

  const all = [...reviews.map((r) => r.rating), ...(hydrated && targetId ? mine.filter((m) => m.targetId === targetId).map((m) => m.rating) : [])];
  const avg = all.length ? all.reduce((a, b) => a + b, 0) / all.length : 0;
  const dist = [5, 4, 3, 2, 1].map((s) => ({ s, n: all.filter((r) => r === s).length }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetId || text.trim().length < 3) return;
    addReview({ targetId, rating, text: text.trim() });
    setText("");
    push(t("yours"), "ok");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <Card className="h-fit p-5">
        <p className="text-sm font-semibold text-navy/60">{t("average")}</p>
        <p className="mt-1 flex items-end gap-2"><span className="text-5xl font-extrabold">{avg.toFixed(1)}</span><Stars value={avg} size="md" className="mb-2" /></p>
        <p className="text-sm text-navy/60">{t("count", { count: all.length })}</p>
        <ul className="mt-4 space-y-1.5">
          {dist.map(({ s, n }) => (
            <li key={s}>
              <button onClick={() => setFilter(filter === s ? 0 : s)} className={`flex w-full items-center gap-2 rounded-lg px-1 text-xs cursor-pointer ${filter === s ? "bg-turquoise/10" : ""}`}>
                <span className="w-3">{s}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-mist"><span className="block h-full rounded-full bg-amber-400" style={{ width: `${all.length ? (n / all.length) * 100 : 0}%` }} /></span>
                <span className="w-5 text-end text-navy/50">{n}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex gap-1.5 rounded-xl bg-amber-50 p-2.5 text-xs text-amber-900"><FlaskConical className="size-4 shrink-0" />{t("realNotice")}</p>
      </Card>
      <div>
        <div className="mb-4 flex flex-wrap gap-2">
          <Select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="w-auto">
            <option value="newest">{t("sortNewest")}</option><option value="highest">{t("sortHighest")}</option><option value="lowest">{t("sortLowest")}</option>
          </Select>
          <Select aria-label="Filter" value={filter} onChange={(e) => setFilter(Number(e.target.value))} className="w-auto">
            <option value={0}>{t("allRatings")}</option>{[5, 4, 3, 2, 1].map((s) => <option key={s} value={s}>{t("stars", { count: s })}</option>)}
          </Select>
        </div>
        {rows.length === 0 && <p className="text-navy/60">{t("none")}</p>}
        <ul className="space-y-3">
          {rows.slice(0, 12).map((r) => (
            <li key={r.id} className="rounded-2xl bg-white p-4 shadow-soft ring-1 ring-navy/5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="grid size-9 place-items-center rounded-full bg-sand font-bold">{r.author.slice(0, 1)}</span>
                <span className="font-bold">{r.author}</span>
                <Stars value={r.rating} />
                <span className="text-xs text-navy/50">{r.date}</span>
                {r.mine ? <Badge tone="info">{t("yours")}</Badge> : r.demo && <Badge tone="demo">{t("demoLabel")}</Badge>}
              </div>
              <p className="mt-2 text-sm text-navy/80">{r.text}</p>
              {r.reply && <p className="mt-2 flex gap-2 rounded-xl bg-mist p-2.5 text-sm"><MessageSquareReply className="size-4 shrink-0 text-turquoise" /><span><strong>{t("ownerReply")}:</strong> {r.reply}</span></p>}
            </li>
          ))}
        </ul>
        {allowWrite && targetId && (
          <Card className="mt-6 p-5">
            <h3 className="text-lg font-extrabold">{t("write")}</h3>
            {hydrated && user ? (
              <form onSubmit={submit} className="mt-3 space-y-3">
                <div>
                  <Label>{t("yourRating")}</Label>
                  <div className="flex gap-1" role="radiogroup">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button key={s} type="button" role="radio" aria-checked={rating === s} aria-label={t("stars", { count: s })} onClick={() => setRating(s as typeof rating)} className="cursor-pointer text-2xl leading-none">
                        <span className={s <= rating ? "text-amber-400" : "text-navy/20"}>★</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div><Label htmlFor="rev-text">{t("yourText")}</Label><Textarea id="rev-text" value={text} onChange={(e) => setText(e.target.value)} minLength={3} required /></div>
                <Button type="submit">{t("submit")}</Button>
              </form>
            ) : (
              <p className="mt-2 text-sm text-navy/70">{tc("signInRequired")} <Link href="/login" className="font-bold text-turquoise-dark underline">{tc("goToLogin")}</Link></p>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
