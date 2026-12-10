import type { ReactNode } from "react";
import { PlaceImage } from "./place-image";

export function AuthShell({ title, children, wide }: { title: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className="grid min-h-[100svh] lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <PlaceImage photo={{ wiki: [{ lang: "en", title: "Ala Archa National Park" }], alt: "Ala-Archa" }} className="absolute inset-0" width={1400} showCredit />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/80 to-transparent" />
        <p className="absolute bottom-10 start-10 max-w-md text-3xl font-extrabold text-white">Discover Kyrgyzstan. Explore More. Travel Better.</p>
      </div>
      <div className="flex items-center justify-center px-4 pb-12 pt-24">
        <div className={`w-full ${wide ? "max-w-2xl" : "max-w-md"}`}>
          <h1 className="mb-6 text-3xl font-extrabold tracking-tight">{title}</h1>
          {children}
        </div>
      </div>
    </div>
  );
}
