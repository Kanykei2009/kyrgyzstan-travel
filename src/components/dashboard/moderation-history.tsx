"use client";
import { useLocale, useTranslations } from "next-intl";
import type { ModerationLogEntry } from "@/store/app-store";

/** Status changes of a listing (DEMO MODE copy of the `moderation_requests` table). */
export function ModerationHistory({ log }: { log?: ModerationLogEntry[] }) {
  const t = useTranslations();
  const locale = useLocale();
  if (!log?.length) return null;
  return (
    <details className="mt-2 text-xs text-navy/70">
      <summary className="cursor-pointer font-semibold">{t("admin.history", { count: log.length })}</summary>
      <ol className="mt-1.5 space-y-1 border-s-2 border-navy/10 ps-3">
        {log.map((e) => (
          <li key={e.id}>
            {new Date(e.at).toLocaleString(locale)} · <strong>{t(`entrepreneur.status.${e.status}`)}</strong> · {e.by}
            {e.note === "resubmitted" ? ` · ${t("admin.resubmitted")}` : e.note ? ` · ${e.note}` : ""}
          </li>
        ))}
      </ol>
    </details>
  );
}
