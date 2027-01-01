import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { planQuery } from '@/api/queries'
import { Notice } from '@/components/Notice'
import { RoleIcon, roleShapes } from '@/components/RoleIcon'
import { useTexts } from '@/i18n'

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
