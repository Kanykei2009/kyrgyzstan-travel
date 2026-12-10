"use client";
import { useTranslations } from "next-intl";
import { RoleCards } from "@/components/layout/role-onboarding";
import { useApp } from "@/store/app-store";
import { useRouter } from "@/i18n/navigation";
import { useHydrated } from "@/hooks/use-hydrated";
import { useToast } from "@/store/toast";
import { dashboardPath } from "@/components/layout/navbar";

export function GetStarted() {
  const t = useTranslations("roles");
  const tn = useTranslations("nav");
  const router = useRouter();
  const hydrated = useHydrated();
  const { user, switchRole, setOnboarded } = useApp();
  const push = useToast((s) => s.push);
  const pick = (role: "tourist" | "entrepreneur") => {
    setOnboarded();
    if (hydrated && user) { switchRole(role); push(`${tn("changeRole")}: ${role}`); router.push(dashboardPath(role)); }
    else router.push(`/register?role=${role}`);
  };
  return (
    <div>
      <p className="mb-6 text-navy/60">{t("subtitle")}</p>
      <RoleCards onPick={pick} />
    </div>
  );
}
