"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { useForm, useWatch } from "react-hook-form"

import { Field, control, described } from "@/components/forms/Field"
import { scenarioEvent, scenarioOpening, withoutScenario } from "@/lib/simulator"
import { leadSchema } from "@/lib/validations"
import { villaInquiryEvent, villas } from "@/lib/villas"
import type { LeadFormValues } from "@/types/lead"

const interests = [
  { value: "acquisto", label: "Comprare casa" },
  { value: "investimento", label: "Investire" },
  { value: "visita", label: "Visitare" },
  { value: "informazioni", label: "Informazioni" },
] as const

const blank = { firstName: "", lastName: "", email: "", phone: "", budget: "", message: "", website: "", villaId: "", privacyAccepted: false }
const unreachable = "La richiesta non è partita. Controlla la connessione e premi di nuovo «Invia la richiesta»: quello che hai scritto è ancora qui."

export function LeadForm() {
  const [failure, setFailure] = useState("")
  const [sentTo, setSentTo] = useState("")
  const done = useRef<HTMLDivElement>(null)
  const { register, handleSubmit, reset, setValue, setFocus, getValues, control: fields, formState: { errors, isSubmitting } } = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema), defaultValues: blank,
  })
  const villaId = useWatch({ control: fields, name: "villaId" })
  const withScenario = Boolean(useWatch({ control: fields, name: "message" })?.includes(scenarioOpening))
  const chosen = villas.find(({ id }) => id === villaId)

  useEffect(() => {
    function choose(event: Event) {
      const id = (event as CustomEvent<string>).detail
      if (villas.some(villa => villa.id === id)) { setSentTo(""); setValue("villaId", id, { shouldDirty: true }) }
    }
    // The numbers of the simulator land in the message: they replace an earlier scenario and never the visitor's own words.
    function describe(event: Event) {
      const text = (event as CustomEvent<string>).detail
      const own = withoutScenario(getValues("message") ?? "")
      setSentTo("")
      setValue("interest", "investimento", { shouldDirty: true })
      setValue("message", [own, text].filter(Boolean).join("\n\n"), { shouldDirty: true })
    }
    window.addEventListener(villaInquiryEvent, choose)
    window.addEventListener(scenarioEvent, describe)
    return () => {
      window.removeEventListener(villaInquiryEvent, choose)
      window.removeEventListener(scenarioEvent, describe)
    }
  }, [setValue, getValues])
  useEffect(() => { if (sentTo) done.current?.focus() }, [sentTo])

  function again() {
    setSentTo("")
    // The form is back on the page at the next frame.
    requestAnimationFrame(() => { document.getElementById("modulo")?.scrollIntoView(); setFocus("firstName") })
  }

  async function send(values: LeadFormValues) {
    setFailure("")
    try {
      const response = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) })
      const reply = await response.json() as { success: boolean; message: string }
      if (!response.ok || !reply.success) { setFailure(reply.message || unreachable); return }
      reset(blank)
      setSentTo(values.email)
    } catch { setFailure(unreachable) }
  }

  const panel = "rounded-xl bg-granito p-6 text-mare sm:p-9 basso:px-8 basso:py-6"
  if (sentTo) return (
    <div ref={done} tabIndex={-1} role="status" className={`${panel} flex min-h-96 flex-col justify-center outline-none`}>
      <h3 className="titolo-2">Richiesta inviata</h3>
      <p className="testo mt-3 max-w-[44ch] text-pietra">Ti rispondiamo a {sentTo} con il dossier e le disponibilità. Se non vedi nulla, controlla anche la posta indesiderata.</p>
      <button type="button" onClick={again} className="btn btn-linea mt-7 w-fit">Invia un’altra richiesta</button>
    </div>
  )
  return (
    <form id="modulo" noValidate onSubmit={handleSubmit(send)} className={`${panel} grid scroll-mt-24 gap-5 basso:scroll-mt-22 basso:gap-3.5`}>
      {(chosen || withScenario) && (
        <div role="status" className="-mb-1 border-b border-pietra/30 pb-4">
          {chosen && <p className="flex flex-wrap items-baseline justify-between gap-x-4 font-heading text-2xl">
            Richiesta per {chosen.name}
            <button type="button" onClick={() => { setValue("villaId", ""); requestAnimationFrame(() => setFocus("villaId")) }} className="link min-h-10 font-sans text-base">Togli la scelta</button>
          </p>}
          {withScenario && <p className="text-pietra">I numeri del calcolo sono già nel messaggio, qui sotto.</p>}
        </div>
      )}
      <input tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" {...register("website")} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="firstName" label="Nome" error={errors.firstName?.message}>
          <input {...described("firstName", errors.firstName?.message)} className={`${control} h-12`} autoComplete="given-name" {...register("firstName")} />
        </Field>
        <Field id="lastName" label="Cognome" error={errors.lastName?.message}>
          <input {...described("lastName", errors.lastName?.message)} className={`${control} h-12`} autoComplete="family-name" {...register("lastName")} />
        </Field>
        <Field id="email" label="Email" error={errors.email?.message}>
          <input {...described("email", errors.email?.message)} type="email" className={`${control} h-12`} autoComplete="email" {...register("email")} />
        </Field>
        <Field id="phone" label="Telefono" optional error={errors.phone?.message}>
          <input {...described("phone", errors.phone?.message)} type="tel" className={`${control} h-12`} autoComplete="tel" {...register("phone")} />
        </Field>
      </div>
      <fieldset aria-describedby={errors.interest ? "interest-errore" : undefined}>
        <legend className="font-medium">Che cosa ti interessa?</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {interests.map(({ value, label }) => (
            <label key={value} className="flex min-h-11 cursor-pointer items-center rounded-lg border border-input px-4 transition-colors hover:border-mare has-checked:border-mare has-checked:bg-mare has-checked:text-granito has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-mare/40">
              <input type="radio" value={value} className="sr-only" {...register("interest")} />{label}
            </label>
          ))}
        </div>
        {errors.interest && <p id="interest-errore" className="mt-1.5 text-sm text-destructive">{errors.interest.message}</p>}
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="villaId" label="Residenza">
          <select id="villaId" className={`${control} h-12`} {...register("villaId")}>
            <option value="">Non ho ancora scelto</option>
            {villas.filter(({ confirmedStatus }) => confirmedStatus !== "sold").map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </Field>
        <Field id="budget" label="Budget" optional>
          <input id="budget" className={`${control} h-12`} {...register("budget")} />
        </Field>
      </div>
      <Field id="message" label="Messaggio" optional error={errors.message?.message}>
        <textarea {...described("message", errors.message?.message)} rows={withScenario ? 7 : 2} className={`${control} py-3`} {...register("message")} />
      </Field>
      <div>
        <label className="flex items-start gap-3">
          <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-mare" aria-invalid={errors.privacyAccepted ? true : undefined}
            aria-describedby={errors.privacyAccepted ? "privacy-errore" : undefined} {...register("privacyAccepted")} />
          <span>Acconsento all’uso dei miei dati per ricevere risposta, come spiegato nella <Link href="/privacy" className="link" target="_blank">privacy</Link>.</span>
        </label>
        {errors.privacyAccepted && <p id="privacy-errore" className="mt-1.5 text-sm text-destructive">{errors.privacyAccepted.message}</p>}
      </div>
      {failure && <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/8 p-4 text-destructive">{failure}</p>}
      <button type="submit" disabled={isSubmitting} className="btn btn-luce disabled:opacity-60">{isSubmitting ? "Invio in corso…" : "Invia la richiesta"}</button>
    </form>
  )
}
