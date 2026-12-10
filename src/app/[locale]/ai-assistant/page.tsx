import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AIAssistant } from "@/components/ai/ai-assistant";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const t = await getTranslations({ locale: (await params).locale, namespace: "ai" });
  return { title: "AI Travel Guide", description: t("subtitle") };
}

export default async function AIPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("ai");
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-24 sm:px-6 lg:px-8 lg:pt-28">
      <div className="mb-5">
        <p className="text-xs font-bold tracking-[0.2em] text-turquoise-dark">{t("title")}</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">{t("subtitle")}</h1>
      </div>
      <Suspense><AIAssistant /></Suspense>
    </div>
  );
}
