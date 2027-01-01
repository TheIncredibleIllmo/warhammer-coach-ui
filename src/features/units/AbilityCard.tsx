import type { Explained } from '@/api/client'
import { DistanceLine } from '@/components/DistanceLine'
import { ExampleBars } from '@/components/ExampleBars'
import { ExampleDice } from '@/components/ExampleDice'
import { RuleRef } from '@/components/RuleRef'
import { useTexts } from '@/i18n'

type Props = { ability: Explained }

export function AbilityCard({ ability }: Props) {
  const { units: texts } = useTexts()

  return (
    <article className="flex flex-col gap-3 rounded-lg border border-line bg-panel p-4">
      <header className="flex flex-col gap-1">
        <h3 className="text-lg font-semibold leading-tight">{ability.name}</h3>
        {ability.weapons.length > 0 ? (
          <p className="text-sm text-soft">{texts.onWeapons(ability.weapons.join(', '))}</p>
        ) : null}
      </header>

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

      {ability.example ? (
        <div className="flex flex-col gap-3 rounded-lg border border-line bg-raised p-3">
          <p className="text-xs font-semibold text-soft">{texts.example}</p>
          <p className="text-sm">{ability.example.text}</p>
          {ability.example.dice ? <ExampleDice dice={ability.example.dice} /> : null}
          {ability.example.bars ? <ExampleBars bars={ability.example.bars} /> : null}
          {ability.example.distance ? <DistanceLine {...ability.example.distance} /> : null}
        </div>
      ) : null}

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
