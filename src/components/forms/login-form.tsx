"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { ShieldAlert, Backpack, Store, Shield } from "lucide-react";
import { loginSchema, type LoginInput } from "@/lib/validation/schemas";
import { useApp } from "@/store/app-store";
import { useRouter, Link } from "@/i18n/navigation";
import { useToast } from "@/store/toast";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/primitives";
import { dashboardPath } from "@/components/layout/navbar";
import type { Role } from "@/types";

export function LoginForm() {
  const t = useTranslations("auth");
  const router = useRouter();
  const signIn = useApp((s) => s.signIn);
  const push = useToast((s) => s.push);
  const { register, handleSubmit, formState: { errors } } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });
  const err = (k?: string) => (k ? t(`errors.${k}` as "errors.required") : undefined);
  const go = (role: Role, name: string, email: string) => { signIn({ name, email, country: "KG", role }); push(t("welcome", { name })); router.push(dashboardPath(role)); };
  const onSubmit = (d: LoginInput) => go("tourist", d.email.split("@")[0], d.email);
  return (
    <div className="space-y-5">
      <p className="flex gap-2 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200"><ShieldAlert className="size-5 shrink-0" />{t("demoWarning")}</p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div><Label htmlFor="l-email">{t("email")}</Label><Input id="l-email" type="email" autoComplete="email" {...register("email")} /><FieldError>{err(errors.email?.message)}</FieldError></div>
        <div><Label htmlFor="l-pass">{t("password")}</Label><Input id="l-pass" type="password" autoComplete="current-password" {...register("password")} /><FieldError>{err(errors.password?.message)}</FieldError></div>
        <Button type="submit" size="lg" className="w-full">{t("login")}</Button>
      </form>
      <div className="grid gap-2 border-t border-navy/10 pt-5">
        <Button variant="outline" onClick={() => go("tourist", "Demo Tourist", "tourist@example.com")}><Backpack />{t("quickTourist")}</Button>
        <Button variant="outline" onClick={() => go("entrepreneur", "Demo Entrepreneur", "owner@example.com")}><Store />{t("quickEntrepreneur")}</Button>
        <Button variant="ghost" onClick={() => go("admin", "Demo Admin", "admin@example.com")}><Shield />{t("quickAdmin")}</Button>
      </div>
      <p className="text-center text-sm text-navy/60">{t("noAccount")} <Link href="/get-started" className="font-bold text-turquoise-dark">{t("registerTitle")}</Link></p>
    </div>
  );
}
