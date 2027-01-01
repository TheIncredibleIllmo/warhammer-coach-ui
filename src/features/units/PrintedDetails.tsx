import type { PrintedStratagem } from '@/api/client'
import { useTexts } from '@/i18n'

type Props = { stratagem: PrintedStratagem }

export function PrintedDetails({ stratagem }: Props) {
  const { detachments: texts } = useTexts()

  return (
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
  )
}
