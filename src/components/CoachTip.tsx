import { useTexts } from '@/i18n'

/** The coach talking: advice, or a detail worth knowing. */
export function CoachTip({ tip }: { tip: string }) {
  const { coach } = useTexts()

  return (
    <p className="border-l-2 border-accent pl-3 text-soft">
      <span className="font-semibold text-accent">{coach} </span>
      {tip}
    </p>
  )
}
