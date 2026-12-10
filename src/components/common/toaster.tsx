"use client";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import { useToast } from "@/store/toast";

export function Toaster() {
  const { toasts, dismiss } = useToast();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[2000] flex flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
            className="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl bg-navy px-4 py-3 text-sm text-white shadow-lift">
            {t.tone === "ok" ? <CheckCircle2 className="size-5 text-turquoise" /> : t.tone === "warn" ? <TriangleAlert className="size-5 text-amber-300" /> : <Info className="size-5 text-sky" />}
            <span>{t.text}</span>
            <button onClick={() => dismiss(t.id)} aria-label="Close" className="ms-2 opacity-70 hover:opacity-100"><X className="size-4" /></button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
