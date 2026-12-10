import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-[var(--radius-xl2)] bg-white shadow-soft ring-1 ring-navy/5", className)} {...p} />;
}

export function Badge({ className, tone = "default", ...p }: React.HTMLAttributes<HTMLSpanElement> & { tone?: "default" | "demo" | "ok" | "warn" | "info" | "dark" | "danger" }) {
  const tones = {
    default: "bg-navy/5 text-navy",
    demo: "bg-amber-100 text-amber-800 ring-1 ring-amber-300/60",
    ok: "bg-emerald-100 text-emerald-800",
    warn: "bg-orange-100 text-orange-800",
    info: "bg-sky/20 text-navy",
    dark: "bg-navy/80 text-white backdrop-blur",
    danger: "bg-red-100 text-red-700",
  } as const;
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap", tones[tone], className)} {...p} />;
}

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...p }, ref) => (
  <input ref={ref} className={cn("h-11 w-full rounded-xl border border-navy/15 bg-white px-3.5 text-base text-navy placeholder:text-navy/40 focus:border-turquoise focus:outline-none focus:ring-2 focus:ring-turquoise/30 sm:text-sm", className)} {...p} />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...p }, ref) => (
  <textarea ref={ref} className={cn("min-h-24 w-full rounded-xl border border-navy/15 bg-white px-3.5 py-2.5 text-base text-navy placeholder:text-navy/40 focus:border-turquoise focus:outline-none focus:ring-2 focus:ring-turquoise/30 sm:text-sm", className)} {...p} />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(({ className, ...p }, ref) => (
  <select ref={ref} className={cn("h-11 w-full rounded-xl border border-navy/15 bg-white px-3 text-base text-navy focus:border-turquoise focus:outline-none focus:ring-2 focus:ring-turquoise/30 sm:text-sm", className)} {...p} />
));
Select.displayName = "Select";

export function Label({ className, ...p }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-1.5 block text-sm font-semibold text-navy/80", className)} {...p} />;
}

export function FieldError({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return <p role="alert" className="mt-1 text-xs font-medium text-red-600">{children}</p>;
}

export function Chip({ active, className, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn("inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors cursor-pointer", active ? "border-turquoise bg-turquoise text-white" : "border-navy/15 bg-white text-navy/80 hover:border-turquoise", className)}
      {...p}
    />
  );
}

export function SectionHeading({ title, text, action, light }: { title: string; text?: string; action?: React.ReactNode; light?: boolean }) {
  return (
    <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <h2 className={cn("text-3xl font-extrabold tracking-tight text-balance sm:text-4xl", light ? "text-white" : "text-navy")}>{title}</h2>
        {text && <p className={cn("mt-2 text-base sm:text-lg", light ? "text-white/80" : "text-navy/65")}>{text}</p>}
      </div>
      {action}
    </div>
  );
}

export function Container({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)} {...p} />;
}
