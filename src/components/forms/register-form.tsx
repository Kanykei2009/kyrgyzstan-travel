"use client";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { ShieldAlert } from "lucide-react";
import { registerSchema, type RegisterInput } from "@/lib/validation/schemas";
import { countryCodes, countryName } from "@/data/countries";
import { useApp } from "@/store/app-store";
import { useRouter, Link } from "@/i18n/navigation";
import { useToast } from "@/store/toast";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label, Select } from "@/components/ui/primitives";
import { dashboardPath } from "@/components/layout/navbar";

// The role comes from ?role= (read on the client, so the page can be prerendered).
export function RegisterForm() {
  const role: "tourist" | "entrepreneur" = useSearchParams().get("role") === "entrepreneur" ? "entrepreneur" : "tourist";
  const t = useTranslations("auth");
  const tr = useTranslations("roles");
  const locale = useLocale();
  const router = useRouter();
  const signIn = useApp((s) => s.signIn);
  const push = useToast((s) => s.push);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role, terms: false, country: "" },
  });
  const err = (k?: string) => (k ? t(`errors.${k}` as "errors.required") : undefined);
  const countries = countryCodes.map((c) => ({ c, n: countryName(c, locale) })).sort((a, b) => (a.c === "OTHER" ? 1 : b.c === "OTHER" ? -1 : a.n.localeCompare(b.n, locale)));

  const onSubmit = (d: RegisterInput) => {
    // DEMO: the password is validated but never stored or transmitted.
    signIn({ name: d.name, email: d.email, country: d.country, role: d.role });
    push(t("welcome", { name: d.name }));
    router.push(dashboardPath(d.role));
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <p className="flex gap-2 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200"><ShieldAlert className="size-5 shrink-0" />{t("demoWarning")}</p>
      <p className="text-sm font-semibold text-navy/60">{t("asRole", { role: role === "tourist" ? tr("touristTitle") : tr("entrepreneurTitle") })} · <Link href="/get-started" className="text-turquoise-dark underline">{tr("title")}</Link></p>
      <input type="hidden" {...register("role")} />
      <div><Label htmlFor="name">{t("name")}</Label><Input id="name" autoComplete="name" aria-invalid={!!errors.name} {...register("name")} /><FieldError>{err(errors.name?.message)}</FieldError></div>
      <div><Label htmlFor="email">{t("email")}</Label><Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} /><FieldError>{err(errors.email?.message)}</FieldError></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><Label htmlFor="password">{t("password")}</Label><Input id="password" type="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} /><FieldError>{err(errors.password?.message)}</FieldError></div>
        <div><Label htmlFor="confirmPassword">{t("confirmPassword")}</Label><Input id="confirmPassword" type="password" autoComplete="new-password" aria-invalid={!!errors.confirmPassword} {...register("confirmPassword")} /><FieldError>{err(errors.confirmPassword?.message)}</FieldError></div>
      </div>
      <div><Label htmlFor="country">{t("country")}</Label>
        <Select id="country" aria-invalid={!!errors.country} {...register("country")}><option value="">{t("selectCountry")}</option>{countries.map(({ c, n }) => <option key={c} value={c}>{n}</option>)}</Select>
        <FieldError>{err(errors.country?.message)}</FieldError></div>
      <div>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-0.5 size-4 accent-turquoise" {...register("terms")} /><span>{t("terms")} (<Link href="/terms" className="underline">ToS</Link>, <Link href="/privacy" className="underline">Privacy</Link>)</span></label>
        <FieldError>{err(errors.terms?.message)}</FieldError>
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>{t("register")}</Button>
      <p className="text-center text-sm text-navy/60">{t("haveAccount")} <Link href="/login" className="font-bold text-turquoise-dark">{t("loginTitle")}</Link></p>
    </form>
  );
}
