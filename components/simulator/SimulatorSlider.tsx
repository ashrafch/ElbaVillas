import { type CSSProperties, useId } from "react"

type Props = {
  label: string; value: number; min: number; max: number; step: number
  format: (value: number) => string; onChange: (value: number) => void
}

export function SimulatorSlider({ label, value, min, max, step, format, onChange }: Props) {
  const id = useId()
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} className="text-xl leading-none font-medium whitespace-nowrap tabular-nums">{format(value)}</output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={format(value)}
        onChange={event => onChange(Number(event.target.value))}
        className="cursore mt-0.5" style={{ "--pct": `${((value - min) / (max - min)) * 100}%` } as CSSProperties} />
    </div>
  )
}
