import type { ReactNode } from 'react'
import type { PlanRole } from '@/api/client'

export const roleShapes: Record<PlanRole, ReactNode> = {
  Lead: (
    <>
      <path d="M12 2.5 14.9 8.4l6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z" />
    </>
  ),
  Carry: (
    <>
      <rect x="2" y="13" width="20" height="7" rx="3.5" />
      <path d="M4.5 12 7 6h10l2.5 6z" />
    </>
  ),
  Hunt: (
    <>
      <circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <path d="M11 2h2v5h-2zM11 17h2v5h-2zM2 11h5v2H2zM17 11h5v2h-5z" />
      <circle cx="12" cy="12" r="2" />
    </>
  ),
  Hold: (
    <>
      <path d="M12 2.5 20 6v6.2c0 4.5-3.4 7.9-8 9.3-4.6-1.4-8-4.8-8-9.3V6z" />
    </>
  ),
  Fight: (
    <>
      <path d="M4 20 6.5 21.5 18 10l1.5-5-5 1.5L3 18z" />
      <path d="M20 20 17.5 21.5 6 10 4.5 5l5 1.5L21 18z" />
    </>
  ),
  Shoot: (
    <>
      <path d="M2 10h13V6.5l7 5.5-7 5.5V14H2z" />
    </>
  ),
}

export function RoleIcon({ role }: { role: PlanRole }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 shrink-0 fill-current">
      {roleShapes[role]}
    </svg>
  )
}
