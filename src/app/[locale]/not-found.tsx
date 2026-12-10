import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("pages");
  return (
    <div className="grid min-h-[70vh] place-items-center px-4 pt-24 text-center">
      <div><p className="text-7xl font-extrabold text-turquoise">404</p><h1 className="mt-2 text-3xl font-extrabold">{t("notFound")}</h1><p className="mt-2 text-navy/60">{t("notFoundText")}</p><Link href="/" className="mt-6 inline-block rounded-full bg-navy px-6 py-3 font-bold text-white">{t("goHome")}</Link></div>
    </div>
  );
}
