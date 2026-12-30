import { createFileRoute } from '@tanstack/react-router'
import { PracticePage } from '@/features/training/PracticePage'

export const Route = createFileRoute('/practice')({ component: PracticePage })
