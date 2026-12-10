"use client";
import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { useApp, type FavoriteKind } from "@/store/app-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { useToast } from "@/store/toast";
import { cn } from "@/lib/utils";

export function FavoriteButton({ id, kind, label, className, withText }: { id: string; kind: FavoriteKind; label?: string; className?: string; withText?: boolean }) {
  const t = useTranslations("common");
  const hydrated = useHydrated();
  const fav = useApp((s) => s.favorites.some((f) => f.id === id));
  const toggle = useApp((s) => s.toggleFavorite);
  const push = useToast((s) => s.push);
  const active = hydrated && fav;
  return (
    <button
      type="button"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(id, kind, label); push(active ? t("removeFavorite") : t("addFavorite"), "info"); }}
      aria-pressed={active}
      aria-label={active ? t("removeFavorite") : t("addFavorite")}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full transition-all cursor-pointer",
        withText ? "h-11 border border-navy/15 bg-white px-5 text-sm font-semibold hover:border-rose-400" : "size-10 bg-white/90 shadow-soft backdrop-blur hover:scale-110",
        className,
      )}
    >
      <Heart className={cn("size-5 transition-colors", active ? "fill-rose-500 text-rose-500" : "text-navy")} />
      {withText && (active ? t("removeFavorite") : t("addFavorite"))}
    </button>
  );
}
