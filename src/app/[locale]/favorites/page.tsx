import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/common/page-header";
import { Container } from "@/components/ui/primitives";
import { FavoritesList } from "./favorites-list";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const t = await getTranslations({ locale: (await params).locale, namespace: "pages" });
  return { title: t("favoritesTitle") };
}

export default async function FavoritesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages");
  return (<><PageHeader title={t("favoritesTitle")} /><Container className="py-10"><FavoritesList /></Container></>);
}
