"use client"

import Image from "next/image"
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"
import { RotateCw } from "lucide-react"
import { type PointerEvent, useEffect, useRef, useState } from "react"

import { useMotionPreference } from "@/components/motion/use-motion-preference"
import type { residence } from "@/lib/residences"
import { planImage } from "@/lib/seccheto-plans"

type Residence = ReturnType<typeof residence>
const ease = [0.65, 0, 0.35, 1] as const
const turn = 1.1
const sizes = "(min-width: 1400px) 616px, (min-width: 768px) 46vw, 100vw"

/** Veiled photo and a centred invitation to turn the card, shown while the pointer rests on it. */
function Invite({ children }: { children: string }) {
  return (
    <span aria-hidden="true" className="invito pointer-events-none absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-500 [@media(hover:hover)]:group-hover/card:opacity-100 group-has-[:focus-visible]/card:opacity-100 group-data-[turning=true]/card:!opacity-0">
      <span className="absolute inset-0 bg-fondale/50 backdrop-blur-[3px]" />
      <span className="relative flex flex-col items-center gap-4 text-center text-granito">
        <span className="grid size-18 place-items-center rounded-full bg-luce text-mare">
          <RotateCw className="size-7 transition-transform duration-[1.1s] ease-out group-hover/card:rotate-180" />
        </span>
        <span className="font-heading text-[1.75rem] leading-none">{children}</span>
      </span>
    </span>
  )
}

/** The facade of a home: it leans gently towards the pointer and turns over to show its plan. */
export function ResidenceCard({ r }: { r: Residence }) {
  const calm = useMotionPreference()
  const [plan, setPlan] = useState(false)
  // While the card turns the invitation hides, so the far side arrives clean.
  const [turning, setTurning] = useState(false)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  function flip() {
    setPlan(p => !p)
    setTurning(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setTurning(false), turn * 1000)
  }
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const tiltX = useSpring(useTransform(py, [-0.5, 0.5], [4, -4]), { stiffness: 120, damping: 18 })
  const tiltY = useSpring(useTransform(px, [-0.5, 0.5], [-5, 5]), { stiffness: 120, damping: 18 })

  function lean(event: PointerEvent<HTMLDivElement>) {
    if (calm || event.pointerType !== "mouse") return
    const box = event.currentTarget.getBoundingClientRect()
    px.set((event.clientX - box.left) / box.width - 0.5)
    py.set((event.clientY - box.top) / box.height - 0.5)
  }
  const rest = () => { px.set(0); py.set(0) }

  const face = "absolute inset-0 overflow-hidden rounded-xl bg-fondale [backface-visibility:hidden]"
  const fade = (shown: boolean) => ({ opacity: shown ? 1 : 0, transition: "opacity .4s" })
  return (
    <div data-turning={turning} className="group/card relative [perspective:1600px]" onPointerMove={lean} onPointerLeave={rest}>
      <motion.div style={calm ? undefined : { rotateX: tiltX, rotateY: tiltY }} className="[transform-style:preserve-3d]">
        <motion.div animate={calm ? { opacity: 1 } : { rotateY: plan ? 180 : 0 }} transition={{ duration: turn, ease }}
          className="relative aspect-[3/2] sm:aspect-video [transform-style:preserve-3d]">
          <div className={face} style={calm ? fade(!plan) : undefined}>
            <Image src={r.facade} alt={r.alt} fill className="object-cover" sizes={sizes} />
            <Invite>Gira la villa</Invite>
          </div>
          <div className={face} style={calm ? fade(plan) : { transform: "rotateY(180deg)" }}>
            <Image src={planImage(r.home, "terra", "giorno")} alt={`Pianta del piano terra del ${r.name}, vista dall’alto con l’arredo`} fill className="object-cover mix-blend-lighten" sizes={sizes} />
          </div>
        </motion.div>
      </motion.div>
      {/* The whole card turns it. With a mouse the invitation appears on the photo; on touch a label stays visible. */}
      <button type="button" onClick={flip} aria-pressed={plan}
        aria-label={plan ? `Torna alla facciata del ${r.name}` : `Gira la villa: pianta del piano terra del ${r.name}`}
        className="absolute inset-0 z-10 cursor-pointer rounded-xl focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-luce">
        <span aria-hidden="true" className={`absolute top-3 right-3 inline-flex min-h-10 items-center gap-2 rounded-lg px-3.5 text-sm font-medium transition-opacity duration-300 ${plan ? "bg-mare-2 text-granito" : "bg-luce text-mare [@media(hover:hover)]:hidden"} ${turning ? "opacity-0" : ""}`}>
          <RotateCw className={`size-4 transition-transform duration-700 ${plan ? "rotate-180" : ""}`} />
          {plan ? "Torna alla facciata" : "Gira la villa"}
        </span>
      </button>
    </div>
  )
}
