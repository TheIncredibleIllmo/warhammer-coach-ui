import { Link } from '@tanstack/react-router'
import { useId } from 'react'
import type { Enemy, EnemyAnswer } from '@/api/client'
import { Figure } from '@/components/Figure'
import { RoleIcon, roleShapes } from '@/components/RoleIcon'
import { useTexts } from '@/i18n'

function AnswerBlock({ answer, enemy, label }: { answer: EnemyAnswer; enemy: Enemy; label: string }) {
  const { enemies: texts, plan } = useTexts()

  return (
    <div className="flex flex-col gap-1.5 border-t border-line pt-3">
      <p className="text-xs font-semibold text-soft">{label}</p>
      <p className="max-w-prose text-bright">
        {texts.usually({ name: answer.name, melee: answer.melee, wounds: answer.wounds, of: enemy.wounds })}
      </p>
      {Object.hasOwn(plan.roles, answer.role) && Object.hasOwn(roleShapes, answer.role) ? (
        <span className="inline-flex items-center gap-1.5 text-sm text-soft">
          <RoleIcon role={answer.role} />
          {texts.job(plan.roles[answer.role])}
        </span>
      ) : null}
      {answer.notCounted.length > 0 ? (
        <p className="text-sm text-soft">{texts.notCounted(answer.notCounted.join(', '))}</p>
      ) : null}
      {answer.weapon !== null ? (
        <Link
          to="/lesson/$id"
          params={{ id: answer.melee ? 'fight' : 'shoot' }}
          search={{ unit: answer.unit, weapon: answer.weapon, target: enemy.id }}
          aria-label={texts.tryWith(answer.name, enemy.name)}
          className="inline-flex min-h-11 items-center self-start text-accent underline underline-offset-4 hover:text-bright"
        >
          {texts.tryIt}
        </Link>
      ) : null}
    </div>
  )
}

export function EnemyCard({ enemy }: { enemy: Enemy }) {
  const headingId = useId()
  const { enemies: texts } = useTexts()
  const litStat = enemy.lit ? enemy.stats.find((stat) => stat.label === enemy.lit) : undefined

  return (
    <article
      aria-labelledby={headingId}
      className="flex flex-col gap-4 rounded-lg border border-line bg-panel p-4"
    >
      <div className="flex items-center gap-4">
        <Figure kind={enemy.kind} className="h-10 w-14 shrink-0 fill-soft" />
        <div className="min-w-0">
          <h2 id={headingId} className="text-xl font-semibold leading-tight">
            {enemy.name}
          </h2>
          <p className="text-sm text-soft">{texts.facts(enemy.models, enemy.wounds)}</p>
        </div>
      </div>

      <div className="flex items-start justify-between gap-3 rounded-lg border border-line bg-raised p-3">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-semibold text-soft">{texts.watchOut}</span>
          <p className="max-w-prose text-bright">{enemy.watchOut}</p>
        </div>
        {litStat ? (
          <div className="flex shrink-0 flex-col items-center rounded-lg border border-line bg-panel px-3 py-1.5">
            <span className="text-xs font-semibold text-soft">{litStat.label}</span>
            <span className="font-gauge text-xl font-semibold leading-tight text-bright">
              {litStat.value}
            </span>
          </div>
        ) : null}
      </div>

      {enemy.answers.length > 0 ? (
        <div className="flex flex-col gap-3">
          {enemy.answers.map((answer, index) => (
            <AnswerBlock
              key={`${answer.unit}-${answer.weapon ?? 'none'}`}
              answer={answer}
              enemy={enemy}
              label={index === 0 ? texts.answer : texts.second}
            />
          ))}
        </div>
      ) : (
        <p className="max-w-prose text-soft">{texts.nobody}</p>
      )}

      <details className="rounded-lg border border-line bg-raised p-3">
        <summary className="cursor-pointer font-semibold text-bright">{texts.numbers}</summary>
        <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {enemy.stats.map((stat) => (
            <div key={stat.label} className="rounded-lg border border-line bg-panel p-3">
              <dt className="text-xs font-semibold text-soft">{stat.label}</dt>
              <dd className="font-gauge text-2xl font-semibold leading-tight">{stat.value}</dd>
              <dd className="mt-1 text-sm text-soft">{stat.means}</dd>
            </div>
          ))}
        </dl>
        {enemy.abilities.length > 0 ? (
          <div className="mt-3 flex flex-col gap-1">
            <p className="text-sm font-semibold text-soft">{texts.abilities}</p>
            <ul className="flex flex-col gap-1 text-sm text-bright">
              {enemy.abilities.map((ability) => (
                <li key={ability}>{ability}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </details>
    </article>
  )
}
