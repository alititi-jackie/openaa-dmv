import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'

// CI 里 http.server 是后台启动的，先等它真的能应答再开浏览器，免得和启动竞态。
for (let attempt = 0; ; attempt++) {
  try { if ((await fetch('http://localhost:8091/index.html')).ok) break } catch {}
  if (attempt > 50) throw new Error('local test server on :8091 never came up')
  await new Promise((resolve) => setTimeout(resolve, 200))
}
const browser = await chromium.launch({ channel: 'chrome' })
try {
  for (const width of [390, 1024]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, serviceWorkers: 'block' })
    for (const route of ['index', 'california/practice', 'ny/mock-test']) {
      const path = [route + '.html', route + '/index.html'].find(file => existsSync('out/' + file))
      assert.ok(path, route)
      await page.goto('http://localhost:8091/' + path)
      try {
        await page.waitForFunction(() => document.documentElement.dataset.oaTheme === window.OpenAAThemeConfig?.theme && !!window.OpenAAThemeConfig)
      } catch (error) {
        const state = await page.evaluate(() => ({ href: location.href, readyState: document.readyState, oaTheme: document.documentElement.dataset.oaTheme, configTheme: window.OpenAAThemeConfig?.theme })).catch(() => null)
        console.error('theme wait failed', { route, width, state })
        throw error
      }
      assert.equal(await page.locator('.oa-header .oa-icon svg').count(), 2)
      // 学习面（练习/模拟）悬浮返回钮被 CSS 隐藏，避免窄屏压住题目、模拟中误触放弃考试
      assert.equal(await page.locator('[data-oa-go-back]').count(), 1)
      if (route !== 'index') assert.equal(await page.locator('.oa-floating-navigation').isVisible(), false)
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
    // The reload lands on the New York mock test with the festival
    // decoration live. Decorations are decorative only: the answer
    // options and the submit button must stay unobstructed and usable.
    const firstOption = page.locator('[id^="ny-question-"] button').first()
    await firstOption.waitFor()
    // The exam action button keeps one element and only flips its label:
    // 下一道未答（N）/还有 N 题未答 while questions remain, 提交考试/
    // 提交并查看成绩 once all are answered. Hit-test it in its current
    // label — it is the same physical button the submit action uses.
    const examAction = page.getByRole('button', { name: /下一道未答|还有.*题未答|提交考试|提交并查看成绩/ }).first()
    for (const target of [firstOption, examAction]) {
      await target.scrollIntoViewIfNeeded()
      const unobstructed = await target.evaluate((el) => {
        const r = el.getBoundingClientRect()
        const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
        return top === el || el.contains(top)
      })
      assert.ok(unobstructed, 'festival decoration must not cover quiz controls')
    }
    await firstOption.click()
    await page.getByText('答题进度 1/20', { exact: true }).waitFor()
    await page.close()
  }
} finally {
  await browser.close()
}
