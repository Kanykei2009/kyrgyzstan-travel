import type { ReactNode } from "react";
import type { PhotoRef } from "@/types";
import { PlaceImage } from "./place-image";
import { Container } from "@/components/ui/primitives";

/** Top-of-page header that leaves room for the fixed navbar. With a photo it becomes a cover. */
export function PageHeader({ title, subtitle, eyebrow, photo, accent, children }: { title: string; subtitle?: string; eyebrow?: ReactNode; photo?: PhotoRef; accent?: string; children?: ReactNode }) {
  if (photo) {
    return (
      <header className="relative isolate flex min-h-[62vh] items-end overflow-hidden bg-navy pt-24 text-white">
        <PlaceImage photo={photo} accent={accent} className="absolute inset-0 -z-10" width={1920} priority showCredit />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/45 to-navy/20" />
        <Container className="pb-12">
          {eyebrow}
          <h1 className="mt-3 max-w-4xl text-4xl font-extrabold leading-[1.05] tracking-tight text-balance sm:text-6xl">{title}</h1>
          {subtitle && <p className="mt-4 max-w-2xl text-lg text-white/85">{subtitle}</p>}
          {children}
        </Container>
      </header>
    );
  }
  return (
    <header className="relative overflow-hidden bg-gradient-to-br from-navy to-navy-soft pb-14 pt-28 text-white sm:pt-32">
      <svg viewBox="0 0 1440 200" className="absolute bottom-0 start-0 w-full text-white/5" preserveAspectRatio="none" aria-hidden>
        <path d="M0 200 L240 60 L420 150 L640 20 L860 160 L1080 70 L1300 150 L1440 90 V200Z" fill="currentColor" />
      </svg>
      <Container className="relative">
        {eyebrow}
        <h1 className="mt-2 max-w-4xl text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-3 max-w-2xl text-lg text-white/80">{subtitle}</p>}
        {children}
      </Container>
    </header>
  );
}
