import { type ButtonHTMLAttributes, useLayoutEffect, useRef } from 'react'

export const buttonStyles = {
  primary: 'bg-accent text-on-accent hover:bg-bright',
  quiet: 'border border-line text-bright hover:border-accent',
}

const base =
  'inline-flex min-h-12 items-center justify-center rounded-lg px-5 text-lg font-semibold transition-colors disabled:opacity-60'

export const buttonClass = (look: keyof typeof buttonStyles = 'primary') => `${base} ${buttonStyles[look]}`

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  look?: keyof typeof buttonStyles
  focusInPlace?: boolean
}

export function Button({ look, className = '', type = 'button', focusInPlace, ...rest }: Props) {
  const button = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    if (focusInPlace) button.current?.focus({ preventScroll: true })
  }, [focusInPlace])

  return <button ref={button} type={type} className={`${buttonClass(look)} ${className}`} {...rest} />
}
