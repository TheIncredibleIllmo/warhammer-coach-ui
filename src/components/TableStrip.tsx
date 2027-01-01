import type { Strip } from '@/api/client'
import { useTexts } from '@/i18n'

type Spot = Strip['spots'][number]
type Mark = Spot['mark']
type Point = { x: number; y: number }

const width = 340
const margin = 12
/** Half the size of a mark. */
const half = 6
const base = 92
const rows: Record<Mark, number> = {
  Holder: 20,
  Fighter: 58,
  Enemy: 58,
  NearObjective: base,
  MiddleObjective: base,
}

const moveTo = ({ x, y }: Point) => ({ transform: `translate(${x}px, ${y}px)` })

/** The table as one line, to scale: who stands where, from your side to theirs. */
export function TableStrip({ strip }: { strip: Strip }) {
  const { strip: texts } = useTexts()
  const { length, spots, measure } = strip

  const find = (mark?: Mark) => spots.find((spot) => spot.mark === mark)
  const place = (inches: number) => margin + (inches / length) * (width - 2 * margin)
  const enemyAt = find('Enemy')?.at ?? length

  /** A place is the edge of a unit that faces the other side, so units in contact touch. On an objective a unit stands in the middle of it. */
  const center = (mark: Mark, at: number): Point => {
    const y = rows[mark]
    const onObjective = spots.some((spot) => rows[spot.mark] === base && spot.at === at)
    if (y === base || onObjective) return { x: place(at), y }
    return { x: place(at) + (mark === 'Enemy' || at > enemyAt ? half : -half), y }
  }

  const places = [...spots]
    .sort((a, b) => a.at - b.at)
    .map(({ name, at, gone }) => (gone ? texts.gone(name) : texts.at(name, at)))
    .join(' ')
  // The drawing is one picture to a screen reader: the number on the ruler has to be in its name.
  const measured = measure ? ` ${texts.measured(measure.inches)}` : ''

  const ticks: number[] = []
  for (let inches = 6; inches < length; inches += 6) ticks.push(inches)

  const start = find(measure?.from)
  const end = find(measure?.to)
  const moved = spots.find((spot) => typeof spot.from === 'number')

  return (
    <div className="w-full rounded-lg border border-line bg-panel px-4 py-3 font-body">
      <div className="flex justify-between gap-4 text-sm text-soft">
        <span>{texts.yours}</span>
        <span>{texts.theirs}</span>
      </div>

      <svg
        viewBox={`0 0 ${width} 104`}
        role="img"
        aria-label={`${texts.label(places)}${measured}`}
        className="w-full"
      >
        <path d={`M${margin} ${base}H${width - margin}`} className="stroke-soft" />
        {ticks.map((inches) => (
          <path key={inches} d={`M${place(inches)} ${base - 4}v8`} className="stroke-soft/60" />
        ))}

        {measure && start && end ? (
          <Ruler
            from={{ x: place(start.at), y: rows[start.mark] }}
            to={{ x: place(end.at), y: rows[end.mark] }}
            inches={measure.inches}
          />
        ) : null}

        {spots.map(({ mark, at, from }) =>
          typeof from === 'number' ? (
            <Path key={mark} mark={mark} from={center(mark, from)} to={center(mark, at)} />
          ) : null,
        )}

        {spots.map(({ mark, at, gone }) => (
          <g
            key={mark}
            data-mark={mark}
            data-gone={gone ? '' : undefined}
            style={moveTo(center(mark, at))}
            className="transition-transform duration-400 motion-reduce:transition-none"
          >
            <SpotShape mark={mark} gone={gone} />
          </g>
        ))}
      </svg>

      <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {spots.map(({ mark, name, gone }) => (
          <li key={mark} className="flex items-center gap-1.5">
            <svg viewBox="-8 -8 16 16" width="14" height="14" aria-hidden="true" className="shrink-0">
              <SpotShape mark={mark} gone={gone} />
            </svg>
            <span>
              {name}
              {gone ? <span className="text-soft"> {texts.removed}</span> : null}
            </span>
          </li>
        ))}
        {moved ? (
          <li data-legend="from" className="flex items-center gap-1.5">
            <svg viewBox="-8 -8 16 16" width="14" height="14" aria-hidden="true" className="shrink-0">
              <g className="opacity-40">
                <Shape mark={moved.mark} />
              </g>
            </svg>
            {texts.stoodHere}
          </li>
        ) : null}
      </ul>
    </div>
  )
}

function SpotShape({ mark, gone }: { mark: Mark; gone?: boolean }) {
  return (
    <>
      <g className={gone ? 'opacity-40' : undefined}>
        <Shape mark={mark} />
      </g>
      {gone ? <path d="M-6-6 6 6M6-6-6 6" strokeWidth="2" className="stroke-miss" /> : null}
    </>
  )
}

/** Drawn around 0,0. */
function Shape({ mark }: { mark: Mark }) {
  switch (mark) {
    case 'Holder':
      return <circle r={half} className="fill-bright" />
    case 'Fighter':
      return <rect x={-half} y={-half} width={2 * half} height={2 * half} className="fill-bright" />
    case 'Enemy':
      return <circle r={half} strokeDasharray="3 2" className="fill-panel stroke-soft" />
    case 'MiddleObjective':
      return (
        <path
          data-shape="middle"
          d="M0-6 6 0 0 6-6 0zM0-3 3 0 0 3-3 0z"
          className="fill-none stroke-accent"
        />
      )
    default:
      return <path d="M0-6 6 0 0 6-6 0z" className="fill-none stroke-accent" />
  }
}

/** Where a unit stood, and an arrow above the marks to where it stands now. */
function Path({ mark, from, to }: { mark: Mark; from: Point; to: Point }) {
  const back = to.x < from.x

  return (
    <>
      <g data-from="" style={moveTo(from)} className="opacity-40">
        <Shape mark={mark} />
      </g>
      <path
        data-arrow={back ? 'left' : 'right'}
        d={`M${from.x} ${from.y - 11}H${to.x}${back ? 'm4-3-4 3 4 3' : 'm-4-3 4 3-4 3'}`}
        className="fill-none stroke-soft"
      />
    </>
  )
}

function Ruler({ from, to, inches }: { from: Point; to: Point; inches: number }) {
  const label = `${inches}"`
  const labelWidth = label.length * 8 + 4
  // On a short line the number would cover the line and both marks.
  const short = from.y === to.y && Math.abs(to.x - from.x) < 48
  const x = (from.x + to.x) / 2
  const y = (from.y + to.y) / 2 - (short ? 16 : 0)

  return (
    <>
      <path d={`M${from.x} ${from.y}L${to.x} ${to.y}`} className="stroke-accent" />
      <rect x={x - labelWidth / 2} y={y - 8} width={labelWidth} height="16" className="fill-panel" />
      <text x={x} y={y + 5.5} textAnchor="middle" fontSize="16" className="fill-bright font-gauge font-bold">
        {label}
      </text>
    </>
  )
}
