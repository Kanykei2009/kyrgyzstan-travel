"use client";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Heart, LayoutDashboard, LogOut, Menu, Mountain, Repeat, Shield, User, X } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { LanguageSelector } from "./language-selector";
import { useApp } from "@/store/app-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { useToast } from "@/store/toast";
import { cn } from "@/lib/utils";

const main = [
  { href: "/", key: "home" },
  { href: "/regions", key: "regions" },
  { href: "/destinations", key: "destinations" },
  { href: "/hotels", key: "hotels" },
  { href: "/restaurants", key: "restaurants" },
  { href: "/map", key: "map" },
  { href: "/ai-assistant", key: "ai" },
  { href: "/about", key: "about" },
] as const;

const more = [
  { href: "/seasonal", key: "seasonal" }, { href: "/planner", key: "planner" }, { href: "/compare", key: "compare" },
  { href: "/hidden", key: "hidden" }, { href: "/tours", key: "tours" }, { href: "/experiences", key: "experiences" },
  { href: "/stories", key: "stories" }, { href: "/emergency", key: "emergency" },
] as const;

export function dashboardPath(role?: string) {
  return role === "entrepreneur" ? "/entrepreneur-dashboard" : role === "admin" ? "/admin" : "/tourist-dashboard";
}

export function Navbar() {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useHydrated();
  const user = useApp((s) => s.user);
  const favCount = useApp((s) => s.favorites.length);
  const signOut = useApp((s) => s.signOut);
  const push = useToast((s) => s.push);
  const tAuth = useTranslations("auth");
  const [open, setOpen] = useState(false);
  const slide = useLocale() === "ar" ? "-100%" : "100%";
  const [moreOpen, setMoreOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const overHero = pathname === "/" && !scrolled;

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) { setPrevPath(pathname); setOpen(false); setMoreOpen(false); setUserOpen(false); }
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const logout = () => { signOut(); push(tAuth("loggedOut"), "info"); router.push("/"); };
  const u = hydrated ? user : null;

  return (
    <header className={cn("fixed inset-x-0 top-0 z-[1100] transition-all duration-300", overHero ? "bg-gradient-to-b from-navy/60 to-transparent" : "bg-white/90 shadow-soft backdrop-blur-lg")}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-2 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2">{t("skip")}</a>
      <nav className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:px-6 lg:h-[72px] lg:px-8" aria-label="Main">
        <Link href="/" className={cn("flex items-center gap-2 font-extrabold tracking-tight", overHero ? "text-white" : "text-navy")}>
          <span className="grid size-9 place-items-center rounded-xl bg-turquoise text-white shadow-soft"><Mountain className="size-5" /></span>
          <span className="whitespace-nowrap text-base leading-none sm:text-lg">Kyrgyzstan<span className="text-turquoise"> Travel</span></span>
        </Link>

        <ul className="ms-6 hidden items-center gap-0.5 xl:flex">
          {main.map((l) => (
            <li key={l.href} className={l.key === "about" ? "hidden 2xl:block" : undefined}>
              <Link href={l.href} aria-current={isActive(l.href) ? "page" : undefined}
                className={cn("whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-semibold transition-colors 2xl:px-3 2xl:text-sm", overHero ? "text-white/90 hover:bg-white/10" : "text-navy/80 hover:bg-navy/5", isActive(l.href) && (overHero ? "bg-white/15 text-white" : "bg-turquoise/10 text-turquoise-dark"))}>
                {t(l.key)}
              </Link>
            </li>
          ))}
          <li className="relative">
            <button onClick={() => setMoreOpen((o) => !o)} aria-expanded={moreOpen} className={cn("inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold cursor-pointer", overHero ? "text-white/90 hover:bg-white/10" : "text-navy/80 hover:bg-navy/5")}>
              {t("more")} <ChevronDown className="size-4" />
            </button>
            {moreOpen && (
              <div className="absolute end-0 mt-2 w-60 rounded-2xl bg-white p-2 shadow-lift ring-1 ring-navy/10">
                <Link href="/about" className="block rounded-xl px-3 py-2 text-sm font-medium text-navy hover:bg-mist 2xl:hidden">{t("about")}</Link>
                {more.map((l) => <Link key={l.href} href={l.href} className="block rounded-xl px-3 py-2 text-sm font-medium text-navy hover:bg-mist">{t(l.key)}</Link>)}
              </div>
            )}
          </li>
        </ul>

        <div className="ms-auto flex items-center gap-1">
          <LanguageSelector variant={overHero ? "dark" : "light"} />
          <Link href="/favorites" aria-label={t("favorites")} className={cn("relative grid size-10 place-items-center rounded-full", overHero ? "text-white hover:bg-white/10" : "text-navy hover:bg-navy/5")}>
            <Heart className="size-5" />
            {hydrated && favCount > 0 && <span className="absolute -end-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-rose-500 text-[10px] font-bold text-white">{favCount}</span>}
          </Link>
          {u ? (
            <div className="relative hidden sm:block">
              <button onClick={() => setUserOpen((o) => !o)} aria-expanded={userOpen} className={cn("flex h-10 items-center gap-2 rounded-full ps-1 pe-3 text-sm font-semibold cursor-pointer", overHero ? "text-white hover:bg-white/10" : "text-navy hover:bg-navy/5")}>
                <span className="grid size-8 place-items-center rounded-full bg-sand font-bold text-navy">{u.name.slice(0, 1).toUpperCase()}</span>
                <span className="max-w-24 truncate">{u.name}</span>
              </button>
              {userOpen && (
                <div className="absolute end-0 mt-2 w-56 rounded-2xl bg-white p-2 text-navy shadow-lift ring-1 ring-navy/10">
                  <p className="px-3 py-1.5 text-xs text-navy/50">{t("profile")} · {u.role}</p>
                  <Link href={dashboardPath(u.role)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-mist"><LayoutDashboard className="size-4" />{t("dashboard")}</Link>
                  {u.role === "admin" && <Link href="/admin" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-mist"><Shield className="size-4" />{t("admin")}</Link>}
                  <Link href="/get-started" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-mist"><Repeat className="size-4" />{t("changeRole")}</Link>
                  <button onClick={logout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-red-600 hover:bg-red-50 cursor-pointer"><LogOut className="size-4" />{t("logout")}</button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login" className={cn("hidden h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold sm:inline-flex", overHero ? "bg-white text-navy hover:bg-sand" : "bg-navy text-white hover:bg-navy-soft")}>
              <User className="size-4" />{t("login")}
            </Link>
          )}
          <button onClick={() => setOpen(true)} aria-label={t("menu")} className={cn("grid size-10 place-items-center rounded-full xl:hidden cursor-pointer", overHero ? "text-white" : "text-navy")}>
            <Menu className="size-6" />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[1200] xl:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-navy/50" onClick={() => setOpen(false)} />
            <motion.aside role="dialog" aria-modal="true" aria-label={t("menu")} initial={{ x: slide }} animate={{ x: 0 }} exit={{ x: slide }} transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="absolute inset-y-0 end-0 flex w-[min(88vw,380px)] flex-col overflow-y-auto bg-white p-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-lg font-extrabold">{t("menu")}</span>
                <button onClick={() => setOpen(false)} aria-label="Close" className="grid size-10 place-items-center rounded-full hover:bg-mist cursor-pointer"><X className="size-6" /></button>
              </div>
              <ul className="space-y-1">
                {[...main, ...more].map((l) => (
                  <li key={l.href}><Link href={l.href} className={cn("block rounded-xl px-3 py-2.5 font-semibold", isActive(l.href) ? "bg-turquoise/10 text-turquoise-dark" : "hover:bg-mist")}>{t(l.key)}</Link></li>
                ))}
              </ul>
              <div className="mt-auto space-y-2 border-t border-navy/10 pt-4">
                {u ? (
                  <>
                    <Link href={dashboardPath(u.role)} className="flex items-center gap-2 rounded-xl bg-mist px-3 py-2.5 font-semibold"><LayoutDashboard className="size-4" />{t("dashboard")}</Link>
                    <Link href="/get-started" className="flex items-center gap-2 rounded-xl px-3 py-2.5 font-semibold"><Repeat className="size-4" />{t("changeRole")}</Link>
                    <button onClick={logout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 font-semibold text-red-600 cursor-pointer"><LogOut className="size-4" />{t("logout")}</button>
                  </>
                ) : (
                  <Link href="/login" className="flex items-center justify-center gap-2 rounded-full bg-navy px-4 py-3 font-semibold text-white"><User className="size-4" />{t("login")}</Link>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
