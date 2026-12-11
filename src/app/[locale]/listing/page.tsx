import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Container } from "@/components/ui/primitives";
import { ListingView } from "./listing-view";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const t = await getTranslations({ locale: (await params).locale, namespace: "business" });
  return { title: t("userListing") };
}

/**
 * Public page of an organisation added in the entrepreneur cabinet. In DEMO MODE these listings live in
 * localStorage, so the page is rendered on the client from `?id=`; with Supabase it becomes a server page.
 */
export default async function ListingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <Container className="py-10"><Suspense><ListingView /></Suspense></Container>;
}
