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
    </>
  );
}
