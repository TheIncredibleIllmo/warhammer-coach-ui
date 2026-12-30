import { expect, test } from '@playwright/test'

test('a duel against the real API rolls every step and moves on', async ({ page }) => {
  await page.goto('/duel')
  const facts = page.locator('dl')
  const played = await facts.innerText()

  await page.getByLabel('Your guess').fill('2')
  await page.getByRole('button', { name: 'Roll the dice' }).click()

  for (const step of ['Hit', 'Wound', 'Save'])
    await expect(page.getByRole('heading', { name: step, exact: true })).toBeVisible()
  await expect(page.getByText(/^\d+ got through\. The average is \d+(\.\d)?\.$/)).toBeVisible()
  await expect(page.getByText(/(15|5) XP$/)).toBeVisible()

  await page.getByRole('button', { name: 'Next duel' }).click()

  await expect(page.getByRole('button', { name: 'Roll the dice' })).toBeVisible()
  await expect.poll(() => facts.innerText()).not.toBe(played)
})
