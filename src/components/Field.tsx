import type { ReactNode } from 'react'

type Props = { id: string; label: string; error?: string; children: ReactNode }

export const inputClass =
  'min-h-12 w-full rounded-lg border border-line bg-panel px-3 text-lg text-bright aria-invalid:border-dashed aria-invalid:border-miss'

/** Label, control and error for one form field. The control uses `id` and `${id}-error`. */
export function Field({ id, label, error, children }: Props) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {children}
      <p id={`${id}-error`} className="min-h-6 text-miss">
        {error}
      </p>
    </div>
  )
}
