"use client";
import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useTranslations } from "next-intl";
import { X, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label, Textarea } from "@/components/ui/primitives";
import { useToast } from "@/store/toast";

export function ContactDialog({ name, trigger }: { name: string; trigger: React.ReactNode }) {
  const t = useTranslations("business");
  const push = useToast((s) => s.push);
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild><button type="button" className="cursor-pointer">{trigger}</button></Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[1600] bg-navy/50 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[1700] w-[min(92vw,460px)] -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-white p-6 shadow-lift">
          <Dialog.Title className="pe-8 text-xl font-extrabold">{t("contactTitle", { name })}</Dialog.Title>
          <Dialog.Description className="mt-3 flex gap-2 rounded-2xl bg-amber-50 p-3 text-sm text-amber-900"><Info className="mt-0.5 size-4 shrink-0" />{t("contactDemo")}</Dialog.Description>
          <form className="mt-4" onSubmit={(e) => { e.preventDefault(); push(t("sentDemo"), "info"); setMsg(""); setOpen(false); }}>
            <Label htmlFor="contact-msg">{t("message")}</Label>
            <Textarea id="contact-msg" value={msg} onChange={(e) => setMsg(e.target.value)} required />
            <Button className="mt-4 w-full" type="submit">{t("send")}</Button>
          </form>
          <Dialog.Close className="absolute end-4 top-4 grid size-9 place-items-center rounded-full hover:bg-mist cursor-pointer" aria-label="Close"><X className="size-5" /></Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
