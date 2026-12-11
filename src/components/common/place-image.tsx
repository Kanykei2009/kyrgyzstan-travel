"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import type { PhotoRef } from "@/types";
import { usePhoto } from "@/lib/images";
import { cn } from "@/lib/utils";

/** Illustrated mountain-and-lake placeholder used while loading or when no matching photo exists. */
export function Placeholder({ label, accent = "#18B7B0", className, compact }: { label?: string; accent?: string; className?: string; compact?: boolean }) {
  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)} style={{ background: `linear-gradient(180deg, #bfe7f2 0%, #e7f6f6 55%, ${accent}33 100%)` }}>
      <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <circle cx="320" cy="58" r="22" fill="#fff6d8" opacity=".9" />
        <path d="M0 170 L70 92 L110 130 L170 58 L230 140 L270 108 L330 160 L400 120 V240 H0Z" fill="#123047" opacity=".25" />
        <path d="M150 82 L170 58 L190 84 L178 80 L170 90 L160 80Z" fill="#fff" opacity=".85" />
        <path d="M0 190 L60 140 L120 182 L190 120 L260 186 L320 150 L400 190 V240 H0Z" fill="#123047" opacity=".45" />
        <path d="M0 205 C80 195 160 214 240 204 C300 197 350 206 400 202 V240 H0Z" fill={accent} opacity=".75" />
        <path d="M0 222 C90 214 170 230 260 222 C320 217 360 224 400 220 V240 H0Z" fill="#123047" opacity=".55" />
      </svg>
      {label && !compact && <span className="absolute bottom-3 end-3 rounded-full bg-white/80 px-2.5 py-1 text-xs font-semibold text-navy backdrop-blur">{label}</span>}
    </div>
  );
}

export function PlaceImage({ photo, accent, className, width = 960, priority, showCredit = false, illustrative = false }: {
  photo?: PhotoRef; accent?: string; className?: string; width?: number; priority?: boolean; showCredit?: boolean; illustrative?: boolean;
}) {
  const t = useTranslations("common");
  const { photo: p, status } = usePhoto(photo, width);
  const [loaded, setLoaded] = useState(false);
  const [broken, setBroken] = useState(false);
  return (
    <div className={cn("relative overflow-hidden bg-mist", className)}>
      <Placeholder label={status === "missing" || broken ? photo?.alt : undefined} accent={accent} className="absolute inset-0" />
      {p && !broken && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.src} alt={photo?.alt ?? ""} loading={priority ? "eager" : "lazy"} decoding="async" referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)} onError={() => setBroken(true)}
          className={cn("absolute inset-0 h-full w-full object-cover transition-opacity duration-700", loaded ? "opacity-100" : "opacity-0")} />
      )}
      {(showCredit || illustrative || p?.author) && p && loaded && (
        <a href={p.page} target="_blank" rel="noreferrer" className="absolute bottom-1.5 end-1.5 z-10 rounded bg-black/45 px-1.5 py-0.5 text-[10px] text-white/90 hover:bg-black/60">
          {illustrative ? `${t("illustrative")} · ` : ""}{p.author ? `© ${p.author.slice(0, 40)} · ${p.license}` : t("photoFrom")}
        </a>
      )}
    </div>
  );
}
