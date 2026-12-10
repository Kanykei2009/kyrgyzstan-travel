import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { MapExplorer } from "@/components/maps/map-explorer";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const t = await getTranslations({ locale: (await params).locale, namespace: "map" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function MapPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("map");
  return (
    <div className="pt-16 lg:pt-[72px]">
      <h1 className="sr-only">{t("title")}</h1>
      <Suspense><MapExplorer /></Suspense>
    </div>
  );
}
