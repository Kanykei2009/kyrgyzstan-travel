import { getTranslations, setRequestLocale } from "next-intl/server";
import { AuthShell } from "@/components/common/auth-shell";
import { RegisterForm } from "@/components/forms/register-form";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const t = await getTranslations({ locale: (await params).locale, namespace: "auth" });
  return { title: t("registerTitle") };
}

export default async function RegisterPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ role?: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const { role } = await searchParams;
  const t = await getTranslations("auth");
  return <AuthShell title={t("registerTitle")}><RegisterForm role={role === "entrepreneur" ? "entrepreneur" : "tourist"} /></AuthShell>;
}
