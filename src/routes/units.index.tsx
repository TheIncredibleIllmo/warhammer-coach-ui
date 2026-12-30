import { createFileRoute } from '@tanstack/react-router'
import { UnitsPage } from '@/features/units/UnitsPage'

export const Route = createFileRoute('/units/')({ component: UnitsPage })
