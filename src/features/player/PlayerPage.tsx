import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/api/client'
import { formatsQuery, playerQuery } from '@/api/queries'
import { Notice } from '@/components/Notice'
import { useTexts } from '@/i18n'
import { FormatList } from './FormatList'
import { LanguagePicker } from './LanguagePicker'
import { PlayerForm } from './PlayerForm'

export function PlayerPage() {
  const player = useQuery(playerQuery)
  const formats = useQuery(formatsQuery)
  const { app, settings } = useTexts()
  const queryClient = useQueryClient()
  const save = useMutation({
    mutationFn: api.savePlayer,
    onSuccess: () => queryClient.invalidateQueries(playerQuery),
  })

  if (player.isPending) return <p role="status">{settings.loading}</p>
  if (player.isError) return <Notice message={settings.failed} onRetry={() => player.refetch()} />

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-semibold leading-tight">{app.settings}</h1>
      <LanguagePicker />
      <PlayerForm player={player.data} onSave={(value) => save.mutateAsync(value).catch(() => {})} />
      {save.isSuccess ? <p role="status">✓ {settings.saved}</p> : null}
      {save.isError ? <Notice message={settings.notSaved} /> : null}

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">{settings.size}</h2>
        {formats.isError ? <Notice message={settings.sizesFailed} onRetry={() => formats.refetch()} /> : null}
        {formats.data ? <FormatList formats={formats.data} /> : null}
      </section>
    </div>
  )
}
