import { createFileRoute } from '@tanstack/react-router'
import { ListPage } from '@/features/units/ListPage'

export const Route = createFileRoute('/list')({ component: ListPage })
