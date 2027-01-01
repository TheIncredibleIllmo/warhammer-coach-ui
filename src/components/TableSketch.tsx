import type { Picture } from '@/api/client'
import { useTexts } from '@/i18n'

type Props = { picture: Picture }

export function TableSketch({ picture }: Props) {
  const texts = useTexts().picture
  if (!Object.hasOwn(texts, picture)) return null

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
            <rect x="205" y="88" width="100" height="58" className="fill-raised stroke-line" />
            <path d="M299 94v46h-62" strokeWidth="6" className="fill-none stroke-soft" />
            <path d="M40 90 255 42M40 90l215 25" className="fill-none stroke-soft" />
            <Model x={40} y={90} enemy />
            <Model x={255} y={42} />
            <Model x={255} y={115} />
            <text x="40" y="118" textAnchor="middle">
              {texts.Cover.theirs}
            </text>
            <text x="255" y="24" textAnchor="middle">
              {texts.Cover.open}
            </text>
            <text x="249" y="165" textAnchor="middle">
              {texts.Cover.cover}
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
            <Die x={134} />
            <Die x={162} />
            <text x="160" y="157" textAnchor="middle">
              {texts.Charge.distance}
            </text>
          </>
        ) : null}
        {picture === 'Threat' ? (
          <>
            <Model x={32} y={82} enemy />
            <path d="M44 82h102M146 77v10" className="fill-none stroke-accent" />
            <path d="M146 82h86" strokeDasharray="5 4" className="fill-none stroke-accent" />
            <path d="m225 75 7 7-7 7" className="fill-none stroke-accent" />
            <text x="95" y="63" textAnchor="middle">
              {texts.Threat.move}
            </text>
            <text x="189" y="63" textAnchor="middle">
              {texts.Threat.charge}
            </text>
            <Model x={185} y={112} />
            <text x="185" y="144" textAnchor="middle">
              ✕ {texts.Threat.inReach}
            </text>
            <Model x={276} y={112} />
            <text x="276" y="144" textAnchor="middle">
              ✓ {texts.Threat.safe}
            </text>
          </>
        ) : null}
        {picture === 'Arrival' ? (
          <>
            <circle cx="160" cy="78" r="54" strokeDasharray="5 4" className="fill-none stroke-accent" />
            <rect x="148" y="15" width="24" height="17" rx="3" className="fill-panel" />
            <text x="160" y="28" textAnchor="middle">
              8&quot;
            </text>
            <Model x={160} y={78} enemy />
            <Model x={126} y={82} />
            <Model x={252} y={82} />
            <text x="92" y="160" textAnchor="middle">
              ✕ {texts.Arrival.tooClose}
            </text>
            <text x="240" y="160" textAnchor="middle">
              ✓ {texts.Arrival.mayLand}
            </text>
          </>
        ) : null}
        {picture === 'PileIn' ? (
          <>
            <Model x={104} y={54} />
            <Model x={104} y={110} />
            <Model x={200} y={72} />
            <Model x={200} y={92} />
            <Model x={216} y={82} enemy />
            <path
              d="M118 57 166 69M161 62l5 7-8 4M118 107 166 95M161 102l5-7-8-4"
              className="fill-none stroke-accent"
            />
            <text x="142" y="48" textAnchor="middle">
              3&quot;
            </text>
            <text x="142" y="126" textAnchor="middle">
              3&quot;
            </text>
            <text x="160" y="160" textAnchor="middle">
              {texts.PileIn.note}
            </text>
          </>
        ) : null}
        {picture === 'Sight' ? (
          <>
            <rect x="118" y="80" width="84" height="62" className="fill-raised stroke-line" />
            <path d="M48 84 268 36" className="fill-none stroke-soft" />
            <path d="M48 84 135 97" strokeDasharray="4 4" className="fill-none stroke-soft" />
            <path d="M138 92v38h50" strokeWidth="6" className="fill-none stroke-line" />
            <Model x={48} y={84} enemy />
            <Model x={268} y={36} />
            <Model x={268} y={118} />
            <text x="48" y="114" textAnchor="middle">
              {texts.Sight.theirs}
            </text>
            <text x="160" y="162" textAnchor="middle">
              {texts.Sight.ruin}
            </text>
            <text x="268" y="64" textAnchor="middle">
              ✓ {texts.Sight.seen}
            </text>
            <text x="268" y="146" textAnchor="middle">
              ✕ {texts.Sight.blocked}
            </text>
          </>
        ) : null}
        {picture === 'Hidden' ? (
          <>
            <circle cx="151" cy="88" r="64" strokeDasharray="5 4" className="fill-none stroke-accent" />
            <rect x="137" y="15" width="28" height="17" rx="3" className="fill-panel" />
            <text x="151" y="28" textAnchor="middle">
              15&quot;
            </text>
            <rect x="124" y="75" width="66" height="58" className="fill-raised stroke-line" />
            <path d="M132 83v41h49" strokeWidth="6" className="fill-none stroke-soft" />
            <Model x={151} y={88} />
            <Model x={106} y={90} enemy />
            <Model x={261} y={88} enemy />
            <text x="158" y="114" textAnchor="middle">
              {texts.Hidden.ruin}
            </text>
            <text x="139" y="65" textAnchor="middle">
              ✓ {texts.Hidden.sees}
            </text>
            <text x="267" y="124" textAnchor="middle">
              ✕ {texts.Hidden.blind}
            </text>
          </>
        ) : null}
        {picture === 'Walls' ? (
          <>
            <path d="M160 28v93" strokeWidth="6" className="fill-none stroke-soft" />
            <Model x={43} y={56} />
            <rect x="26" y="90" width="34" height="20" rx="5" className="fill-bright" />
            <path
              d="M58 56h215m-7-7 7 7-7 7M68 100h32q16 0 23 17t23 17h127m-7-7 7 7-7 7"
              className="fill-none stroke-accent"
            />
            <text x="26" y="42">
              {texts.Walls.infantry}
            </text>
            <text x="26" y="82">
              {texts.Walls.vehicle}
            </text>
            <text x="171" y="121">
              {texts.Walls.wall}
            </text>
          </>
        ) : null}
      </g>
    </svg>
  )
}

/** `DieFace` fills the space around it inside another drawing. Here a die is only a square with a question mark. */
function Die({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 48)`}>
      <rect width="24" height="24" rx="5" className="fill-raised stroke-soft" />
      <text
        x="12"
        y="12"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="16"
        className="fill-bright font-bold"
      >
        ?
      </text>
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
