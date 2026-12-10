import { getTranslations, setRequestLocale } from "next-intl/server";
import { EntrepreneurDashboard } from "@/components/dashboard/entrepreneur-dashboard";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const t = await getTranslations({ locale: (await params).locale, namespace: "entrepreneur" });
  return { title: t("title"), robots: { index: false } };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  return <EntrepreneurDashboard />;
}
