import { useQuery } from '@tanstack/react-query'
import { type ReactNode, useState } from 'react'
import type { Army, Attack, Choice } from '@/api/client'
import { armyQuery, opponentsQuery } from '@/api/queries'
import { Button } from '@/components/Button'
import { inputClass } from '@/components/Field'
import { Notice } from '@/components/Notice'
import { useTexts } from '@/i18n'

type Props = { choice: Choice; onStart: (attack: Attack) => void }

/** Play the lesson with other units of the army. */
export function AttackPicker({ choice, onStart }: Props) {
  const army = useQuery(armyQuery)
  const { picker } = useTexts()

  return (
    <details className="rounded-lg border border-line p-3">
      <summary className="font-semibold">{picker.title}</summary>
      {army.isPending ? <p role="status">{picker.loading}</p> : null}
      {army.isError ? <Notice message={picker.failed} onRetry={() => army.refetch()} /> : null}
      {army.data ? <Picker army={army.data} choice={choice} onStart={onStart} /> : null}
    </details>
  )
}

function Picker({ army, choice, onStart }: Props & { army: Army }) {
  const { data: opponents = [] } = useQuery(opponentsQuery)
  const { picker } = useTexts()
  const [draft, setDraft] = useState(choice)
  const weaponsOf = (id: string) =>
    army.units.find((unit) => unit.id === id)?.weapons.filter((weapon) => weapon.melee === choice.melee) ?? []
  const ready = (id: string) => weaponsOf(id).filter((weapon) => !weapon.later)
  const later = weaponsOf(draft.unit).filter((weapon) => weapon.later)
  const same = (['unit', 'weapon', 'target'] as const).every((key) => draft[key] === choice[key])
  const hasTarget =
    army.units.some((unit) => unit.id === draft.target) ||
    opponents.some((opponent) => opponent.units.some((unit) => unit.id === draft.target))

  return (
    <div className="mt-3 flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1.25fr)]">
        <Select
          label={picker.unit}
          value={draft.unit}
          onChange={(unit) => setDraft({ ...draft, unit, weapon: ready(unit)[0]?.name ?? '' })}
        >
          {army.units
            .filter((unit) => ready(unit.id).length > 0)
            .map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
        </Select>
        <Select
          label={picker.weapon}
          value={draft.weapon}
          onChange={(weapon) => setDraft({ ...draft, weapon })}
        >
          {ready(draft.unit).map((weapon) => (
            <option key={weapon.name}>{weapon.name}</option>
          ))}
        </Select>
        <Select
          label={picker.enemy}
          value={draft.target}
          onChange={(target) => setDraft({ ...draft, target })}
        >
          {hasTarget ? null : <option value={draft.target} hidden />}
          <optgroup label={picker.yours}>
            {army.units.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
          </optgroup>
          {opponents.map((opponent) => (
            <optgroup key={opponent.id} label={opponent.name}>
              {opponent.units.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {unit.name}
                </option>
              ))}
            </optgroup>
          ))}
        </Select>
      </div>
      {later.length > 0 ? (
        <ul className="text-sm text-soft">
          {later.map((weapon) => (
            <li key={weapon.name}>{picker.later(weapon.name, weapon.later ?? '')}</li>
          ))}
        </ul>
      ) : null}
      <Button
        look="quiet"
        className="self-start"
        disabled={same}
        onClick={() => onStart({ unit: draft.unit, weapon: draft.weapon, target: draft.target })}
      >
        {picker.start}
      </Button>
    </div>
  )
}

type SelectProps = { label: string; value: string; onChange: (value: string) => void; children: ReactNode }

function Select({ label, value, onChange, children }: SelectProps) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-soft">
      {label}
      <select className={inputClass} value={value} onChange={(event) => onChange(event.target.value)}>
        {children}
      </select>
    </label>
  )
}
