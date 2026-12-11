"use client";
import { useLocale, useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import type { Region } from "@/types";
import { Link } from "@/i18n/navigation";
import { PlaceImage } from "@/components/common/place-image";
import { ltx } from "@/lib/i18n/content";
import { destinations } from "@/data/destinations";
import { Tilt3D } from "@/components/common/tilt-3d";

export function RegionCard({ r, tall }: { r: Region; index?: number; tall?: boolean }) {
  const locale = useLocale();
  const t = useTranslations("regions");
  const count = destinations.filter((d) => d.region === r.slug).length;
  return (
    <Tilt3D className="rounded-[1.75rem]" max={7}>
    <Link href={`/regions/${r.slug}`} className={`group relative block h-full rounded-[1.75rem] shadow-soft [transform-style:preserve-3d] ${tall ? "min-h-[420px]" : "min-h-[260px]"}`}>
      <div className="absolute inset-0 overflow-hidden rounded-[1.75rem]">
        <PlaceImage photo={r.cover} accent={r.accent} className="absolute inset-0 transition-transform duration-700 group-hover:scale-105" width={800} />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/30 to-transparent" />
        <span className="absolute start-0 top-0 h-full w-1.5" style={{ background: r.accent }} />
      </div>
      <div className="depth-2 absolute inset-x-0 bottom-0 p-5 text-white">
        <span className="text-xs font-bold text-white/70">{t("places", { count })}</span>
        <h3 className="mt-1 text-2xl font-extrabold leading-tight">{ltx(r.name, locale)}</h3>
        <p className="mt-1 line-clamp-2 max-w-sm text-sm text-white/80">{ltx(r.tagline, locale)}</p>
      </div>
      <span className="depth-1 absolute end-4 top-4 grid size-10 place-items-center rounded-full bg-white/90 text-navy transition-transform group-hover:rotate-45"><ArrowUpRight className="size-5" /></span>
    </Link>
    </Tilt3D>
  );
}
