import { expect, test } from '@playwright/test'

test('a drill against the real API saves progress', async ({ page }) => {
  await page.goto('/practice')
  const xp = async () => Number((await page.getByText(/\d+ XP/).textContent())?.match(/(\d+) XP/)?.[1])
  const before = await xp()

  await page.getByRole('link', { name: /Wound rolls/ }).click()
  await page.getByRole('button', { name: '4+' }).click()
  await expect(page.getByText(/^Core rules, section/)).toBeVisible()

  await page.getByRole('link', { name: 'Practice' }).click()
  await expect.poll(xp).toBeGreaterThan(before)
})
