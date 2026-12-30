import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { DrillPage } from '@/features/training/DrillPage'

export const Route = createFileRoute('/train')({
  validateSearch: z.object({ skill: z.string().optional().catch(undefined) }),
  component: function Train() {
    const { skill } = Route.useSearch()
    return <DrillPage key={skill} skill={skill} />
  },
})
