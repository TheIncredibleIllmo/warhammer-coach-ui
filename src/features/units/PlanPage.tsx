import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import type { PlanRole } from '@/api/client'
import { planQuery } from '@/api/queries'
import { Notice } from '@/components/Notice'
import { useTexts } from '@/i18n'

const roleShapes: Record<PlanRole, ReactNode> = {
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

function RoleIcon({ role }: { role: PlanRole }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 shrink-0 fill-current">
      {roleShapes[role]}
    </svg>
  )
}

export function PlanPage() {
  const plan = useQuery(planQuery)
  const { plan: texts } = useTexts()

  if (plan.isPending) return <p role="status">{texts.loading}</p>
  if (plan.isError) return <Notice message={texts.failed} onRetry={() => plan.refetch()} />

  const current = plan.data
  const seen = new Map<string, number>()
  const jobRows = current.jobs.map((job) => {
    const base = `${job.id}-${job.role}-${job.name}`
    const count = (seen.get(base) ?? 0) + 1
    seen.set(base, count)
    return { job, key: count === 1 ? base : `${base}-${count}` }
  })

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold leading-tight">{texts.title}</h1>
        <p className="text-xl font-semibold text-bright">{current.name}</p>
        <p className="max-w-prose text-lg">{texts.intro}</p>
        {!current.isYours ? (
          <p className="max-w-prose text-soft">
            {texts.practice}{' '}
            <Link to="/list" className="text-accent underline underline-offset-4 hover:text-bright">
              {texts.changeList}
            </Link>
          </p>
        ) : null}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">{texts.jobsTitle}</h2>
        <ul className="flex flex-col gap-2">
          {jobRows.map(({ job, key }) => (
            <li key={key} className="flex flex-col gap-2 rounded-lg border border-line bg-panel p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {Object.hasOwn(texts.roles, job.role) && Object.hasOwn(roleShapes, job.role) ? (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-raised px-2.5 py-1 text-sm font-semibold text-soft">
                    <RoleIcon role={job.role} />
                    {texts.roles[job.role]}
                  </span>
                ) : null}
                <Link
                  to="/units/$id"
                  params={{ id: job.id }}
                  className="inline-flex min-h-11 items-center text-lg font-semibold text-accent underline underline-offset-4 hover:text-bright"
                >
                  {job.name}
                </Link>
              </div>
              <p className="max-w-prose text-bright">{job.do}</p>
              <p className="max-w-prose text-sm text-soft">{job.why}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">{texts.checksTitle}</h2>
        <ul className="flex flex-col gap-2">
          {current.checks.map((check) => (
            <li
              key={check.question}
              className={`flex flex-col gap-2 rounded-lg border bg-panel p-4 ${
                check.covered ? 'border-line' : 'border-dashed border-miss'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-semibold leading-tight">{check.question}</h3>
                <span
                  className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                    check.covered ? 'text-hit' : 'text-miss'
                  }`}
                >
                  <span aria-hidden="true">{check.covered ? '✓' : '!'}</span>
                  {check.covered ? texts.ready : texts.watchOut}
                </span>
              </div>
              <p className="max-w-prose text-bright">{check.answer}</p>
              {check.units.length > 0 ? (
                <p className="text-sm text-soft">
                  {texts.units} {check.units.join(', ')}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
