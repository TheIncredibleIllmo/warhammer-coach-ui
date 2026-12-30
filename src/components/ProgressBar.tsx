type Props = { value: number; goal: number; label: string }

/** A thin line that fills up. The numbers stand next to it in words. */
export function ProgressBar({ value, goal, label }: Props) {
  const reach = goal > 0 ? Math.min(value / goal, 1) * 100 : 0

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={goal}
      aria-valuenow={value}
      className="h-1 overflow-hidden rounded-full bg-line"
    >
      <div
        className="h-full rounded-full bg-accent transition-[width] duration-300 motion-reduce:transition-none"
        style={{ width: `${reach}%` }}
      />
    </div>
  )
}
