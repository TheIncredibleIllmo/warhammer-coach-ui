import { expect } from 'storybook/test'
import preview from '../../.storybook/preview'
import { RoleIcon, roleShapes } from './RoleIcon'

const meta = preview.meta({ component: RoleIcon })

export const Lead = meta.story({
  args: { role: 'Lead' },
  play: async function testAriaHiddenIsTrue({ canvasElement }) {
    const svg = canvasElement.querySelector('svg')
    await expect(svg).toHaveAttribute('aria-hidden', 'true')
  },
})

export const AllRoles = meta.story({
  args: { role: 'Lead' },
  render: () => (
    <div className="flex gap-3">
      {(['Lead', 'Carry', 'Hunt', 'Hold', 'Fight', 'Shoot'] as const).map((role) => (
        <RoleIcon key={role} role={role} />
      ))}
    </div>
  ),
  play: function testSvgCountMatchesRoles({ canvasElement }) {
    const svgs = canvasElement.querySelectorAll('svg')
    expect(svgs).toHaveLength(Object.keys(roleShapes).length)
  },
})
