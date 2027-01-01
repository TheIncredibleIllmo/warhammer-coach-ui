import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Detachment } from '@/api/client'
import { other, yours } from '@/mocks/codex'
import { DetachmentCard } from './DetachmentCard'

const checkCost = 'Cost not readable on the photo. Check your codex.'

const show = (detachment: Detachment) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <DetachmentCard detachment={detachment} />
    </QueryClientProvider>,
  )

type Stratagem = Detachment['stratagems'][number]

const only = (detachment: Detachment, changes: Partial<Stratagem>): Detachment => ({
  ...detachment,
  stratagems: detachment.stratagems.slice(0, 1).map((stratagem) => ({ ...stratagem, ...changes })),
})

describe('DetachmentCard', () => {
  it('keeps the printed words of a stratagem that has advice', () => {
    show(only(yours, {}))

    expect(screen.getByText('As printed in your codex')).toBeInTheDocument()
    expect(screen.getByText('One friendly WALKER unit.')).toBeInTheDocument()
    expect(screen.getByText('That unit polishes its lamps.')).toBeInTheDocument()
  })

  it('says to check the codex when a stratagem with advice has no printed cost', () => {
    show(only(yours, { cost: null, certain: true }))

    expect(screen.getByText(checkCost)).toBeInTheDocument()
    expect(screen.getByText('? CP')).toBeInTheDocument()
  })

  it('says to check the codex when a printed stratagem has no cost', () => {
    show(only(other, { cost: null, certain: true }))

    expect(screen.getByText(checkCost)).toBeInTheDocument()
  })

  it('says nothing about the codex when the cost is certain', () => {
    show(only(yours, {}))

    expect(screen.queryByText(checkCost)).not.toBeInTheDocument()
  })
})
