import { getTranslations, setRequestLocale } from "next-intl/server";
import { Flame, ShieldAlert, Ambulance, PhoneCall, HeartPulse, LifeBuoy } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { Container, Card } from "@/components/ui/primitives";
import { EditorialBadge } from "@/components/common/badges";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const t = await getTranslations({ locale: (await params).locale, namespace: "pages" });
  return { title: t("emergencyTitle") };
}

export default async function EmergencyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages");
  const nums = [{ n: "101", l: t("fire"), i: Flame }, { n: "102", l: t("police"), i: ShieldAlert }, { n: "103", l: t("ambulance"), i: Ambulance }, { n: "112", l: t("unified"), i: PhoneCall }];
  return (
    <>
      <PageHeader title={t("emergencyTitle")} subtitle={t("emergencyText")} />
      <Container className="space-y-10 py-12">
        <EditorialBadge />
        <section>
          <h2 className="mb-4 text-2xl font-extrabold">{t("emergencyNumbers")}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {nums.map(({ n, l, i: I }) => (
              <Card key={n} className="p-5"><I className="size-7 text-red-500" /><p className="mt-3 text-4xl font-extrabold tabular-nums">{n}</p><p className="text-sm text-navy/70">{l}</p><a href={`tel:${n}`} className="mt-3 inline-block text-sm font-bold text-turquoise-dark">tel:{n}</a></Card>
            ))}
          </div>
        </section>
        <section className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6"><h2 className="flex items-center gap-2 text-xl font-extrabold"><LifeBuoy className="size-6 text-turquoise" />{t("safetyTitle")}</h2><ul className="mt-3 list-disc space-y-2 ps-5">{[1, 2, 3, 4, 5].map((i) => <li key={i}>{t(`safety${i}` as "safety1")}</li>)}</ul></Card>
          <Card className="p-6"><h2 className="flex items-center gap-2 text-xl font-extrabold"><HeartPulse className="size-6 text-turquoise" />{t("medicalTitle")}</h2><p className="mt-3 text-navy/75">{t("medicalText")}</p></Card>
        </section>
      </Container>
    </>
  );
}
