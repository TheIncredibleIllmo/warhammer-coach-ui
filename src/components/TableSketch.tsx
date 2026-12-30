import type { Picture } from '@/api/client'
import { useTexts } from '@/i18n'

type Props = { picture: Picture }

export function TableSketch({ picture }: Props) {
  const texts = useTexts().picture

  return (
    <svg viewBox="0 0 320 180" role="img" aria-label={texts[picture].label} className="w-full max-w-md">
      <rect x="1" y="1" width="318" height="178" rx="8" className="fill-panel stroke-line" />
      <g className="fill-soft font-body" fontSize="13">
        {picture === 'Deployment' ? (
          <>
            <path d="M1 1h318v38H1zM1 141h318v38H1z" className="fill-raised stroke-line" />
            <text x="12" y="25">
              {texts.Deployment.theirs}
            </text>
            <text x="12" y="165">
              {texts.Deployment.yours}
            </text>
            <g className="fill-none stroke-soft">
              <path d="m160 82 8 8-8 8-8-8zM70 82l8 8-8 8-8-8zM250 82l8 8-8 8-8-8zM200 45l8 8-8 8-8-8zM200 119l8 8-8 8-8-8z" />
            </g>
            <text x="160" y="115" textAnchor="middle">
              {texts.Deployment.objective}
            </text>
          </>
        ) : null}
        {picture === 'Coherency' ? (
          <>
            <text x="108" y="45" textAnchor="middle">
              {texts.Coherency.good}
            </text>
            <path d="M60 85h96" className="fill-none stroke-soft" />
            <path d="M164 85h86" strokeDasharray="4 4" className="fill-none stroke-soft" />
            <Model x={60} y={85} />
            <Model x={92} y={85} />
            <Model x={124} y={85} />
            <Model x={156} y={85} />
            <Model x={258} y={85} />
            <text x="258" y="119" textAnchor="middle">
              ✕
            </text>
            <text x="258" y="145" textAnchor="middle">
              {texts.Coherency.bad}
            </text>
          </>
        ) : null}
        {picture === 'Engagement' ? (
          <>
            <circle cx="130" cy="82" r="40" strokeDasharray="5 4" className="fill-none stroke-accent" />
            <Model x={130} y={82} />
            <Model x={171} y={82} enemy />
            <text x="160" y="154" textAnchor="middle">
              {texts.Engagement.ring}
            </text>
          </>
        ) : null}
        {picture === 'Objective' ? (
          <>
            <rect x="55" y="25" width="116" height="116" className="fill-raised stroke-line" />
            <path d="m113 75 8 8-8 8-8-8z" className="fill-none stroke-soft" />
            <Model x={80} y={55} />
            <Model x={145} y={110} />
            <text x="93" y="59">
              ✓
            </text>
            <text x="155" y="114">
              ✓
            </text>
            <Model x={245} y={80} />
            <text x="245" y="111" textAnchor="middle">
              ✕
            </text>
            <text x="245" y="132" textAnchor="middle">
              {texts.Objective.not}
            </text>
            <text x="113" y="164" textAnchor="middle">
              {texts.Objective.counts}
            </text>
          </>
        ) : null}
        {picture === 'Cover' ? (
          <>
            <path d="M40 90 275 48M40 90l235 40" className="fill-none stroke-soft" />
            <path d="M180 104v42h38" strokeWidth="6" className="fill-none stroke-line" />
            <Model x={40} y={90} />
            <Model x={275} y={48} enemy />
            <Model x={275} y={130} enemy />
            <text x="255" y="25" textAnchor="middle">
              {texts.Cover.open}
            </text>
            <text x="248" y="162" textAnchor="middle">
              {texts.Cover.cover}
            </text>
            <text x="165" y="165" textAnchor="middle">
              {texts.Cover.ruin}
            </text>
          </>
        ) : null}
        {picture === 'Charge' ? (
          <>
            <Model x={35} y={60} />
            <Model x={35} y={90} />
            <Model x={35} y={120} />
            <Model x={285} y={60} enemy />
            <Model x={285} y={90} enemy />
            <Model x={285} y={120} enemy />
            <path d="M70 90h180M77 83l-7 7 7 7M243 83l7 7-7 7" className="fill-none stroke-accent" />
            <Die x={134} pips="M6 6h.01M12 12h.01M18 18h.01" />
            <Die x={162} pips="M7 7h.01M17 7h.01M7 17h.01M17 17h.01" />
            <text x="160" y="157" textAnchor="middle">
              {texts.Charge.distance}
            </text>
          </>
        ) : null}
      </g>
    </svg>
  )
}

/** `DieFace` fills the space around it inside another drawing. Here a die is only a square with dots. */
function Die({ x, pips }: { x: number; pips: string }) {
  return (
    <g transform={`translate(${x} 48)`}>
      <rect width="24" height="24" rx="5" className="fill-raised stroke-soft" />
      <path d={pips} strokeWidth="4" strokeLinecap="round" className="stroke-bright" />
    </g>
  )
}

function Model({ x, y, enemy = false }: { x: number; y: number; enemy?: boolean }) {
  return (
    <circle
      cx={x}
      cy={y}
      r="8"
      strokeDasharray={enemy ? '3 2' : undefined}
      className={enemy ? 'fill-panel stroke-soft' : 'fill-bright'}
    />
  )
}
