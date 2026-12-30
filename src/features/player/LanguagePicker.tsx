import { type Language, usePreferences } from '@/app/preferences'
import { useTexts } from '@/i18n'

/** Each language in its own words, so anyone can find the way back. */
const languages: { id: Language; name: string }[] = [
  { id: 'en-US', name: 'English (USA)' },
  { id: 'es-419', name: 'Español (Latinoamérica)' },
]

/** Works at once and stays on this device, so it needs no save button. */
export function LanguagePicker() {
  const { language, setLanguage } = usePreferences()
  const { settings } = useTexts()

  return (
    <fieldset className="flex max-w-md flex-col gap-2">
      <legend className="mb-1 font-semibold">{settings.language}</legend>
      {languages.map(({ id, name }) => (
        <label
          key={id}
          lang={id}
          className="flex min-h-12 items-center gap-3 rounded-lg border border-line px-3 text-lg has-checked:border-accent has-checked:bg-panel"
        >
          <input
            type="radio"
            name="language"
            checked={language === id}
            onChange={() => setLanguage(id)}
            className="size-5 accent-accent"
          />
          {name}
        </label>
      ))}
    </fieldset>
  )
}
