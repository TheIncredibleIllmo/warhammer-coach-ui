import type { Detachment } from '@/api/client'
import { StratagemItem } from '@/features/stratagems/StratagemItem'
import { useTexts } from '@/i18n'
import { AbilityCard } from './AbilityCard'
import { PrintedDetails } from './PrintedDetails'
import { CheckCost, PrintedCost, PrintedStratagem } from './PrintedStratagem'

type Props = { detachment: Detachment }

export function DetachmentCard({ detachment }: Props) {
  const { detachments: texts } = useTexts()

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-soft">{texts.rule}</h3>
        <AbilityCard ability={detachment.rule} />
      </div>

      {detachment.enhancements.length > 0 ? (
        <details>
          <summary className="cursor-pointer">
            <h3 className="inline text-sm font-semibold text-soft">{texts.enhancements}</h3>
          </summary>
          <ul className="mt-3 flex flex-col gap-3">
            {detachment.enhancements.map((enhancement) => (
              <li key={enhancement.explained.name} className="flex flex-col gap-1.5">
                <p className="text-sm font-semibold text-soft">
                  {enhancement.points !== null ? texts.points(enhancement.points) : texts.noPoints}
                </p>
                <AbilityCard ability={enhancement.explained} />
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      {detachment.stratagems.length > 0 ? (
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold text-soft">{texts.stratagems}</h3>
          <ul className="flex flex-col gap-3">
            {detachment.stratagems.map((stratagem) =>
              stratagem.advice ? (
                <li key={stratagem.name} className="flex flex-col gap-1.5">
                  <ul>
                    <StratagemItem advice={stratagem.advice} />
                  </ul>
                  <CheckCost stratagem={stratagem} />
                  <details className="text-sm">
                    <summary className="cursor-pointer text-soft underline underline-offset-4">
                      {texts.printed}
                    </summary>
                    <div className="mt-2 flex flex-col gap-1">
                      <PrintedCost stratagem={stratagem} />
                      <PrintedDetails stratagem={stratagem} />
                    </div>
                  </details>
                </li>
              ) : (
                <PrintedStratagem key={stratagem.name} stratagem={stratagem} />
              ),
            )}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
