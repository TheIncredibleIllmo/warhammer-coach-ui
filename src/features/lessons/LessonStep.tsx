import { useEffect, useRef } from 'react'
import type { Look, Row, Step } from '@/api/client'
import { AnswerList } from '@/components/AnswerList'
import { Button } from '@/components/Button'
import { CoachTip } from '@/components/CoachTip'
import { HelpBox } from '@/components/HelpBox'
import { RuleRef } from '@/components/RuleRef'
import { TableSketch } from '@/components/TableSketch'
import { useTexts } from '@/i18n'
import { DiceTray } from './DiceTray'

type Props = {
  step: Step
  pick?: string
  rolled: boolean
  onPick: (choice: string) => void
  onRoll: () => void
}

/** Always the same order: read, look at the numbers, decide, roll, see what it means. */
export function LessonStep({ step, pick, rolled, onPick, onRoll }: Props) {
  const { lesson: texts } = useTexts()
  const { title, text, rule, look = [], table = [], ask, roll, tip, picture } = step
  const heading = useRef<HTMLHeadingElement>(null)
  const answered = !ask || pick !== undefined
  const right = pick === ask?.answer

  // A new step starts at the top, for the eyes and for a screen reader.
  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h2 ref={heading} tabIndex={-1} className="text-2xl font-semibold leading-tight outline-none">
          {title}
        </h2>
        <p className="max-w-prose text-lg">{text}</p>
        {picture ? <TableSketch picture={picture} /> : null}
      </div>

      {look.length > 0 ? <LookList look={look} /> : null}
      {table.length > 0 ? <RowTable rows={table} marked={answered} /> : null}

      {ask ? (
        <div className="flex flex-col gap-3">
          <h3 className="text-lg font-semibold">{ask.text}</h3>
          {!answered && ask.help ? <HelpBox help={ask.help} /> : null}
          <AnswerList
            options={ask.options}
            result={pick === undefined ? undefined : { choice: pick, answer: ask.answer }}
            onPick={onPick}
          />
          <div aria-live="polite">
            {pick === undefined ? null : (
              <p className="text-lg">
                <strong className={right ? 'text-hit' : 'text-miss'}>
                  {right ? texts.right : texts.wrong}
                </strong>{' '}
                {ask.why}
              </p>
            )}
          </div>
        </div>
      ) : null}

      {roll && answered && !rolled ? (
        <Button focusInPlace={Boolean(ask)} onClick={onRoll} className="self-start">
          {roll.yours ? texts.roll(roll.dice.length) : texts.rollForOpponent(roll.dice.length)}
        </Button>
      ) : null}
      {roll && rolled ? <DiceTray roll={roll} /> : null}

      {tip && answered && (!roll || rolled) ? <CoachTip tip={tip} /> : null}
      <RuleRef rule={rule} />
    </div>
  )
}

function LookList({ look }: { look: Look[] }) {
  const { unit } = useTexts()

  return (
    <dl className="grid gap-2 sm:grid-cols-2">
      {look.map(({ of, label, value, means, enemy }, index) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: the entries for a step stay in the same order and can repeat
          key={index}
          className="grid grid-cols-[4rem_1fr] content-center items-center gap-x-3 rounded-lg bg-panel p-3"
        >
          <dt className="col-start-2">
            {label} <span className="text-soft">· {enemy ? unit.theirs(of) : of}</span>
          </dt>
          <dd className="col-start-1 row-span-2 row-start-1 text-center font-gauge text-3xl font-bold">
            {value}
          </dd>
          <dd className="col-start-2 text-soft">{means}</dd>
        </div>
      ))}
    </dl>
  )
}

/** The line that counts is marked only after the answer, or it would give the answer away. */
function RowTable({ rows, marked }: { rows: Row[]; marked: boolean }) {
  const { lesson: texts } = useTexts()

  return (
    <table className="w-full max-w-2xl text-left">
      <tbody>
        {rows.map(({ when, result, applies }) => {
          const mark = marked && applies
          return (
            <tr key={when} className={`border-b border-line align-top ${mark ? 'bg-raised' : ''}`}>
              <th scope="row" className="w-2/5 px-2 py-2 font-semibold">
                {mark ? <span className="text-accent">▸ </span> : null}
                {when}
              </th>
              <td className="px-2 py-2">
                {result}
                {mark ? <span className="text-sm text-accent"> · {texts.thisOne}</span> : null}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
