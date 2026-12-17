"use client"

import Image from "next/image"
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"
import { ArrowUpRight, RotateCw } from "lucide-react"
import { type PointerEvent, useEffect, useRef, useState } from "react"

import { useMotionPreference } from "@/components/motion/use-motion-preference"
import { ExplorePlansLink } from "@/components/sections/ExplorePlansLink"
import type { residence } from "@/lib/residences"
import { planImage } from "@/lib/seccheto-plans"

type Residence = ReturnType<typeof residence>
const ease = [0.65, 0, 0.35, 1] as const
const turn = 1.1

/** Veiled photo and a centred invitation to turn the card, shown while the pointer rests on it. */
function Invite({ title, detail }: { title: string; detail: string }) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-500 [@media(hover:hover)]:group-hover/card:opacity-100 group-has-[:focus-visible]/card:opacity-100 group-data-[turning=true]/card:!opacity-0">
      <span className="absolute inset-0 bg-notte/45 backdrop-blur-[3px]" />
      <span className="relative flex flex-col items-center text-center text-calce">
        <span className="grid size-20 place-items-center rounded-full border border-calce/45 bg-calce/10 backdrop-blur-md transition-transform duration-500 group-hover/card:scale-105">
          <RotateCw className="size-6 transition-transform duration-[1.1s] ease-out group-hover/card:-rotate-180" />
        </span>
        <span className="mt-4 font-heading text-[1.9rem] italic leading-none">{title}</span>
        <span className="mt-2 text-[0.68rem] uppercase tracking-[0.24em] text-calce/80">{detail}</span>
      </span>
    </span>
  )
}

/** A home type as a framed card: it leans gently towards the pointer and turns over to show its plan. */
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

  const face = "absolute inset-0 overflow-hidden [backface-visibility:hidden]"
  return (
    <article>
      <div data-turning={turning} className="group/card relative [perspective:1600px]" onPointerMove={lean} onPointerLeave={rest}>
        {/* The gold frame stays put while the card leans: the depth reads without any shadow trickery. */}
        <span aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-3 border border-coppo/35 sm:translate-x-4 sm:translate-y-4" />
        <motion.div style={calm ? undefined : { rotateX: tiltX, rotateY: tiltY }} className="relative [transform-style:preserve-3d]">
          <motion.div
            animate={calm ? { opacity: 1 } : { rotateY: plan ? 180 : 0 }}
            transition={{ duration: turn, ease }}
            className="relative aspect-[16/10] [transform-style:preserve-3d]"
          >
            <div className={face} style={calm ? { opacity: plan ? 0 : 1, transition: "opacity .4s" } : undefined}>
              <Image src={r.facade} alt={r.alt} fill className="object-cover transition-transform duration-[1.2s] ease-out [@media(hover:hover)]:group-hover/card:scale-[1.04]" sizes="(min-width: 1280px) 560px, (min-width: 768px) 46vw, 100vw" />
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-notte/75 to-transparent" />
              <span className="absolute bottom-4 left-5 font-heading text-[clamp(2.2rem,3.4vw,3.2rem)] italic leading-none text-calce">{r.name}</span>
              <Invite title="Gira la villa" detail="Scopri la pianta del piano terra" />
            </div>
            <div className={`${face} bg-notte`}
              style={calm ? { opacity: plan ? 1 : 0, transition: "opacity .4s" } : { transform: "rotateY(180deg)" }}>
              <Image src={planImage(r.home, "terra", "giorno")} alt={`Pianta del piano terra del ${r.name}, vista dall’alto con l’arredo`}
                fill className="object-cover transition-transform duration-[1.2s] ease-out [@media(hover:hover)]:group-hover/card:scale-[1.04]" sizes="(min-width: 1280px) 560px, (min-width: 768px) 46vw, 100vw" />
              <span className="absolute bottom-4 left-5 text-xs uppercase tracking-[0.2em] text-calce/85">{r.name} · Piano terra dall’alto</span>
              <Invite title="Torna alla facciata" detail={`${r.name} · Vista esterna`} />
            </div>
          </motion.div>
        </motion.div>
        {/* The whole card turns it. With a mouse the invitation appears on the photo; on touch a small pill stays visible. */}
        <button type="button" onClick={flip} aria-pressed={plan}
          aria-label={plan ? `Torna alla facciata del ${r.name}` : `Gira la card: pianta del piano terra del ${r.name}`}
          className="absolute inset-0 z-10 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-coppo">
          <span aria-hidden="true" className="absolute right-3 top-3 inline-flex min-h-9 items-center gap-2 rounded-full bg-notte/70 px-3.5 text-[0.68rem] uppercase tracking-[0.16em] text-calce backdrop-blur-md [@media(hover:hover)]:hidden">
            <RotateCw className={`size-3.5 transition-transform duration-700 ${plan ? "-rotate-180" : ""}`} />
            {plan ? "Facciata" : "Pianta"}
          </span>
        </button>
      </div>
      <h3 className="mt-8 font-heading text-3xl font-semibold leading-none sm:text-[2.4rem]">{r.title}</h3>
      <p className="mt-3 max-w-[46ch] text-sm leading-6 text-macchia/75">{r.description}</p>
      <dl className="mt-5 grid grid-cols-4 border-y border-granito">
        {r.specs.map(({ label, value }) => (
          <div key={label} className="flex flex-col-reverse border-r border-granito py-3 pl-3 first:pl-0 last:border-r-0">
            <dt className="mt-1 text-[0.68rem] uppercase tracking-[0.16em] text-macchia/60">{label}</dt>
            <dd className="font-heading text-2xl font-semibold leading-none sm:text-[1.7rem]">{value}</dd>
          </div>
        ))}
      </dl>
      <ExplorePlansLink home={r.home}
        className="mt-5 inline-flex min-h-12 items-center gap-3 rounded-full border border-macchia/25 px-5 text-sm transition hover:border-coppo hover:bg-coppo hover:text-calce">
        Esplora le piante del tipo {r.home} <ArrowUpRight aria-hidden="true" className="size-4" />
      </ExplorePlansLink>
    </article>
  )
}
