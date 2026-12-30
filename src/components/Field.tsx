import type { ReactNode } from 'react'

type Props = { id: string; label: string; error?: string; children: ReactNode }

export const inputClass =
  'min-h-12 w-full rounded-lg border-2 border-bone-dim/50 bg-mat-deep px-4 text-lg text-bone aria-invalid:border-dashed aria-invalid:border-miss'

/** Label, control and error for one form field. The control uses `id` and `${id}-error`. */
export function Field({ id, label, error, children }: Props) {
  return (
    <div className="flex flex-col gap-2">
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
