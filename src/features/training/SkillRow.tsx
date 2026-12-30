import { Link } from '@tanstack/react-router'
import type { SkillProgress } from '@/api/client'
import { useTexts } from '@/i18n'
import type { Texts } from '@/i18n/en'

function status({ seen, due, cards }: SkillProgress, texts: Texts['practice']) {
  if (seen === 0) return texts.fresh
  if (due > 0) return texts.due(due)
  return seen < cards ? texts.unseen(cards - seen) : texts.upToDate
}

export function SkillRow({ skill }: { skill: SkillProgress }) {
  const { practice } = useTexts()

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
        <span className="text-right text-soft">{status(skill, practice)}</span>
      </Link>
    </li>
  )
}
