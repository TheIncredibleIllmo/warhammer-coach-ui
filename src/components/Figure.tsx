import type { ReactNode } from 'react'

/** Our own simple shapes, never official art. One for each kind of unit the API knows. */
const shapes: Record<string, { box: string; shape: ReactNode }> = {
  infantry: {
    box: '0 0 24 32',
    shape: (
      <>
        <circle cx="12" cy="6" r="4" />
        <path d="M6 14a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v7H6z" />
        <path d="M7 22h4l-.5 9H6.5zM13 22h4l.5 9h-4z" />
        <path d="M2 15.5 21 13v2.4L2 18z" />
      </>
    ),
  },
  heavy: {
    box: '0 0 30 32',
    shape: (
      <>
        <circle cx="15" cy="7" r="3.5" />
        <circle cx="6" cy="12" r="5" />
        <circle cx="24" cy="12" r="5" />
        <path d="M8 11h14v11H8z" />
        <path d="M7 23h7v8H6zM16 23h7l1 8h-8z" />
        <path d="M3 17h5v7H3zM22 17h5v7h-5z" />
      </>
    ),
  },
  vehicle: {
    box: '0 0 56 32',
    shape: (
      <>
        <rect x="2" y="20" width="46" height="11" rx="5.5" />
        <path d="M6 19 11 11h28l6 8z" />
        <rect x="17" y="4" width="15" height="7" rx="2" />
        <path d="M32 6h22v2.5H32z" />
      </>
    ),
  },
  walker: {
    box: '0 0 40 32',
    shape: (
      <>
        <rect x="11" y="3" width="18" height="15" rx="4" />
        <path d="M2 7h7v5H7v9H3zM31 7h7l-1 14h-4v-9h-2z" />
        <path d="M12 19h6v7l-1 2h1v3h-9v-3l3-3zM22 19h6v6l3 3v3h-9v-3h1l-1-2z" />
      </>
    ),
  },
}

type Props = { kind: string; className?: string }

export function Figure({ kind, className = 'h-8 fill-soft' }: Props) {
  const { box, shape } = shapes[kind] ?? shapes.infantry ?? { box: '0 0 1 1', shape: null }

  return (
    <svg viewBox={box} aria-hidden="true" className={className}>
      {shape}
    </svg>
  )
}
