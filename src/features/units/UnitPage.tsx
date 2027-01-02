import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { isMissing, type WeaponProfile } from '@/api/client'
import { unitQuery } from '@/api/queries'
import { usePreferences } from '@/app/preferences'
import { Figure } from '@/components/Figure'
import { Missing } from '@/components/Missing'
import { Notice } from '@/components/Notice'
import { useTexts } from '@/i18n'
import { AbilityCard } from './AbilityCard'
import { TargetGuide } from './TargetGuide'
import { WeaponCard } from './WeaponCard'

export function UnitPage({ id }: { id: string }) {
  const unit = useQuery(unitQuery(id))
  const { units: texts } = useTexts()
  const language = usePreferences((state) => state.language)

  if (unit.isPending) return <p role="status">{texts.unitLoading}</p>
  if (unit.isError) {
    if (!isMissing(unit.error)) return <Notice message={texts.unitFailed} onRetry={() => unit.refetch()} />
    return <Missing message={texts.unitMissing} to="/units" back={texts.all} />
  }

  const data = unit.data
  const targets = data.weapons.find((profile) => profile.against.length > 0)?.against
  const groups = new Map<string, [WeaponProfile, ...WeaponProfile[]]>()
  for (const profile of data.weapons) {
    const key = JSON.stringify([profile.weapon, profile.melee])
    const modes = groups.get(key)
    if (modes) modes.push(profile)
    else groups.set(key, [profile])
  }
  const weapons = [...groups]
  const shooting = weapons.filter(([, [first]]) => !first.melee && first.count > 0)
  const fighting = weapons.filter(([, [first]]) => first.melee && first.count > 0)
  const other = weapons.filter(([, [first]]) => first.count <= 0)

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4">
        <Link
          to="/units"
          className="self-start py-2 text-soft underline underline-offset-4 hover:text-bright"
        >
          {texts.all}
        </Link>
        <div className="flex items-center gap-4">
          <Figure kind={data.kind} className="h-12 w-16 shrink-0 fill-soft" />
          <div>
            <h1 className="text-3xl font-semibold leading-tight">{data.name}</h1>
            <p className="text-soft">{texts.models(data.models)}</p>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">{texts.stats}</h2>
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {data.stats.map((stat) => (
            <div key={stat.label} className="rounded-lg border border-line bg-panel p-3">
              <dt className="text-xs font-semibold text-soft">{stat.label}</dt>
              <dd className="font-gauge text-2xl font-semibold leading-tight">{stat.value}</dd>
              <dd className="mt-1 text-sm text-soft">{stat.means}</dd>
            </div>
          ))}
        </dl>
      </section>

      {targets ? <TargetGuide targets={targets} /> : null}

      {shooting.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">{texts.shooting}</h2>
          <div className="flex flex-col gap-3">
            {shooting.map(([key, modes]) => (
              <WeaponCard key={key} modes={modes} />
            ))}
          </div>
        </section>
      ) : null}

      {fighting.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">{texts.fighting}</h2>
          <div className="flex flex-col gap-3">
            {fighting.map(([key, modes]) => (
              <WeaponCard key={key} modes={modes} />
            ))}
          </div>
        </section>
      ) : null}

      {other.length > 0 ? (
        <details className="flex flex-col gap-3 rounded-lg border border-line bg-panel p-4">
          <summary className="cursor-pointer text-xl font-semibold">{texts.other}</summary>
          <p className="mt-2 text-sm text-soft">{texts.otherNote}</p>
          <div className="mt-3 flex flex-col gap-3">
            {other.map(([key, modes]) => (
              <WeaponCard key={key} modes={modes} />
            ))}
          </div>
        </details>
      ) : null}

      {data.explained.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">{texts.abilities}</h2>
          <ul className="flex flex-col gap-3">
            {data.explained.map((ability) => (
              <li key={ability.name}>
                <AbilityCard ability={ability} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {data.swaps.length > 0 ? (
        <section className="flex flex-col gap-3">
          <div>
            <h2 className="text-xl font-semibold">{texts.swaps}</h2>
            {language === 'es-419' ? <p className="text-sm text-soft">{texts.swapsEnglish}</p> : null}
          </div>
          <ul className="flex flex-col gap-2">
            {data.swaps.map((swap) => (
              <li
                key={swap}
                className="whitespace-pre-line rounded-lg border border-line bg-panel p-4 text-sm"
                lang="en"
              >
                {swap}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}
