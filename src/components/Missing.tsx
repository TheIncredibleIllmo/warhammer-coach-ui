import { Link } from '@tanstack/react-router'
import { Notice } from './Notice'

type Props = {
  message: string
  to: '/' | '/units' | '/enemies'
  back: string
}

/** An unknown address: what is missing, and the link back. */
export function Missing({ message, to, back }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <Notice message={message} />
      <Link to={to} className="self-start py-2 text-soft underline underline-offset-4 hover:text-bright">
        {back}
      </Link>
    </div>
  )
}
