import { useForm } from '@tanstack/react-form'
import { Button } from '@/components/Button'
import { Field, inputClass } from '@/components/Field'
import { useTexts } from '@/i18n'
import { listErrorText, listSchema } from './listSchema'

type Props = { onSave: (text: string) => Promise<boolean>; serverError?: string }

export function ListForm({ onSave, serverError }: Props) {
  const { list: texts } = useTexts()
  const form = useForm({
    defaultValues: { text: '' },
    validators: { onSubmit: listSchema },
    onSubmit: async ({ value }) => {
      const ok = await onSave(listSchema.parse(value).text)
      if (ok) form.reset()
    },
  })

  return (
    <form
      noValidate
      className="flex max-w-2xl flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        form.handleSubmit()
      }}
    >
      <form.Field name="text">
        {({ state, handleChange }) => {
          const error = listErrorText(state.meta.errors, texts) ?? serverError
          return (
            <Field id="list-text" label={texts.label} error={error}>
              <p id="list-text-help" className="text-sm text-soft">
                {texts.help}
              </p>
              <textarea
                id="list-text"
                rows={8}
                className={`${inputClass} py-3`}
                value={state.value}
                onChange={(event) => handleChange(event.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby="list-text-help list-text-error"
              />
            </Field>
          )
        }}
      </form.Field>

      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(saving) => (
          <Button type="submit" disabled={saving} className="self-start">
            {texts.submit}
          </Button>
        )}
      </form.Subscribe>
    </form>
  )
}
