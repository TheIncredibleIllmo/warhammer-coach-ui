import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { ruleQuery } from '@/api/queries'
import { usePreferences } from '@/app/preferences'
import { useTexts } from '@/i18n'

/** Where a rule comes from: a section of the core rules, or the name of another source. */
export function RuleRef({ rule }: { rule: string }) {
  const { other } = useTexts().rule

  if (!/^\d/.test(rule)) return <p className="text-sm text-soft">{other(rule)}</p>

  return <RuleSection key={rule} section={rule} />
}

function RuleSection({ section }: { section: string }) {
  const { core, read } = useTexts().rule
  const [open, setOpen] = useState(false)

  return (
    <details className="text-sm text-soft" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>
        {core(section)} · {read}
      </summary>
      {open ? <RuleText section={section} /> : null}
    </details>
  )
}

function RuleText({ section }: { section: string }) {
  const texts = useTexts().rule
  const language = usePreferences((state) => state.language)
  const { data, isPending, isError } = useQuery(ruleQuery(section))

  if (isPending)
    return (
      <p className="mt-2" role="status">
        {texts.loading}
      </p>
    )
  if (isError) return <p className="mt-2">{texts.failed}</p>

  const occurrences = new Map<string, number>()

  return (
    <div className="mt-2 space-y-2">
      <p className="font-semibold">{data.title}</p>
      {language === 'es-419' ? <p>{texts.onlyEnglish}</p> : null}
      {data.paragraphs.map((paragraph) => {
        const occurrence = occurrences.get(paragraph) ?? 0
        occurrences.set(paragraph, occurrence + 1)
        return (
          <p
            key={JSON.stringify([paragraph, occurrence])}
            lang="en"
            className={/^\s*[▪▫•◦‣⁃]/u.test(paragraph) ? 'pl-4' : undefined}
          >
            {paragraph}
          </p>
        )
      })}
    </div>
  )
}
