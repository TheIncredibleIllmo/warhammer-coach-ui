import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { LessonPage } from '@/features/lessons/LessonPage'

const optional = z.string().optional().catch(undefined)

export const Route = createFileRoute('/lesson/$id')({
  validateSearch: z.object({ unit: optional, weapon: optional, target: optional }),
  component: function LessonRoute() {
    const { id } = Route.useParams()
    const attack = Route.useSearch()
    return <LessonPage key={JSON.stringify([id, attack])} id={id} attack={attack} />
  },
})
