import { createFileRoute } from '@tanstack/react-router'
import { EnemyPage } from '@/features/enemies/EnemyPage'

export const Route = createFileRoute('/enemies/$id')({
  component: function EnemyRoute() {
    const { id } = Route.useParams()
    return <EnemyPage id={id} />
  },
})
