import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/common/page-header";
import { Container } from "@/components/ui/primitives";
import { BusinessCatalog } from "@/components/filters/business-catalog";
import { stayTypes } from "@/data/businesses";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const t = await getTranslations({ locale: (await params).locale, namespace: "business" });
  return { title: t("staysTitle") };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("business");
  return (
    <>
      <PageHeader title={t("staysTitle")} subtitle={t("staysText")} />
      <Container className="py-10"><Suspense><BusinessCatalog types={stayTypes} /></Suspense></Container>
    </>
  );
}
