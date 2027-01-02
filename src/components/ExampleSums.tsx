type ExampleSum = { when: string; parts: string; result: string }

type Props = { sums: ExampleSum[] }

/** Worked sums for an example: when it counts, then "8 attacks + 2 from RAPID FIRE = 10 dice". */
export function ExampleSums({ sums }: Props) {
  if (sums.length === 0) return null

  return (
    <ul className="flex flex-col gap-2">
      {sums.map((sum) => (
        <li key={sum.when} className="flex flex-col gap-0.5">
          <p className="text-sm text-soft">{sum.when}</p>
          <p>
            {sum.parts} = <strong>{sum.result}</strong>
          </p>
        </li>
      ))}
    </ul>
  )
}
