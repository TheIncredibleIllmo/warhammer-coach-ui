import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { armyQuery } from '@/api/queries'
import { Figure } from '@/components/Figure'
import { Notice } from '@/components/Notice'
import { useTexts } from '@/i18n'

export function UnitsPage() {
  const army = useQuery(armyQuery)
  const { app, battlefield, detachments, enemies, units: texts } = useTexts()

  if (army.isPending) return <p role="status">{texts.loading}</p>
  if (army.isError) return <Notice message={texts.failed} onRetry={() => army.refetch()} />

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold leading-tight">{app.units}</h1>
        <p className="max-w-prose text-lg">{texts.intro}</p>
        <div className="flex flex-wrap items-center gap-4">
          <Link
            to="/plan"
            className="inline-flex min-h-11 items-center rounded-lg bg-accent px-4 py-2 font-semibold text-page hover:opacity-90"
          >
            {texts.howToPlay}
          </Link>
          <Link
            to="/list"
            className="inline-flex min-h-11 items-center text-accent underline underline-offset-4 hover:text-bright"
          >
            {texts.changeList}
          </Link>
          <Link
            to="/detachments"
            className="inline-flex min-h-11 items-center text-accent underline underline-offset-4 hover:text-bright"
          >
            {detachments.link}
          </Link>
          <Link
            to="/battlefield"
            className="inline-flex min-h-11 items-center text-accent underline underline-offset-4 hover:text-bright"
          >
            {battlefield.link}
          </Link>
          <Link
            to="/enemies"
            className="inline-flex min-h-11 items-center text-accent underline underline-offset-4 hover:text-bright"
          >
            {enemies.link}
          </Link>
        </div>
        {!army.data.isYours ? <p className="max-w-prose text-soft">{texts.practice}</p> : null}
      </section>
      <ul className="flex flex-col gap-2">
        {army.data.units.map((unit) => (
          <li key={unit.id}>
            <Link
              to="/units/$id"
              params={{ id: unit.id }}
              className="flex min-h-14 items-center gap-4 rounded-lg border border-line bg-panel p-4 hover:border-accent"
            >
              <Figure kind={unit.kind} className="h-9 w-12 shrink-0 fill-soft" />
              <div className="flex flex-col">
                <span className="text-lg font-semibold leading-tight">{unit.name}</span>
                <span className="text-sm text-soft">{texts.models(unit.models)}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
