import type { PrintedStratagem as PrintedStratagemData } from '@/api/client'
import { useTexts } from '@/i18n'

type Props = { stratagem: PrintedStratagemData }

export function PrintedStratagem({ stratagem }: Props) {
  const { detachments: texts } = useTexts()

  return (
    <li className="flex flex-col gap-2 rounded-lg border border-line bg-panel p-4">
      <div className="grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1">
        <span className="text-lg font-semibold leading-tight">{stratagem.name}</span>
        <span className="font-semibold text-accent">
          {stratagem.cost !== null ? `${stratagem.cost} CP` : '? CP'}
        </span>
      </div>
      {!stratagem.certain ? <p className="text-sm text-soft">{texts.checkCost}</p> : null}
      <dl className="flex flex-col gap-1 text-sm">
        <div>
          <dt className="inline font-semibold">{texts.when} </dt>
          <dd className="inline" lang="en">
            {stratagem.when}
          </dd>
        </div>
        <div>
          <dt className="inline font-semibold">{texts.target} </dt>
          <dd className="inline" lang="en">
            {stratagem.target}
          </dd>
        </div>
        <div>
          <dt className="inline font-semibold">{texts.effect} </dt>
          <dd className="inline whitespace-pre-line" lang="en">
            {stratagem.effect}
          </dd>
        </div>
      </dl>
    </li>
  )
}
