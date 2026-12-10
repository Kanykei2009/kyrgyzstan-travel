import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/common/page-header";
import { Container, Badge } from "@/components/ui/primitives";
import { PlaceImage } from "@/components/common/place-image";
import { stories } from "@/data/content";
import { ltx } from "@/lib/i18n/content";
import { Link } from "@/i18n/navigation";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const t = await getTranslations({ locale: (await params).locale, namespace: "pages" });
  return { title: t("storiesTitle") };
}

export default async function StoriesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  return (
    <>
      <PageHeader title={t("pages.storiesTitle")} subtitle={t("pages.storiesText")} />
      <Container className="grid gap-8 py-12 md:grid-cols-2">
        {stories.map((s) => (
          <article key={s.id} className="group overflow-hidden rounded-[1.75rem] bg-white shadow-soft">
            <PlaceImage photo={s.photo} className="aspect-[16/9]" width={900} showCredit />
            <div className="p-6">
              <p className="flex items-center gap-2 text-xs text-navy/50">{s.author} · {t("home.minRead", { count: s.readMin })} <Badge tone="demo">{t("common.demo")}</Badge></p>
              <h2 className="mt-2 text-2xl font-extrabold">{ltx(s.title, locale)}</h2>
              <p className="mt-2 text-navy/75">{ltx(s.excerpt, locale)}</p>
              <Link href={`/destinations/${s.destination}`} className="mt-4 inline-block font-bold text-turquoise-dark hover:underline">{t("common.learnMore")} →</Link>
            </div>
          </article>
        ))}
      </Container>
    </>
  );
}
