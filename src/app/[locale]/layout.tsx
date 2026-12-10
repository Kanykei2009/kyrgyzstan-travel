import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing, rtlLocales, type Locale } from "@/i18n/routing";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { RoleOnboarding } from "@/components/layout/role-onboarding";
import { DemoBanner } from "@/components/layout/demo-banner";
import { Toaster } from "@/components/common/toaster";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    title: { default: t("title"), template: `%s · Kyrgyzstan Travel` },
    description: t("description"),
    alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, `/${l}`])) },
    icons: { icon: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/icons/logo.svg` },
  };
}

export const viewport: Viewport = { themeColor: "#123047", width: "device-width", initialScale: 1 };

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const dir = rtlLocales.includes(locale as Locale) ? "rtl" : "ltr";
  return (
    <html lang={locale} dir={dir} className="h-full">
      <body className="flex min-h-full flex-col">
        <NextIntlClientProvider>
          <Suspense><Navbar /></Suspense>
          <main id="main" className="flex-1">{children}</main>
          <Footer />
          <Suspense><RoleOnboarding /></Suspense>
          <DemoBanner />
          <Toaster />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
