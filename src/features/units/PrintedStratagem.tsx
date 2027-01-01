import type { PrintedStratagem as PrintedStratagemData } from '@/api/client'
import { useTexts } from '@/i18n'
import { PrintedDetails } from './PrintedDetails'

type Props = { stratagem: PrintedStratagemData }

export function PrintedCost({ stratagem }: Props) {
  return (
    <span className="font-semibold text-accent">
      {stratagem.cost !== null ? `${stratagem.cost} CP` : '? CP'}
    </span>
  )
}

export function CheckCost({ stratagem }: Props) {
  const { detachments: texts } = useTexts()

  return !stratagem.certain || stratagem.cost === null ? (
    <p className="text-sm text-soft">{texts.checkCost}</p>
  ) : null
}

export function PrintedStratagem({ stratagem }: Props) {
  return (
    <li className="flex flex-col gap-2 rounded-lg border border-line bg-panel p-4">
      <div className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1">
        <span className="text-lg font-semibold leading-tight">{stratagem.name}</span>
        <PrintedCost stratagem={stratagem} />
      </div>
      <CheckCost stratagem={stratagem} />
      <PrintedDetails stratagem={stratagem} />
    </li>
  )
}
