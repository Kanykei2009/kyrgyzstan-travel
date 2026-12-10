import { getTranslations, setRequestLocale } from "next-intl/server";
import { TouristDashboard } from "@/components/dashboard/tourist-dashboard";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const t = await getTranslations({ locale: (await params).locale, namespace: "tourist" });
  return { title: t("title"), robots: { index: false } };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  return <TouristDashboard />;
}
