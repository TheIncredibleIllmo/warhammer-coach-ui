import { createFileRoute } from '@tanstack/react-router'
import { PlayerPage } from '@/features/player/PlayerPage'

export const Route = createFileRoute('/player')({ component: PlayerPage })
