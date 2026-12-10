import { getTranslations, setRequestLocale } from "next-intl/server";
import { AuthShell } from "@/components/common/auth-shell";
import { LoginForm } from "@/components/forms/login-form";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const t = await getTranslations({ locale: (await params).locale, namespace: "auth" });
  return { title: t("loginTitle") };
}

export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("auth");
  return <AuthShell title={t("loginTitle")}><LoginForm /></AuthShell>;
}
