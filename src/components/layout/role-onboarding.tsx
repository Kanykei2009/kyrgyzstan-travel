"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import { Store, Backpack, X } from "lucide-react";
import { useRouter, usePathname } from "@/i18n/navigation";
import { useApp } from "@/store/app-store";

export function RoleCards({ onPick }: { onPick: (role: "tourist" | "entrepreneur") => void }) {
  const t = useTranslations("roles");
  const cards = [
    { role: "tourist" as const, Icon: Backpack, title: t("touristTitle"), text: t("touristText"), cta: t("touristCta"), bg: "from-turquoise to-sky" },
    { role: "entrepreneur" as const, Icon: Store, title: t("entrepreneurTitle"), text: t("entrepreneurText"), cta: t("entrepreneurCta"), bg: "from-navy to-navy-soft" },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {cards.map(({ role, Icon, title, text, cta, bg }) => (
        <button key={role} onClick={() => onPick(role)} className={`group flex flex-col items-start rounded-3xl bg-gradient-to-br ${bg} p-6 text-start text-white shadow-soft transition-transform hover:-translate-y-1 cursor-pointer`}>
          <span className="grid size-12 place-items-center rounded-2xl bg-white/20"><Icon className="size-6" /></span>
          <span className="mt-5 text-xs font-bold uppercase tracking-widest text-white/70">{title}</span>
          <span className="mt-2 text-lg font-semibold leading-snug">“{text}”</span>
          <span className="mt-6 inline-flex h-11 items-center rounded-full bg-white px-5 text-sm font-bold text-navy group-hover:bg-sand">{cta}</span>
        </button>
      ))}
    </div>
  );
}

/** First-visit role chooser. Shown once per browser; can be reopened from /get-started. */
export function RoleOnboarding() {
  const t = useTranslations("roles");
  const { onboarded, user, setOnboarded } = useApp();
  const router = useRouter();
  const pathname = usePathname();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const skip = ["/login", "/register", "/get-started"].some((p) => pathname.startsWith(p));
    const id = setTimeout(() => {
      if (!useApp.persist.hasHydrated()) return;
      setShow(!useApp.getState().onboarded && !useApp.getState().user && !skip && !navigator.webdriver);
    }, 1200);
    return () => clearTimeout(id);
  }, [pathname, onboarded, user]);

  const pick = (role: "tourist" | "entrepreneur") => { setOnboarded(); setShow(false); router.push(`/register?role=${role}`); };
  const close = () => { setOnboarded(); setShow(false); };

  return (
    <AnimatePresence>
      {show && (
        <motion.div className="fixed inset-0 z-[1500] grid place-items-center bg-navy/60 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-labelledby="role-title">
          <motion.div initial={{ y: 30, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20 }} className="relative w-full max-w-2xl rounded-[2rem] bg-white p-6 shadow-lift sm:p-8">
            <button onClick={close} aria-label="Close" className="absolute end-4 top-4 grid size-10 place-items-center rounded-full hover:bg-mist cursor-pointer"><X className="size-5" /></button>
            <h2 id="role-title" className="text-3xl font-extrabold tracking-tight">{t("title")}</h2>
            <p className="mb-6 mt-1 text-navy/60">{t("subtitle")}</p>
            <RoleCards onPick={pick} />
            <button onClick={close} className="mx-auto mt-5 block text-sm font-semibold text-navy/60 underline-offset-4 hover:underline cursor-pointer">{t("later")}</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
