/** Where a rule comes from: a section of the core rules, or the name of another source. */
export function RuleRef({ rule }: { rule: string }) {
  return (
    <p className="text-sm text-soft">
      {/^\d/.test(rule) ? `Core rules, section ${rule}` : `Source: ${rule}`}
    </p>
  )
}
