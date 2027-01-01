import { useId } from 'react'
import type { Swaps } from '@/api/client'
import { usePreferences } from '@/app/preferences'
import { useTexts } from '@/i18n'

type Props = { ideas: Swaps }

export function SwapIdeas({ ideas }: Props) {
  const {
    list: { ideas: texts },
  } = useTexts()
  const language = usePreferences((state) => state.language)
  const id = useId()

  if (ideas.swaps.length === 0) return null

  const format = new Intl.NumberFormat(language, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  const results = {
    better: { mark: '▲', color: 'text-hit' },
    worse: { mark: '▼', color: 'text-miss' },
    same: { mark: '=', color: 'text-soft' },
  }

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-xl font-semibold">{texts.title}</h2>
      <p className="max-w-prose">{texts.intro}</p>
      {ideas.spare != null && ideas.spare > 0 ? (
        <p className="text-soft">{texts.spare(ideas.spare)}</p>
      ) : null}

      {ideas.swaps.map((swap, index) => {
        const titleId = `${id}-${index}`
        const points = swap.points
        const price =
          points == null
            ? texts.unknown
            : points > 0
              ? texts.costs(points)
              : points < 0
                ? texts.frees(-points)
                : texts.free

        return (
          <article
            key={titleId}
            aria-labelledby={titleId}
            className="flex flex-col gap-2 rounded-lg border border-line bg-panel p-4"
          >
            <h3 id={titleId} className="text-lg font-semibold leading-tight">
              {swap.unit}
            </h3>
            <p>{swap.from ? texts.swap(swap.count, swap.from, swap.to) : texts.add(swap.count, swap.to)}</p>
            <p className="text-sm text-soft">{price}</p>
            <p className="max-w-prose">{swap.why}</p>
            {swap.careful.map((warning) => (
              <p key={warning} className="max-w-prose font-semibold">
                {texts.careful} {warning}
              </p>
            ))}

            <table className="w-full text-left text-sm">
              <caption className="pb-2 text-left text-soft">{texts.table}</caption>
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="py-1 pr-2 font-semibold">
                    {texts.against}
                  </th>
                  <th scope="col" className="py-1 pr-2 font-semibold">
                    {texts.now}
                  </th>
                  <th scope="col" className="py-1 font-semibold">
                    {texts.after}
                  </th>
                </tr>
              </thead>
              <tbody>
                {swap.changes.map(({ target, of, before, after }) => {
                  const result = after > before ? 'better' : after < before ? 'worse' : 'same'
                  const { mark, color } = results[result]

                  return (
                    <tr key={target} className="border-b border-line align-top">
                      <th scope="row" className="wrap-anywhere py-2 pr-2 font-normal">
                        {target}
                        <span className="block text-xs text-soft">{texts.wounds(of)}</span>
                      </th>
                      <td className="py-2 pr-2 font-gauge">{format.format(before)}</td>
                      <td className="py-2">
                        <span className="font-gauge">{format.format(after)}</span>{' '}
                        <span className={`inline-flex items-baseline gap-1 ${color}`}>
                          <span aria-hidden="true">{mark}</span>
                          {texts[result]}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            {swap.notCounted.length > 0 ? (
              <p className="text-sm text-soft">{texts.notCounted(swap.notCounted.join(', '))}</p>
            ) : null}
          </article>
        )
      })}
    </section>
  )
}
