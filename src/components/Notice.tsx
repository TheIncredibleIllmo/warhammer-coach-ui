import { Button } from './Button'

type Props = { message: string; onRetry?: () => void }

/** Something went wrong: what happened, and the way out. */
export function Notice({ message, onRetry }: Props) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-4 rounded-xl border-2 border-dashed border-miss bg-mat-deep p-5"
    >
      <p className="flex-1">{message}</p>
      {onRetry ? (
        <Button look="quiet" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  )
}
