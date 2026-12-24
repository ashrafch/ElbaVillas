type Option<T> = { value: T; label: string }

/** Two or three exclusive options, shown as one control. */
export function Choice<T extends string | number | boolean>({ label, options, value, onChange }: {
  label: string; options: Option<T>[]; value: T; onChange: (value: T) => void
}) {
  return (
    <div role="group" aria-label={label} className="flex w-fit rounded-lg bg-granito-2 p-1">
      {options.map(option => (
        <button key={String(option.value)} type="button" aria-pressed={option.value === value} onClick={() => onChange(option.value)}
          className="min-h-10 rounded-md px-4 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-mare aria-pressed:text-granito aria-pressed:bg-mare">
          {option.label}
        </button>
      ))}
    </div>
  )
}
