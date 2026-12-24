import { z } from "zod"

import { villas } from "@/lib/villas"

export const leadSchema = z.object({
  firstName: z.string().trim().min(2, "Scrivi il tuo nome"),
  lastName: z.string().trim().min(2, "Scrivi il tuo cognome"),
  email: z.string().trim().email("Scrivi un’email completa, per esempio nome@dominio.it"),
  phone: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || /^[+()\d\s.-]{7,20}$/.test(value), "Usa solo cifre, spazi e il prefisso, per esempio +39 333 1234567"),
  budget: z.string().trim().optional(),
  interest: z.enum(["acquisto", "investimento", "informazioni", "visita"], {
    message: "Scegli una delle quattro risposte",
  }),
  villaId: z.string().refine((value) => value === "" || villas.some(({ id }) => id === value), "Seleziona una residenza").optional(),
  message: z.string().trim().max(2500, "Il messaggio può avere al massimo 2500 caratteri").optional(),
  privacyAccepted: z.boolean().refine((value) => value, "Serve il consenso per poterti rispondere"),
  website: z.string().optional(),
})
