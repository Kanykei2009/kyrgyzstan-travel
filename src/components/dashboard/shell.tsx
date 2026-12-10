"use client";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useApp } from "@/store/app-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Role } from "@/types";

export function RequireRole({ roles, children }: { roles: Role[]; children: ReactNode }) {
  const t = useTranslations();
  const hydrated = useHydrated();
  const user = useApp((s) => s.user);
  const switchRole = useApp((s) => s.switchRole);
  if (!hydrated) return <div className="min-h-[60vh] animate-pulse pt-28" />;
  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 pb-20 pt-32 text-center">
        <p className="text-lg font-semibold">{t("common.signInRequired")}</p>
        <div className="mt-6 flex justify-center gap-2"><Button asChild><Link href="/login">{t("nav.login")}</Link></Button><Button asChild variant="outline"><Link href="/get-started">{t("roles.title")}</Link></Button></div>
      </div>
    );
  }
  if (!roles.includes(user.role)) {
    return (
      <div className="mx-auto max-w-md px-4 pb-20 pt-32 text-center">
        <p className="text-lg font-semibold">{roles.includes("admin") && roles.length === 1 ? t("admin.onlyAdmins") : `${t("auth.role")}: ${user.role}`}</p>
        <Button className="mt-6" onClick={() => switchRole(roles[0])}>{roles[0] === "admin" ? t("admin.becomeAdmin") : `${t("nav.changeRole")} → ${roles[0]}`}</Button>
      </div>
    );
  }
  return <>{children}</>;
}

export function DashboardShell({ title, tabs, active, onTab, children, header }: {
  title: string; tabs: { id: string; label: string; icon: LucideIcon; badge?: number }[]; active: string; onTab: (id: string) => void; children: ReactNode; header?: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-24 sm:px-6 lg:px-8 lg:pt-28">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        {header}
      </div>
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <nav aria-label={title} className="-mx-4 flex gap-1 overflow-x-auto px-4 no-scrollbar lg:sticky lg:top-24 lg:mx-0 lg:h-fit lg:flex-col lg:px-0">
          {tabs.map(({ id, label, icon: Icon, badge }) => (
            <button key={id} onClick={() => onTab(id)} aria-current={active === id ? "page" : undefined}
              className={cn("flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-start text-sm font-semibold transition-colors cursor-pointer", active === id ? "bg-navy text-white" : "bg-white text-navy/75 hover:bg-white/60 lg:bg-transparent")}>
              <Icon className="size-4" /><span className="flex-1">{label}</span>
              {!!badge && <span className="grid min-w-5 place-items-center rounded-full bg-orange-500 px-1.5 text-[11px] font-bold text-white">{badge}</span>}
            </button>
          ))}
        </nav>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}

export function useTab(defaultTab: string) {
  // Keeps the active tab in the URL hash so it survives reloads, can be linked,
  // and follows in-app links / back-forward that only change the hash.
  const read = useCallback(() => (typeof window !== "undefined" && window.location.hash.slice(1)) || defaultTab, [defaultTab]);
  const [active, setActive] = useState(read);
  useEffect(() => {
    const onHash = () => setActive(read());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [read]);
  const go = useCallback((id: string) => { setActive(id); history.replaceState(null, "", `#${id}`); }, []);
  return [active, go] as const;
}
