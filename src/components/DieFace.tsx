/** Pip positions on a 3 by 3 grid, by face value. */
const pips: Record<number, [number, number][]> = {
  1: [[1, 1]],
  2: [
    [0, 0],
    [2, 2],
  ],
  3: [
    [0, 0],
    [1, 1],
    [2, 2],
  ],
  4: [
    [0, 0],
    [0, 2],
    [2, 0],
    [2, 2],
  ],
  5: [
    [0, 0],
    [0, 2],
    [1, 1],
    [2, 0],
    [2, 2],
  ],
  6: [
    [0, 0],
    [0, 1],
    [0, 2],
    [2, 0],
    [2, 1],
    [2, 2],
  ],
}

type Props = { value: number; className?: string }

export function DieFace({ value, className = 'size-10' }: Props) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <rect
        x="1.5"
        y="1.5"
        width="45"
        height="45"
        rx="10"
        strokeWidth="2"
        className="fill-raised stroke-line"
      />
      {pips[value]?.map(([x, y]) => (
        <circle key={`${x}${y}`} cx={12 + x * 12} cy={12 + y * 12} r="4.2" className="fill-bright" />
      ))}
    </svg>
  )
}
