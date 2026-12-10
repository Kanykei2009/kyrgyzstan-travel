"use client";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { ImagePlus, X } from "lucide-react";
import { useState } from "react";
import { businessSchema, type BusinessFormInput, type BusinessFormOutput } from "@/lib/validation/schemas";
import { regions } from "@/data/regions";
import { ltx } from "@/lib/i18n/content";
import { Button } from "@/components/ui/button";
import { Chip, FieldError, Input, Label, Select, Textarea } from "@/components/ui/primitives";
import type { BusinessType, Season } from "@/types";

export const SERVICES = ["wifi", "parking", "breakfast", "transfer", "guide", "terrace", "vegetarian", "cards", "kids", "accessible"] as const;
const TYPES: BusinessType[] = ["hotel", "hostel", "guesthouse", "restaurant", "cafe", "recreation", "yurt-camp", "tour-company", "excursion"];

/** Reads images as small data URLs (DEMO: stored in localStorage; production: Supabase Storage). */
export async function readImages(files: FileList | null, max = 4): Promise<string[]> {
  if (!files) return [];
  const list = Array.from(files).filter((f) => f.type.startsWith("image/")).slice(0, max);
  return Promise.all(list.map((f) => new Promise<string>((res, rej) => {
    const img = new Image();
    const url = URL.createObjectURL(f);
    img.onload = () => {
      const scale = Math.min(1, 640 / img.width);
      const c = document.createElement("canvas");
      c.width = img.width * scale; c.height = img.height * scale;
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res(c.toDataURL("image/jpeg", 0.7));
    };
    img.onerror = rej;
    img.src = url;
  })));
}

export function BusinessForm({ defaultValues, photos: initialPhotos = [], submitLabel, onSubmit }: {
  defaultValues?: Partial<BusinessFormInput>; photos?: string[]; submitLabel: string; onSubmit: (v: BusinessFormOutput, photos: string[]) => void;
}) {
  const t = useTranslations();
  const tf = (k: string) => t(`entrepreneur.form.${k}`);
  const locale = useLocale();
  const [photos, setPhotos] = useState<string[]>(initialPhotos);
  const { register, handleSubmit, control, formState: { errors } } = useForm<BusinessFormInput, unknown, BusinessFormOutput>({
    resolver: zodResolver(businessSchema),
    defaultValues: { type: "guesthouse", region: "issyk-kul", services: [], seasons: ["summer"], phone: "", email: "", website: "", social: "", hours: "", lat: "", lng: "", ...defaultValues },
  });
  const err = (k?: string) => (k ? t(`auth.errors.${k}` as "auth.errors.required") : undefined);
  const field = (name: keyof BusinessFormInput, type = "text", extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <Label htmlFor={`bf-${name}`}>{tf(name === "type" ? "category" : name)}</Label>
      <Input id={`bf-${name}`} type={type} aria-invalid={!!errors[name]} {...extra} {...register(name)} />
      <FieldError>{err(errors[name]?.message as string | undefined)}</FieldError>
    </div>
  );

  return (
    <form onSubmit={handleSubmit((v) => onSubmit(v, photos))} noValidate className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">{field("name")}</div>
      <div>
        <Label htmlFor="bf-type">{tf("category")}</Label>
        <Select id="bf-type" {...register("type")}>{TYPES.map((x) => <option key={x} value={x}>{t(`business.types.${x}`)}</option>)}</Select>
      </div>
      <div>
        <Label htmlFor="bf-region">{tf("region")}</Label>
        <Select id="bf-region" {...register("region")}>{regions.map((r) => <option key={r.slug} value={r.slug}>{ltx(r.name, locale)}</option>)}</Select>
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="bf-description">{tf("description")}</Label>
        <Textarea id="bf-description" aria-invalid={!!errors.description} {...register("description")} />
        <FieldError>{err(errors.description?.message)}</FieldError>
      </div>
      {field("city")}
      {field("address")}
      {field("lat", "number", { step: "0.0001", inputMode: "decimal", placeholder: "42.4907" })}
      {field("lng", "number", { step: "0.0001", inputMode: "decimal", placeholder: "78.3936" })}
      <p className="-mt-2 text-xs text-navy/50 sm:col-span-2">{tf("pickOnMap")}</p>
      {field("phone", "tel")}
      {field("email", "email")}
      {field("website", "url", { placeholder: "https://" })}
      {field("social", "text", { placeholder: "instagram.com/…" })}
      {field("hours", "text", { placeholder: "09:00–21:00" })}
      <div className="grid grid-cols-2 gap-3">
        {field("priceMin", "number", { min: 0 })}
        {field("priceMax", "number", { min: 0 })}
      </div>
      <div className="sm:col-span-2">
        <Label>{tf("services")}</Label>
        <Controller control={control} name="services" render={({ field: f }) => (
          <div className="flex flex-wrap gap-1.5">{SERVICES.map((s) => <Chip key={s} active={f.value.includes(s)} onClick={() => f.onChange(f.value.includes(s) ? f.value.filter((x) => x !== s) : [...f.value, s])}>{t(`entrepreneur.services.${s}`)}</Chip>)}</div>
        )} />
      </div>
      <div className="sm:col-span-2">
        <Label>{tf("seasons")}</Label>
        <Controller control={control} name="seasons" render={({ field: f }) => (
          <div className="flex flex-wrap gap-1.5">{(["spring", "summer", "autumn", "winter"] as Season[]).map((s) => <Chip key={s} active={f.value.includes(s)} onClick={() => f.onChange(f.value.includes(s) ? f.value.filter((x) => x !== s) : [...f.value, s])}>{t(`seasons.${s}`)}</Chip>)}</div>
        )} />
        <FieldError>{err(errors.seasons?.message)}</FieldError>
      </div>
      <div className="sm:col-span-2">
        <Label htmlFor="bf-photos">{tf("photos")}</Label>
        <label htmlFor="bf-photos" className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-navy/15 bg-mist p-5 text-sm font-semibold text-navy/60 hover:border-turquoise"><ImagePlus className="size-5" />{t("entrepreneur.uploadPhotos")}</label>
        <input id="bf-photos" type="file" accept="image/*" multiple className="sr-only" onChange={async (e) => setPhotos([...photos, ...(await readImages(e.target.files))].slice(0, 8))} />
        <p className="mt-1 text-xs text-navy/50">{t("entrepreneur.photosHint")}</p>
        {photos.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {photos.map((p, i) => (
              <li key={i} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p} alt="" className="size-20 rounded-xl object-cover" />
                <button type="button" aria-label={t("common.delete")} onClick={() => setPhotos(photos.filter((_, j) => j !== i))} className="absolute -end-1.5 -top-1.5 grid size-6 place-items-center rounded-full bg-navy text-white cursor-pointer"><X className="size-3.5" /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Button type="submit" size="lg" className="sm:col-span-2">{submitLabel}</Button>
    </form>
  );
}
