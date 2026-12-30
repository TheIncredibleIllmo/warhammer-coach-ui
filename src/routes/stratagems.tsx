import { createFileRoute } from '@tanstack/react-router'
import { StratagemsPage } from '@/features/stratagems/StratagemsPage'

export const Route = createFileRoute('/stratagems')({ component: StratagemsPage })
