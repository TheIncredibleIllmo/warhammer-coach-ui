import { Link } from '@tanstack/react-router'
import type { SkillProgress } from '@/api/client'

function status({ seen, due, cards }: SkillProgress) {
  if (seen === 0) return 'New'
  if (due > 0) return `${due} to repeat`
  return seen < cards ? `${cards - seen} unseen` : 'Up to date'
}

export function SkillRow({ skill }: { skill: SkillProgress }) {
  return (
    <li>
      <Link
        to="/train"
        search={{ skill: skill.id }}
        className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 rounded-xl border-2 border-mat-line bg-mat-deep p-5 transition-colors hover:border-tape"
      >
        <span className="font-gauge text-2xl font-bold">{skill.name}</span>
        <span className="text-right font-gauge text-2xl font-bold tabular-nums">{skill.percent}%</span>
        <span className="text-bone-dim">{skill.pitch}</span>
        <span className="text-right text-bone-dim">{status(skill)}</span>
        <span className="col-span-2 mt-2 h-1.5 overflow-hidden rounded-full bg-mat-line">
          <span className="block h-full rounded-full bg-tape" style={{ width: `${skill.percent}%` }} />
        </span>
      </Link>
    </li>
  )
}
