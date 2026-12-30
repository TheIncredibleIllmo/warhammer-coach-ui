import { useTexts } from '@/i18n'

/** Where a rule comes from: a section of the core rules, or the name of another source. */
export function RuleRef({ rule }: { rule: string }) {
  const { core, other } = useTexts().rule

  return <p className="text-sm text-soft">{/^\d/.test(rule) ? core(rule) : other(rule)}</p>
}
