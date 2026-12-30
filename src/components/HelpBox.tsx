import { useTexts } from '@/i18n'

type Props = { help: string }

export function HelpBox({ help }: Props) {
  const { lesson } = useTexts()

  return (
    <details className="rounded-lg border border-line p-3">
      <summary className="font-semibold">{lesson.help}</summary>
      <p className="mt-2">{help}</p>
    </details>
  )
}
