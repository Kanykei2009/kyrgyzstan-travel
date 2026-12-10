import { z } from "zod";
import type { BusinessType, RegionSlug, Season } from "@/types";

/** Error messages are translation keys under `auth.errors`, resolved in the form UI. */
export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "nameShort"),
    email: z.string().trim().email("email"),
    password: z.string().min(8, "passwordShort").regex(/^(?=.*[A-Za-zА-Яа-я])(?=.*\d).+$/, "passwordWeak"),
    confirmPassword: z.string().min(1, "required"),
    country: z.string().min(2, "required"),
    role: z.enum(["tourist", "entrepreneur"]),
    terms: z.boolean().refine((v) => v, "terms"),
  })
  .refine((d) => d.password === d.confirmPassword, { path: ["confirmPassword"], message: "match" });
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("email"),
  password: z.string().min(8, "passwordShort"),
});
export type LoginInput = z.infer<typeof loginSchema>;

const businessTypes = ["hotel", "hostel", "guesthouse", "restaurant", "cafe", "recreation", "yurt-camp", "tour-company", "excursion"] as const satisfies readonly BusinessType[];
const regionSlugs = ["chuy", "issyk-kul", "naryn", "talas", "jalal-abad", "osh", "batken"] as const satisfies readonly RegionSlug[];
const seasons = ["spring", "summer", "autumn", "winter"] as const satisfies readonly Season[];
const optionalUrl = z.string().trim().refine((v) => !v || /^https:\/\/[^\s]+\.[^\s]+$/.test(v), "url");
const optionalNum = (min: number, max: number, key: string) =>
  z.union([z.literal(""), z.coerce.number().min(min, key).max(max, key)]).optional();

export const businessSchema = z
  .object({
    name: z.string().trim().min(2, "required"),
    type: z.enum(businessTypes),
    description: z.string().trim().min(20, "required"),
    region: z.enum(regionSlugs),
    city: z.string().trim().min(2, "required"),
    address: z.string().trim().min(3, "required"),
    lat: optionalNum(39, 43.5, "lat"),
    lng: optionalNum(69, 80.5, "lng"),
    phone: z.string().trim().max(30),
    email: z.string().trim().refine((v) => !v || z.string().email().safeParse(v).success, "email"),
    website: optionalUrl,
    social: z.string().trim().max(200),
    hours: z.string().trim().max(120),
    priceMin: z.coerce.number({ message: "number" }).min(0, "number"),
    priceMax: z.coerce.number({ message: "number" }).min(0, "number"),
    services: z.array(z.string()),
    seasons: z.array(z.enum(seasons)).min(1, "required"),
  })
  .refine((d) => d.priceMax >= d.priceMin, { path: ["priceMax"], message: "priceOrder" });
export type BusinessFormInput = z.input<typeof businessSchema>;
export type BusinessFormOutput = z.output<typeof businessSchema>;
