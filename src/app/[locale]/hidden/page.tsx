import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/common/page-header";
import { Container } from "@/components/ui/primitives";
import { DestinationExplorer } from "@/components/filters/destination-explorer";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const t = await getTranslations({ locale: (await params).locale, namespace: "pages" });
  return { title: t("hiddenTitle") };
}

export default async function HiddenPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages");
  return (
    <>
      <PageHeader title={t("hiddenTitle")} subtitle={t("hiddenText")} photo={{ wiki: [{ lang: "en", title: "Kel-Suu" }, { lang: "en", title: "Lenin Peak" }], alt: "Kel-Suu" }} />
      <Container className="py-8"><Suspense><DestinationExplorer hiddenOnly /></Suspense></Container>
    </>
  );
}
