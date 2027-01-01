import { createFileRoute } from '@tanstack/react-router'
import { BattlefieldPage } from '@/features/battlefield/BattlefieldPage'

export const Route = createFileRoute('/battlefield')({ component: BattlefieldPage })
