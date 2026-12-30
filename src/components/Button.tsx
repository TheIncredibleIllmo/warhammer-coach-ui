import type { ButtonHTMLAttributes } from 'react'

export const buttonStyles = {
  primary: 'bg-tape text-ink hover:bg-bone',
  quiet: 'border-2 border-bone-dim/50 text-bone hover:border-tape',
}

const base =
  'inline-flex min-h-12 items-center justify-center rounded-lg px-6 font-gauge text-xl font-bold transition-colors disabled:opacity-60'

export const buttonClass = (look: keyof typeof buttonStyles = 'primary') => `${base} ${buttonStyles[look]}`

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { look?: keyof typeof buttonStyles }

export function Button({ look, className = '', type = 'button', ...rest }: Props) {
  return <button type={type} className={`${buttonClass(look)} ${className}`} {...rest} />
}
