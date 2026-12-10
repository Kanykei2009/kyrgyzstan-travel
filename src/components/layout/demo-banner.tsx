"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { FlaskConical } from "lucide-react";

/** Persistent DEMO MODE indicator (bottom corner) — expands to explain what demo mode means. */
export function DemoBanner() {
  const t = useTranslations("common");
  const [open, setOpen] = useState(false);
  return (
    <button onClick={() => setOpen((o) => !o)} aria-expanded={open}
      className="fixed bottom-4 end-4 z-[900] flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full bg-amber-100/95 px-3 py-2 text-start text-xs font-semibold text-amber-900 shadow-soft ring-1 ring-amber-300 backdrop-blur cursor-pointer">
      <FlaskConical className="size-4 shrink-0" />
      <span>{t("demoMode")}</span>
      {open && <span className="font-normal">· {t("demoBanner")}</span>}
    </button>
  );
}
