import photoManifest from "@/data/photo-manifest.json";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Coins, Clock, Plane, Languages } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { Container, Card } from "@/components/ui/primitives";
import { RegionCard } from "@/components/cards/region-card";
import { EditorialBadge } from "@/components/common/badges";
import { regions } from "@/data/regions";
import { Link } from "@/i18n/navigation";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const t = await getTranslations({ locale: (await params).locale, namespace: "pages" });
  return { title: t("aboutTitle") };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const credits = [...new Map(Object.values(photoManifest as Record<string, { file: string; src: string; page: string; author: string; license: string }>).map((c) => [c.src, c])).values()];
  const facts = [{ i: Coins, x: t("pages.currency") }, { i: Clock, x: t("pages.timezone") }, { i: Plane, x: t("pages.visa") }, { i: Languages, x: "ky · ru" }];
  return (
    <>
      <PageHeader title={t("pages.aboutTitle")} subtitle={t("hero.tagline")} photo={{ wiki: [{ lang: "en", title: "Tian Shan" }, { lang: "en", title: "Kyrgyzstan" }], alt: "Tian Shan" }} />
      <Container className="grid gap-10 py-12 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <EditorialBadge />
          <p className="mt-4 text-xl leading-relaxed text-navy/85">{t("pages.aboutText")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/experiences" className="rounded-full bg-navy px-5 py-3 text-sm font-bold text-white">{t("nav.experiences")}</Link>
            <Link href="/emergency" className="rounded-full border border-navy/15 bg-white px-5 py-3 text-sm font-bold">{t("nav.emergency")}</Link>
            <Link href="/seasonal" className="rounded-full border border-navy/15 bg-white px-5 py-3 text-sm font-bold">{t("nav.seasonal")}</Link>
          </div>
        </div>
        <Card className="p-6">
          <h2 className="text-lg font-extrabold">{t("pages.facts")}</h2>
          <ul className="mt-3 space-y-3">{facts.map(({ i: I, x }) => <li key={x} className="flex gap-3 text-sm"><I className="size-5 shrink-0 text-turquoise" />{x}</li>)}</ul>
        </Card>
      </Container>
      <Container><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{regions.map((r, i) => <RegionCard key={r.slug} r={r} index={i} />)}</div></Container>
      {credits.length > 0 && (
        <Container className="py-12">
          <details id="photo-credits" className="rounded-2xl bg-white p-5 text-sm shadow-soft ring-1 ring-navy/5">
            <summary className="cursor-pointer font-extrabold">{t("pages.photoCredits", { count: credits.length })}</summary>
            <ul className="mt-3 grid gap-1.5 text-xs text-navy/70 sm:grid-cols-2">
              {credits.map((c) => <li key={c.src}><a href={c.page} target="_blank" rel="noreferrer" className="underline decoration-navy/20 hover:text-turquoise-dark">{c.file.replace(/^File:/, "")}</a> · {c.author} · {c.license}</li>)}
            </ul>
          </details>
        </Container>
      )}
    </>
  );
}
