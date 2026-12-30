/** The coach talking: advice, or a detail worth knowing. */
export function CoachTip({ tip }: { tip: string }) {
  return (
    <p className="border-l-2 border-accent pl-3 text-soft">
      <span className="font-semibold text-accent">Coach: </span>
      {tip}
    </p>
  )
}
