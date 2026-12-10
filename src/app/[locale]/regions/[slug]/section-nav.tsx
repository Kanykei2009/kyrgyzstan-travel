"use client";
import { useEffect, useState } from "react";

export function SectionNav({ items, accent }: { items: [string, string][]; accent: string }) {
  const [active, setActive] = useState(items[0][0]);
  useEffect(() => {
    const obs = new IntersectionObserver((entries) => {
      const v = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (v) setActive(v.target.id);
    }, { rootMargin: "-140px 0px -60% 0px" });
    items.forEach(([id]) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [items]);
  return (
    <nav aria-label="Sections" className="sticky top-16 z-[500] border-b border-navy/10 bg-white/95 backdrop-blur lg:top-[72px]">
      <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 no-scrollbar sm:px-6 lg:px-8">
        {items.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors"
            style={active === id ? { background: accent, color: "white" } : undefined}>{label}</a>
        ))}
      </div>
    </nav>
  );
}
