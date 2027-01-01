import { createFileRoute } from '@tanstack/react-router'
import { EnemiesPage } from '@/features/enemies/EnemiesPage'

export const Route = createFileRoute('/enemies/')({ component: EnemiesPage })
