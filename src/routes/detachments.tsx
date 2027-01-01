import { createFileRoute } from '@tanstack/react-router'
import { DetachmentsPage } from '@/features/units/DetachmentsPage'

export const Route = createFileRoute('/detachments')({ component: DetachmentsPage })
