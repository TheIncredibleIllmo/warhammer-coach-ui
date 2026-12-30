import { createFileRoute } from '@tanstack/react-router'
import { DuelPage } from '@/features/duel/DuelPage'

export const Route = createFileRoute('/duel')({ component: DuelPage })
