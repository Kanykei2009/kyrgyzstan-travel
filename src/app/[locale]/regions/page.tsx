import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/common/page-header";
import { Container } from "@/components/ui/primitives";
import { RegionCard } from "@/components/cards/region-card";
import { RegionsMap } from "./regions-map";
import { regions } from "@/data/regions";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const t = await getTranslations({ locale: (await params).locale, namespace: "regions" });
  return { title: t("title") };
}

export default async function RegionsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("regions");
  return (
    <>
      <PageHeader title={t("title")} subtitle={t("subtitle")} />
      <Container className="py-12">
        <div className="mb-10 h-[420px] overflow-hidden rounded-[1.75rem] shadow-soft ring-1 ring-navy/10"><RegionsMap /></div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {regions.map((r, i) => <RegionCard key={r.slug} r={r} index={i} />)}
        </div>
      </Container>
    </>
  );
}
