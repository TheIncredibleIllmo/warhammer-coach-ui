import { expect, type Page, test } from '@playwright/test'

/** Plays whatever the API sends: answers, rolls and goes on until the lesson is done. */
async function play(page: Page) {
  const forward = page.getByRole('button', { name: /^(Next step|Finish lesson)$/ })
  const roll = page.getByRole('button', { name: /^Roll / })
  const answer = page.getByRole('main').getByRole('listitem').getByRole('button').first()
  const done = page.getByRole('heading', { level: 1, name: /^Lesson done/ })

  await expect(page.getByText(/^Step 1 of/)).toBeVisible()
  while (!(await done.isVisible())) {
    if (await forward.isVisible()) {
      const finishing = (await forward.textContent()) === 'Finish lesson'
      await forward.click()
      if (finishing) await expect(done).toBeVisible()
    } else if (await roll.isVisible()) await roll.click()
    else await answer.click()
  }
}

test('every lesson can be played to the end on the real API', async ({ page }) => {
  test.setTimeout(120_000)
  await page.goto('/')
  const rows = page.getByRole('main').getByRole('listitem').getByRole('link')
  await expect(rows.first()).toBeVisible()
  const paths = await rows.evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''))
  expect(paths.length).toBeGreaterThan(9)

  for (const path of paths) {
    await page.goto(path)
    await play(page)
  }

  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'You know how a match works' })).toBeVisible()
})

test('the stratagems page explains when to use one', async ({ page }) => {
  await page.goto('/stratagems')
  await page.getByText('Command Re-roll', { exact: true }).click()
  await expect(page.getByText('Your best unit rolls too low for its charge')).toBeVisible()
})
