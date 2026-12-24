"use client"

import { Menu, X } from "lucide-react"
import { useEffect, useState } from "react"

import { useAnchor } from "@/components/layout/use-section"
import { WhatsAppButton } from "@/components/layout/WhatsAppButton"
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { siteConfig } from "@/lib/site"

const icon = "grid size-11 place-items-center rounded-lg focus-visible:outline-2 focus-visible:outline-luce"

/** Full-screen menu. The dialog holds the focus, closes with Esc and gives the focus back. */
export function MobileMenu({ current }: { current?: string }) {
  const [open, setOpen] = useState(false)
  const to = useAnchor()
  const close = () => setOpen(false)
  useEffect(() => {
    if (!open) return
    const leave = () => setOpen(false)
    window.addEventListener("popstate", leave)
    return () => window.removeEventListener("popstate", leave)
  }, [open])
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger aria-label="Apri il menu" className={`${icon} -mr-2.5 xl:hidden`}>
        <Menu aria-hidden="true" className="size-6" />
      </DialogTrigger>
      <DialogContent showCloseButton={false}
        className="inset-0 top-0 left-0 z-[90] flex h-dvh max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-y-auto rounded-none bg-mare px-5 pb-8 text-granito ring-0 data-open:zoom-in-100 sm:max-w-none">
        <div className="flex h-18 shrink-0 items-center justify-between">
          <DialogTitle className="font-heading text-[1.45rem]">{siteConfig.name}</DialogTitle>
          <DialogClose aria-label="Chiudi il menu" className={`${icon} -mr-2.5`}><X aria-hidden="true" className="size-6" /></DialogClose>
        </div>
        <nav aria-label="Menu" className="my-auto flex flex-col py-6">
          {siteConfig.navItems.map((item) => (
            <a key={item.href} href={to(item.href)} onClick={close} aria-current={item.href === current ? "location" : undefined}
              className="py-2.5 font-heading text-[2rem] leading-tight aria-[current]:text-luce">
              {item.label}
            </a>
          ))}
        </nav>
        <a href={to("#contatti")} onClick={close} className="btn btn-luce">Richiedi il dossier</a>
        <WhatsAppButton className="btn btn-linea mt-3" />
      </DialogContent>
    </Dialog>
  )
}
