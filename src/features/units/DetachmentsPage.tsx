import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { codexQuery } from '@/api/queries'
import { Notice } from '@/components/Notice'
import { useTexts } from '@/i18n'
import { DetachmentCard } from './DetachmentCard'

export function DetachmentsPage() {
  const codex = useQuery(codexQuery)
  const { detachments: texts, units } = useTexts()

  if (codex.isPending) return <p role="status">{texts.loading}</p>
  if (codex.isError) return <Notice message={texts.failed} onRetry={() => codex.refetch()} />

  const { detachments, armyRules } = codex.data
  const yours = detachments.filter((detachment) => detachment.yours)
  const others = detachments.filter((detachment) => !detachment.yours)
  const isEmpty = detachments.length === 0 && armyRules.length === 0

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-3">
        <Link
          to="/units"
          className="self-start py-2 text-soft underline underline-offset-4 hover:text-bright"
        >
          {units.all}
        </Link>
        <h1 className="text-3xl font-semibold leading-tight">{texts.title}</h1>
        {isEmpty ? (
          <p className="max-w-prose text-soft">{texts.empty}</p>
        ) : (
          <p className="max-w-prose text-lg">{texts.intro}</p>
        )}
      </section>

      {yours.map((detachment, index) => {
        const headingId = `detachment-${index}`
        return (
          <section key={detachment.name} aria-labelledby={headingId} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <h2 id={headingId} className="text-2xl font-semibold leading-tight">
                {detachment.name}
              </h2>
              <span className="rounded-lg border border-line bg-raised px-2.5 py-1 text-sm font-semibold text-soft">
                {texts.inList}
              </span>
            </div>
            <DetachmentCard detachment={detachment} />
          </section>
        )
      })}

      {others.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">{texts.others}</h2>
          <p className="max-w-prose text-sm text-soft">{texts.othersNote}</p>
          <div className="flex flex-col gap-3">
            {others.map((detachment) => (
              <details key={detachment.name} className="rounded-lg border border-line bg-panel p-4">
                <summary className="cursor-pointer text-lg font-semibold leading-tight">
                  {detachment.name}
                </summary>
                <div className="mt-4">
                  <DetachmentCard detachment={detachment} />
                </div>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      {armyRules.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">{texts.armyRules}</h2>
          <div className="flex flex-col gap-3">
            {armyRules.map((rule) => (
              <details key={rule.name} className="rounded-lg border border-line bg-panel p-4">
                <summary className="cursor-pointer text-lg font-semibold leading-tight">{rule.name}</summary>
                <p className="mt-3 whitespace-pre-line text-sm" lang="en">
                  {rule.text}
                </p>
              </details>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
