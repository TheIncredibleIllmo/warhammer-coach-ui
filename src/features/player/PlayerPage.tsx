import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/api/client'
import { formatsQuery, playerQuery } from '@/api/queries'
import { Notice } from '@/components/Notice'
import { FormatList } from './FormatList'
import { PlayerForm } from './PlayerForm'

export function PlayerPage() {
  const player = useQuery(playerQuery)
  const formats = useQuery(formatsQuery)
  const queryClient = useQueryClient()
  const save = useMutation({
    mutationFn: api.savePlayer,
    onSuccess: () => queryClient.invalidateQueries(playerQuery),
  })

  if (player.isPending) return <p role="status">Finding your settings…</p>
  if (player.isError)
    return (
      <Notice
        message="Your settings did not load. Check that the API is running."
        onRetry={() => player.refetch()}
      />
    )

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-semibold leading-tight">Settings</h1>
      <PlayerForm player={player.data} onSave={(value) => save.mutateAsync(value).catch(() => {})} />
      {save.isSuccess ? <p role="status">✓ Settings saved.</p> : null}
      {save.isError ? <Notice message="Your settings were not saved. Try again." /> : null}

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Match size</h2>
        {formats.isError ? (
          <Notice
            message="The match sizes did not load. Check that the API is running."
            onRetry={() => formats.refetch()}
          />
        ) : null}
        {formats.data ? <FormatList formats={formats.data} /> : null}
      </section>
    </div>
  )
}
