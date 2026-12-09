import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'

const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const width of [390, 1024]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, serviceWorkers: 'block' })
    for (const route of ['index', 'california/practice', 'ny/mock-test']) {
      const path = [route + '.html', route + '/index.html'].find(file => existsSync('out/' + file))
      assert.ok(path, route)
      await page.goto('http://localhost:8091/' + path)
      await page.waitForFunction(() => document.documentElement.dataset.oaTheme === window.OpenAAThemeConfig?.theme && !!window.OpenAAThemeConfig)
      assert.equal(await page.locator('.oa-header .oa-icon svg').count(), 2)
      assert.equal(await page.locator('[data-oa-go-back]').count(), 1)
      await page.getByRole('button', { name: 'OpenAA 家族站点' }).click()
      await page.locator('#sitesMenu a[aria-current="page"]').waitFor()
      await page.keyboard.press('Escape')
    }
    await page.route('**/themes/config.js', async route => {
      const response = await route.fetch()
      await route.fulfill({ response, body: await response.text() + '\nwindow.OpenAAThemeConfig.events=[{id:"spring",enabled:true,start:"2020-01-01",end:"2099-01-01",priority:10}];' })
    })
    await page.reload()
    await page.locator('html[data-oa-festival="spring"]').waitFor({ state: 'attached' })
    await page.close()
  }
} finally {
  await browser.close()
}
