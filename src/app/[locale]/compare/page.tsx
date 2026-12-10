import { getTranslations, setRequestLocale } from "next-intl/server";
import { businesses, foodTypes, stayTypes } from "@/data/businesses";
import { regions } from "@/data/regions";
import { ltx } from "@/lib/i18n/content";
import { formatKGS } from "@/lib/utils";
import type { BusinessType } from "@/types";
import { PageHeader } from "@/components/common/page-header";
import { Container, Card } from "@/components/ui/primitives";
import { DemoBadge } from "@/components/common/badges";
import { Link } from "@/i18n/navigation";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const t = await getTranslations({ locale: (await params).locale, namespace: "compare" });
  return { title: t("title") };
}

function stats(types: BusinessType[]) {
  return regions.map((r) => {
    const list = businesses.filter((b) => b.region === r.slug && types.includes(b.type));
    const prices = list.map((b) => b.priceFrom);
    return { r, n: list.length, min: prices.length ? Math.min(...prices) : 0, max: list.length ? Math.max(...list.map((b) => b.priceTo)) : 0, avg: prices.length ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : 0 };
  });
}

export default async function ComparePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const tables = [{ title: t("compare.accommodation"), rows: stats(stayTypes), href: "/hotels" }, { title: t("compare.food"), rows: stats(foodTypes), href: "/restaurants" }];
  return (
    <>
      <PageHeader title={t("compare.title")} subtitle={t("compare.subtitle")} />
      <Container className="space-y-10 py-10">
        <div className="flex flex-wrap items-center gap-2 text-sm text-navy/70"><DemoBadge />{t("business.demoNotice")}</div>
        {tables.map((tb) => {
          const max = Math.max(...tb.rows.map((x) => x.max));
          return (
            <section key={tb.title}>
              <h2 className="mb-4 text-2xl font-extrabold">{tb.title}</h2>
              <Card className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm">
                  <thead className="bg-mist text-xs uppercase text-navy/50"><tr><th className="p-3 text-start">{t("common.region")}</th><th className="p-3 text-end">{t("compare.min")}</th><th className="p-3 text-end">{t("compare.avg")}</th><th className="p-3 text-end">{t("compare.max")}</th><th className="w-1/3 p-3"></th><th className="p-3 text-end">{t("compare.listings")}</th></tr></thead>
                  <tbody className="divide-y divide-navy/5">
                    {tb.rows.sort((a, b) => a.avg - b.avg).map(({ r, n, min, max: mx, avg }) => (
                      <tr key={r.slug}>
                        <td className="p-3 font-semibold"><Link href={`${tb.href}?region=${r.slug}`} className="flex items-center gap-2 hover:text-turquoise-dark"><span className="size-2.5 rounded-full" style={{ background: r.accent }} />{ltx(r.name, locale)}</Link></td>
                        <td className="whitespace-nowrap p-3 text-end tabular-nums">{n ? formatKGS(min, locale) : "—"}</td>
                        <td className="whitespace-nowrap p-3 text-end font-bold tabular-nums">{n ? formatKGS(avg, locale) : "—"}</td>
                        <td className="whitespace-nowrap p-3 text-end tabular-nums">{n ? formatKGS(mx, locale) : "—"}</td>
                        <td className="p-3">{n > 0 && <div className="relative h-2.5 rounded-full bg-mist"><div className="absolute h-full rounded-full opacity-70" style={{ background: r.accent, insetInlineStart: `${(min / max) * 100}%`, width: `${Math.max(2, ((mx - min) / max) * 100)}%` }} /><div className="absolute -top-0.5 size-3.5 rounded-full border-2 border-white bg-navy" style={{ insetInlineStart: `calc(${(avg / max) * 100}% - 7px)` }} /></div>}</td>
                        <td className="p-3 text-end text-navy/50">{n}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            </section>
          );
        })}
      </Container>
    </>
  );
}
