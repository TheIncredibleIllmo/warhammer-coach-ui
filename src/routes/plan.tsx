import { createFileRoute } from '@tanstack/react-router'
import { PlanPage } from '@/features/units/PlanPage'

export const Route = createFileRoute('/plan')({ component: PlanPage })
