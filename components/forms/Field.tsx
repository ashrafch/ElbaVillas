import type { ReactNode } from "react"

export const control = "w-full scroll-mt-28 rounded-lg border border-input bg-white px-3.5 text-base text-mare transition-colors focus-visible:border-mare focus-visible:outline-3 focus-visible:outline-mare/25 aria-invalid:border-destructive"

/** ARIA wiring for a control inside a Field. */
export const described = (id: string, error?: string) =>
  ({ id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-errore` : undefined }) as const

export function Field({ id, label, optional, error, children }: { id: string; label: string; optional?: boolean; error?: string; children: ReactNode }) {
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="font-medium">{label}{optional && <span className="font-normal text-pietra"> (facoltativo)</span>}</label>
      {children}
      {error && <p id={`${id}-errore`} className="text-sm text-destructive">{error}</p>}
    </div>
  )
}
