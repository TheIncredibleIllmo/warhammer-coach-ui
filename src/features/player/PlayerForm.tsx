import { useForm } from '@tanstack/react-form'
import type { Player } from '@/api/client'
import { Button } from '@/components/Button'
import { Field, inputClass } from '@/components/Field'
import { useTexts } from '@/i18n'
import { errorText, factions, playerSchema } from './playerSchema'

type Props = { player: Player; onSave: (player: Player) => Promise<unknown> }

export function PlayerForm({ player, onSave }: Props) {
  const { settings } = useTexts()
  const form = useForm({
    defaultValues: player,
    validators: { onSubmit: playerSchema },
    onSubmit: ({ value }) => onSave(playerSchema.parse(value)),
  })

  return (
    <form
      noValidate
      className="flex max-w-md flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        form.handleSubmit()
      }}
    >
      <form.Field name="callsign">
        {({ state, handleChange }) => (
          <Field id="callsign" label={settings.callsign} error={errorText(state.meta.errors, settings)}>
            <input
              id="callsign"
              className={inputClass}
              value={state.value}
              onChange={(event) => handleChange(event.target.value)}
              aria-invalid={state.meta.errors.length > 0}
              aria-describedby="callsign-error"
            />
          </Field>
        )}
      </form.Field>

      <form.Field name="faction">
        {({ state, handleChange }) => (
          <Field id="faction" label={settings.faction} error={errorText(state.meta.errors, settings)}>
            <select
              id="faction"
              className={inputClass}
              value={state.value}
              onChange={(event) => handleChange(event.target.value)}
              aria-describedby="faction-error"
            >
              {factions.map((faction) => (
                <option key={faction.id} value={faction.id}>
                  {faction.name}
                </option>
              ))}
            </select>
          </Field>
        )}
      </form.Field>

      <form.Field name="cardsPerSession">
        {({ state, handleChange }) => (
          <Field id="cards" label={settings.cards} error={errorText(state.meta.errors, settings)}>
            <input
              id="cards"
              type="number"
              inputMode="numeric"
              className={inputClass}
              value={Number.isNaN(state.value) ? '' : state.value}
              onChange={(event) => handleChange(event.target.valueAsNumber)}
              aria-invalid={state.meta.errors.length > 0}
              aria-describedby="cards-error"
            />
          </Field>
        )}
      </form.Field>

      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(saving) => (
          <Button type="submit" disabled={saving} className="self-start">
            {settings.save}
          </Button>
        )}
      </form.Subscribe>
    </form>
  )
}
