import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/common/page-header";
import { Container } from "@/components/ui/primitives";
import { PlaceImage } from "@/components/common/place-image";
import { EditorialBadge } from "@/components/common/badges";
import { experiences } from "@/data/content";
import { ltx } from "@/lib/i18n/content";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const t = await getTranslations({ locale: (await params).locale, namespace: "pages" });
  return { title: t("experiencesTitle") };
}

export default async function ExperiencesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages");
  return (
    <>
      <PageHeader title={t("experiencesTitle")} subtitle={t("experiencesText")} photo={{ wiki: [{ lang: "en", title: "Yurt" }], alt: "Yurt" }} />
      <Container className="py-12">
        <EditorialBadge />
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {experiences.map((e) => (
            <article key={e.id} className="overflow-hidden rounded-[1.75rem] bg-white shadow-soft">
              <PlaceImage photo={e.photo} className="aspect-[4/3]" width={640} showCredit />
              <div className="p-5"><h2 className="text-xl font-extrabold">{ltx(e.title, locale)}</h2><p className="mt-2 text-navy/75">{ltx(e.text, locale)}</p></div>
            </article>
          ))}
        </div>
      </Container>
    </>
  );
}
