"use client";
import { create } from "zustand";

interface Toast { id: number; text: string; tone: "ok" | "info" | "warn"; }
export const useToast = create<{ toasts: Toast[]; push: (text: string, tone?: Toast["tone"]) => void; dismiss: (id: number) => void }>((set, get) => ({
  toasts: [],
  push: (text, tone = "ok") => {
    const id = Date.now() + Math.random();
    set({ toasts: [...get().toasts, { id, text, tone }] });
    setTimeout(() => get().dismiss(id), 4000);
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));
