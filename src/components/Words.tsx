import { useTexts } from '@/i18n'
import { SmallWindow } from './SmallWindow'

export type WordChoice = { name: string; means: string }
export type Word = { name: string; means: string; choices?: WordChoice[] }

type Props = { words: Word[]; inWindow?: boolean }

function WordBody({ word }: { word: Word }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-bright">{word.means}</p>
      {word.choices && word.choices.length > 0 ? (
        <dl className="flex flex-col gap-2 border-t border-line pt-3">
          {word.choices.map((choice) => (
            <div key={choice.name} className="flex flex-col gap-0.5">
              <dt className="font-bold text-bright">{choice.name}</dt>
              <dd className="text-soft">{choice.means}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  )
}

/** Game words with plain explanations, opening in a small window on a page or unfolding inside one. */
export function Words({ words, inWindow }: Props) {
  const { units: texts } = useTexts()
  if (words.length === 0) return null

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-soft">{texts.words}</p>
      <div className="flex flex-wrap gap-2">
        {words.map((word) =>
          inWindow ? (
            <details key={word.name} className="w-full rounded-lg border border-line bg-raised px-3 py-2">
              <summary className="min-h-11 py-2.5 font-semibold text-bright">{word.name}</summary>
              <div className="pt-2">
                <WordBody word={word} />
              </div>
            </details>
          ) : (
            <SmallWindow key={word.name} title={word.name}>
              <WordBody word={word} />
            </SmallWindow>
          ),
        )}
      </div>
    </div>
  )
}
