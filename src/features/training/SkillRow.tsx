import { Link } from '@tanstack/react-router'
import type { SkillProgress } from '@/api/client'

function status({ seen, due, cards }: SkillProgress) {
  if (seen === 0) return 'New'
  if (due > 0) return `${due} to repeat`
  return seen < cards ? `${cards - seen} unseen` : 'Up to date'
}

export function SkillRow({ skill }: { skill: SkillProgress }) {
  return (
    <li className="border-b border-line">
      <Link
        to="/train"
        search={{ skill: skill.id }}
        className="grid grid-cols-[1fr_auto] gap-x-4 rounded py-3 hover:bg-panel"
      >
        <span className="text-lg font-semibold leading-tight">{skill.name}</span>
        <span className="text-right font-semibold tabular-nums">{skill.percent}%</span>
        <span className="text-soft">{skill.pitch}</span>
        <span className="text-right text-soft">{status(skill)}</span>
      </Link>
    </li>
  )
}
