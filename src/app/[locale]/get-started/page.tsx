import { getTranslations, setRequestLocale } from "next-intl/server";
import { AuthShell } from "@/components/common/auth-shell";
import { GetStarted } from "./get-started";

export default async function GetStartedPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("roles");
  return <AuthShell title={t("title")} wide><GetStarted /></AuthShell>;
}
