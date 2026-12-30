import { createFileRoute } from '@tanstack/react-router'
import { UnitPage } from '@/features/units/UnitPage'

export const Route = createFileRoute('/units/$id')({
  component: function UnitRoute() {
    const { id } = Route.useParams()
    return <UnitPage id={id} />
  },
})
