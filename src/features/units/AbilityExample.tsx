import type { Example } from '@/api/client'
import { DistanceLine } from '@/components/DistanceLine'
import { ExampleDice } from '@/components/ExampleDice'
import { ExampleSums } from '@/components/ExampleSums'
import { useTexts } from '@/i18n'

type Props = { example?: Example | null }

export function AbilityExample({ example }: Props) {
  const { units: texts } = useTexts()
  if (!example) return null

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-line bg-raised p-3">
      <p className="text-xs font-semibold text-soft">{texts.example}</p>
      <p className="text-sm">{example.text}</p>
      {example.dice ? <ExampleDice dice={example.dice} /> : null}
      {example.sums ? <ExampleSums sums={example.sums} /> : null}
      {example.distance ? <DistanceLine {...example.distance} /> : null}
    </div>
  )
}
