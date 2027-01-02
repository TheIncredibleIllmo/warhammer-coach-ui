import { type ReactNode, useId, useLayoutEffect, useRef, useState } from 'react'
import { useTexts } from '@/i18n'

type Props = { title: string; children: ReactNode }

export function SmallWindow({ title, children }: Props) {
  const { units: texts } = useTexts()
  const [open, setOpen] = useState(false)
  const titleId = useId()
  const openerRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!open || !dialog) return

    if (!dialog.open) dialog.showModal()

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      if (dialog.open) dialog.close()
      document.body.style.overflow = previousOverflow
      openerRef.current?.focus()
    }
  }, [open])

  return (
    <>
      <button
        ref={openerRef}
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center rounded-lg border border-line bg-panel px-3 py-2 text-left font-semibold text-bright"
      >
        {title}
      </button>

      {open ? (
        <dialog
          ref={dialogRef}
          aria-labelledby={titleId}
          onCancel={(event) => {
            event.preventDefault()
            setOpen(false)
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpen(false)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault()
              setOpen(false)
            }
          }}
          className="fixed inset-x-0 top-auto bottom-0 m-0 flex max-h-[85dvh] w-full max-w-none flex-col overflow-hidden rounded-t-xl border border-line bg-panel p-0 text-bright backdrop:bg-page/80 sm:inset-0 sm:m-auto sm:h-fit sm:max-w-lg sm:rounded-xl"
        >
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-4 py-3">
            <h2 id={titleId} className="text-xl font-semibold text-bright">
              {title}
            </h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex min-h-11 shrink-0 items-center rounded-lg border border-line px-4 text-base font-semibold text-bright"
            >
              {texts.close}
            </button>
          </div>
          <div className="overflow-y-auto px-4 py-4">{children}</div>
        </dialog>
      ) : null}
    </>
  )
}
