import type { Explained } from '@/api/client'
import { RuleRef } from '@/components/RuleRef'
import { Words } from '@/components/Words'
import { useTexts } from '@/i18n'
import { AbilityExample } from './AbilityExample'

type Props = { ability: Explained }

export function AbilityCard({ ability }: Props) {
  const { units: texts } = useTexts()

  return (
    <article className="flex flex-col gap-3 rounded-lg border border-line bg-panel p-4">
      <h3 className="text-lg font-semibold leading-tight">{ability.name}</h3>

      {ability.means ? (
        <p>{ability.means}</p>
      ) : (
        <>
          <p className="text-sm text-soft">{texts.noPlain}</p>
          {ability.text ? (
            <p className="whitespace-pre-line text-sm" lang="en">
              {ability.text}
            </p>
          ) : null}
        </>
      )}

      <AbilityExample example={ability.example} />
      <Words words={ability.words ?? []} />

      {ability.means && ability.text ? (
        <details className="text-sm text-soft">
          <summary className="cursor-pointer underline underline-offset-4">{texts.printed}</summary>
          <p className="mt-2 whitespace-pre-line" lang="en">
            {ability.text}
          </p>
        </details>
      ) : null}

      {ability.rule ? <RuleRef rule={ability.rule} /> : null}
    </article>
  )
}
