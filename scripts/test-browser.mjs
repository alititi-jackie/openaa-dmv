import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { require } from './register-typescript.mjs'

const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3100'
if (!['localhost', '127.0.0.1'].includes(new URL(base).hostname)) throw Error('Run browser tests only against a local test server.')
const { getStateQuestions } = require('../lib/state-question-bank.ts')
const { getNewYorkQuestions } = require('../lib/new-york-bank.ts')
const { getStateExamConfig } = require('../lib/exam/exam-config.ts')
const browser = await chromium.launch({ headless: true, executablePath: process.env.TEST_CHROMIUM_PATH })
const errors = []
let checks = 0
async function check(name, fn) { await fn(); checks++; console.log(`PASS ${name}`) }
function recordErrors(page) { page.on('pageerror', (error) => errors.push(`${page.url()}: ${error.message}`)) }
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
  const page = await context.newPage()
  recordErrors(page)
  await page.goto(base)
  await check('homepage hero install action and the states section New York card', async () => {
    await page.getByRole('heading', { name: '选择你的考试州', exact: true }).waitFor()
    assert.ok(await page.getByRole('button', { name: /下载到桌面练习/ }).count())
    assert.ok(await page.locator('#states a[href="/ny/"]').count())
    const nyCard = page.locator('#states .card', { has: page.locator('a[href="/ny/"]') })
    assert.match(await nyCard.innerText(), /纽约/)
    assert.ok(await nyCard.getByRole('link', { name: /去登录版/ }).count())
  })

  await check('state page offers the mock exam and share actions and practice defaults to random', async () => {
    await page.goto(`${base}/pennsylvania`)
    await page.getByRole('link', { name: /开始模拟考试/ }).first().waitFor()
    await page.getByRole('button', { name: /分享/ }).first().waitFor()
    await page.goto(`${base}/pennsylvania/practice`)
    await page.getByRole('button', { name: '切换顺序', exact: true }).waitFor()
  })

  await check('practice cancels pending auto-next and does not write unused resume index', async () => {
    await page.goto(`${base}/pennsylvania/practice`)
    await page.getByRole('button', { name: '切换顺序', exact: true }).click()
    await page.getByRole('button', { name: '自动下一题 关', exact: true }).click()
    await page.getByRole('button', { name: '收藏', exact: true }).waitFor()
    await page.getByRole('button',{name:getStateQuestions('pennsylvania')[0].choices[0],exact:true}).click()
    await page.getByRole('button', { name: '自动下一题 开', exact: true }).click()
    await page.waitForTimeout(1800)
    await page.getByText('第 1 / 184 题', {exact:true}).waitFor()
    await page.getByRole('button', { name: '下一题', exact: true }).click()
    await page.getByText('第 2 / 184 题', {exact:true}).waitFor()
    assert.equal(await page.evaluate(() => localStorage.getItem('openaa-dmv:pennsylvania:wrong:practice-index')), null)
    await page.reload()
    await page.getByRole('button',{name:'切换顺序',exact:true}).waitFor()
    await page.getByRole('button',{name:'自动下一题 关',exact:true}).waitFor()
  })
  await check('wrong list confirmation, independent review count, clear and cross-state preservation', async () => {
    const ids = getStateQuestions('pennsylvania').slice(0,3).map(q=>q.id)
    await page.goto(base)
    await page.evaluate(ids=>{
      const prefix='openaa-dmv:pennsylvania:wrong'
      localStorage.setItem(prefix, JSON.stringify([ids[0]]))
      localStorage.setItem(prefix+':review:answered', JSON.stringify(ids))
      localStorage.setItem(prefix+':review:correct', JSON.stringify(ids))
      localStorage.setItem(prefix+':favorites', JSON.stringify(ids))
      localStorage.setItem('openaa-dmv:pennsylvania:exam:last-score','90')
      localStorage.setItem('openaa-dmv:ny:wrong','["ny-openaa-1"]')
    },ids)
    await page.goto(`${base}/pennsylvania/wrong-questions`)
    await page.getByText('已复习',{exact:true}).waitFor()
    assert.match(await page.getByText('已复习',{exact:true}).locator('..').innerText(), /已复习\s*3$/)
    await page.getByRole('button',{name:'清空',exact:true}).click()
    await page.getByRole('button',{name:'取消',exact:true}).click()
    assert.equal(await page.locator('article').count(),1)
    await page.getByRole('button',{name:'清空',exact:true}).click()
    await page.getByRole('button',{name:'确认清空',exact:true}).click()
    await page.getByRole('heading',{name:'待复习错题已经清空'}).waitFor()
    const records=await page.evaluate(()=>({review:localStorage.getItem('openaa-dmv:pennsylvania:wrong:review:answered'), favorites:localStorage.getItem('openaa-dmv:pennsylvania:wrong:favorites'),score:localStorage.getItem('openaa-dmv:pennsylvania:exam:last-score'),ny:localStorage.getItem('openaa-dmv:ny:wrong')}))
    assert.deepEqual(records,{review:null,favorites:JSON.stringify(ids),score:'90',ny:'["ny-openaa-1"]'})
    await page.evaluate(id => localStorage.setItem('openaa-dmv:pennsylvania:wrong',JSON.stringify([id])),ids[1])
    await page.reload()
    await page.getByText('已复习',{exact:true}).waitFor()
    assert.match(await page.getByText('已复习',{exact:true}).locator('..').innerText(), /已复习\s*0$/)
  })

  const states = ['california', 'new-jersey', 'pennsylvania', 'massachusetts', 'washington', 'texas', 'florida']
  const directStates = states.filter((slug) => slug !== 'california')
  for (const slug of directStates) {
    await check(`${slug}: opens directly and discards unfinished work on refresh`, async () => {
      const mode = getStateExamConfig(slug).modes[0]
      const resumeKey = `openaa-dmv:${slug}:exam:resume`
      await page.goto(base)
      await page.evaluate((key) => localStorage.setItem(key, '{"legacy":true}'), resumeKey)
      await page.goto(`${base}/${slug}/mock-test`)
      await page.locator('[id^="question-"]').first().waitFor()
      assert.equal(await page.getByRole('button', { name: '继续考试', exact: true }).count(), 0)
      assert.equal(await page.locator('[id^="question-"]').count(), mode.size)
      await page.locator('[id^="question-"]').first().locator('button').first().click()
      await page.getByText(`答题进度 1/${mode.size}`, { exact: true }).waitFor()
      assert.equal(await page.evaluate((key) => localStorage.getItem(key), resumeKey), null)
      await page.reload()
      await page.getByText(`答题进度 0/${mode.size}`, { exact: true }).waitFor()
      assert.equal(await page.evaluate((key) => localStorage.getItem(key), resumeKey), null)
      await page.getByRole('button', { name: new RegExp(`下一道未答（${mode.size}）`) }).waitFor()
    })
  }
  await check('California keeps mode choice and discards an unfinished selected exam', async () => {
    await page.goto(`${base}/california/mock-test`)
    await page.getByRole('heading', { name: '选择模拟考试模式', exact: true }).waitFor()
    await page.locator('button').filter({ hasText: '36 题' }).click()
    await page.getByText('答题进度 0/36', { exact: true }).waitFor()
    await page.locator('[id^="question-"]').first().locator('button').first().click()
    await page.reload()
    await page.getByRole('heading', { name: '选择模拟考试模式', exact: true }).waitFor()
  })
  await check('New Jersey: full exam score, 3-question review and readiness use the same record', async () => {
    const byId = new Map(getStateQuestions('new-jersey').map((q) => [q.id, q]))
    await page.goto(`${base}/new-jersey/mock-test`)
    const ids = await page.locator('[id^="question-"]').evaluateAll((nodes) => nodes.map((node) => node.id.slice('question-'.length)))
    const wrong = ids.slice(-3).map((id) => byId.get(id))
    for (const [index, id] of ids.entries()) {
      const question = byId.get(id)
      const answer = index < 47 ? question.answerIndex : (question.answerIndex + 1) % question.choices.length
      await page.locator(`[id="question-${id}"] button`).nth(answer).click()
    }
    await page.getByRole('button', { name: '提交考试', exact: true }).click()
    await page.getByRole('button', { name: '确认交卷', exact: true }).click()
    await page.getByRole('heading', { name: '通过 PASS', exact: true }).waitFor()
    assert.equal(await page.evaluate(() => localStorage.getItem('openaa-dmv:new-jersey:exam:last-score')), '94')
    await page.getByRole('button', { name: '重新练习 3 道错题', exact: true }).click()
    for (const q of wrong) await page.locator(`[id="question-${q.id}"] button`).nth(q.answerIndex).click()
    await page.getByRole('button', { name: '提交考试', exact: true }).click()
    await page.getByRole('button', { name: '确认交卷', exact: true }).click()
    await page.getByRole('heading', { name: '错题复习完成', exact: true }).waitFor()
    assert.equal(await page.getByText('未通过 NOT PASSED', { exact: true }).count(), 0)
    assert.equal(await page.evaluate(() => localStorage.getItem('openaa-dmv:new-jersey:exam:last-score')), '94')
    await page.goto(`${base}/new-jersey/practice`)
    await page.getByText('准备度', { exact: true }).waitFor()
    assert.match(await page.getByText('准备度', { exact: true }).locator('..').innerText(), /38%/)
  })
  await check('Massachusetts timer resets on restart and stops after submission', async () => {
    await page.goto(`${base}/massachusetts/mock-test`)
    await page.getByText('25:00', { exact: true }).waitFor()
    await page.getByRole('button', { name: '重新组卷', exact: true }).click()
    await page.getByText('25:00', { exact: true }).waitFor()
    const byId = new Map(getStateQuestions('massachusetts').map((q) => [q.id, q]))
    const ids = await page.locator('[id^="question-"]').evaluateAll((nodes) => nodes.map((node) => node.id.slice('question-'.length)))
    for (const id of ids) await page.locator(`[id="question-${id}"] button`).nth(byId.get(id).answerIndex).click()
    await page.getByRole('button', { name: '提交考试', exact: true }).click()
    await page.getByRole('button', { name: '确认交卷', exact: true }).click()
    await page.getByText('考试倒计时（已停止）', { exact: true }).waitFor()
  })
  await check('New York uses only its independent bank and still rejects insufficient sign answers', async () => {
    await page.goto(`${base}/ny/mock-test`)
    await page.locator('[id^="ny-question-"]').first().waitFor()
    await page.getByText('答题进度 0/20', { exact: true }).waitFor()
    await page.getByRole('button', { name: '展开答题卡', exact: true }).click()
    assert.equal(await page.getByRole('button', { name: '前往第 20 题', exact: true }).count(), 1)
    await page.getByRole('button', { name: '下一道未答（20）', exact: true }).waitFor()
    const ids = await page.locator('[id^="ny-question-"]').evaluateAll((nodes) => nodes.map((node) => node.id.slice('ny-question-'.length)))
    assert.equal(ids.length, 20)
    const byId = new Map(getNewYorkQuestions().map((q) => [q.id, q]))
    assert.ok(ids.every((id) => byId.has(id)))
    assert.equal(ids.filter((id) => byId.get(id).category === 'signs').length, 4)
    let signs = 0
    for (const id of ids) {
      const q = byId.get(id)
      const answer = q.category === 'signs' && ++signs > 1 ? (q.answerIndex + 1) % q.choices.length : q.answerIndex
      await page.locator(`[id="ny-question-${id}"] button`).nth(answer).click()
    }
    await page.getByRole('button', { name: '提交考试', exact: true }).click()
    await page.getByRole('button', { name: '确认交卷', exact: true }).click()
    await page.getByRole('heading', { name: '未通过 NOT PASSED', exact: true }).waitFor()
    assert.equal(await page.evaluate(() => localStorage.getItem('openaa-dmv:ny:exam:last-score')), '85')
    assert.equal(await page.evaluate(() => localStorage.getItem('openaa-dmv:new-jersey:exam:last-score')), '94')
  })
  await check('New York discards unfinished answers on refresh', async () => {
    await page.goto(`${base}/ny/mock-test`)
    await page.locator('[id^="ny-question-"]').first().locator('button').first().click()
    await page.getByText('答题进度 1/20', { exact: true }).waitFor()
    await page.reload()
    await page.getByText('答题进度 0/20', { exact: true }).waitFor()
  })
  await check('corrupt records do not crash practice or questions', async () => {
    await page.goto(base)
    await page.evaluate(() => {
      localStorage.setItem('openaa-dmv:ny:wrong:answered', 'null')
      localStorage.setItem('openaa-dmv:ny:wrong:favorites', '{}')
      localStorage.setItem('openaa-dmv:ny:wrong:correct', '5')
    })
    await page.goto(`${base}/ny/practice`)
    await page.getByText('准备度', { exact: true }).waitFor()
    await page.goto(`${base}/ny/questions`)
    await page.locator('article').first().waitFor()
  })
  await check('blocked storage shows warning and answering continues', async () => {
    const blocked = await browser.newContext()
    await blocked.addInitScript(() => {
      for (const method of ['getItem', 'setItem', 'removeItem']) Storage.prototype[method] = () => { throw new DOMException('Storage disabled', 'SecurityError') }
    })
    const p = await blocked.newPage(); recordErrors(p)
    await p.goto(`${base}/new-jersey/mock-test`)
    await p.locator('[id^="question-"]').first().waitFor()
    await p.locator('[id^="question-"]').first().locator('button').first().click()
    await p.getByText('已答 1/50 · 未答 49', { exact: true }).waitFor()
    await p.getByText(/浏览器暂时无法保存学习记录/).waitFor()
    await blocked.close()
  })
  await check('mobile exam action stays hidden on desktop', async () => {
    const desktop = await browser.newContext({ viewport: { width: 1280, height: 900 } })
    const p = await desktop.newPage(); recordErrors(p)
    await p.goto(`${base}/new-jersey/mock-test`)
    await p.locator('[id^="question-"]').first().waitFor()
    assert.equal(await p.locator('.fixed.md\\:hidden').isVisible(), false)
    await desktop.close()
  })
  await check('study pages hide the global floating buttons so they cannot cover questions', async () => {
    await page.goto(`${base}/new-jersey/mock-test`)
    await page.getByRole('button', { name: /下一道未答（50）/ }).waitFor()
    assert.equal(await page.getByRole('button', { name: '返回上一页' }).count(), 0)
    assert.equal(await page.getByRole('button', { name: '返回顶部' }).count(), 0)
    await page.goto(`${base}/ny/practice`)
    assert.equal(await page.getByRole('button', { name: '返回上一页' }).count(), 0)
  })
  await check('all eight English entries preserve state language preference and show functional English tests', async () => {
    const en = await browser.newContext({viewport:{width:1280,height:900}})
    const p = await en.newPage(); recordErrors(p)
    await p.goto(base)
    for (const state of [...states,'ny']) {
      await p.evaluate(state=>localStorage.setItem(`openaa-dmv:${state}:language`,'zh'),state)
      await p.goto(`${base}/en/${state}/mock-test/`)
      if (state==='california') await p.getByRole('button').filter({hasText:'36 questions'}).click()
      const prefix=state==='ny'?'ny-question-':'question-'
      const cards=p.locator(`[id^="${prefix}"]`)
      await cards.first().waitFor()
      await p.waitForFunction(()=>document.documentElement.lang==='en')
      const byId=new Map((state==='ny'?getNewYorkQuestions():getStateQuestions(state)).map(q=>[q.id,q]))
      const ids=await cards.evaluateAll((nodes,prefix)=>nodes.map(n=>n.id.slice(prefix.length)),prefix)
      const {getEnglishContent}=require('../lib/dmv-language.ts')
      const first=byId.get(ids[0])
      assert.equal(await cards.first().locator('h2').innerText(),getEnglishContent(first).question)
      assert.equal(await p.getByRole('button',{name:'Chinese',exact:true}).count(),['texas','florida'].includes(state)?0:1)
      await cards.first().locator('button').nth(first.answerIndex).click()
      await p.getByText(`Answered 1/${ids.length}`,{exact:true}).waitFor()
      await p.getByRole('button',{name:`${ids.length-1} unanswered questions`,exact:true}).click()
      await p.getByRole('button',{name:'Confirm submission',exact:true}).click()
      await p.getByRole('heading',{name:'NOT PASSED',exact:true}).waitFor()
      assert.equal(await p.evaluate(state=>localStorage.getItem(`openaa-dmv:${state}:language`),state),'zh')
      assert.equal(await p.evaluate(state=>localStorage.getItem(`openaa-dmv:${state}:exam:last-score`),state),String(Math.round(100/ids.length)))
      await p.getByRole('button',{name:`Review ${ids.length-1} incorrect answers`,exact:true}).click()
      await p.getByText(`Answered 0/${ids.length-1}`,{exact:true}).waitFor()
      await p.getByRole('link',{name:'Practice',exact:true}).click()
      await p.getByRole('button',{name:'Sequential order',exact:true}).waitFor()
      await p.getByRole('link',{name:'Question bank',exact:true}).click()
      await p.getByText('Question bank mode',{exact:true}).waitFor()
      await p.getByRole('link',{name:'Incorrect answers',exact:true}).click()
      await p.getByText(/questions to review/).first().waitFor()
    }
    await p.setViewportSize({width:390,height:844})
    await p.goto(`${base}/en/ny/mock-test/`)
    await p.getByRole('button',{name:'Next unanswered (20)',exact:true}).waitFor()
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    await p.goto(`${base}/ny/mock-test/`)
    await p.getByText('答题进度 0/20',{exact:true}).waitFor()
    await p.waitForFunction(()=>document.documentElement.lang==='zh-CN')
    await en.close()
  })
  await check('all 57 public learning routes load on desktop and mobile without horizontal overflow', async () => {
    const routes = ['/', ...[...states, 'ny'].flatMap((slug) => ['', '/guide', '/questions', '/practice', '/mock-test', '/signs', '/wrong-questions'].map((suffix) => `/${slug}${suffix}`))]
    for (const width of [1280, 390]) {
      // Bounded parallel page reads; each page has isolated local learning records.
      for (let i = 0; i < routes.length; i += 4) {
        await Promise.all(routes.slice(i, i + 4).map(async (route) => {
          const p = await browser.newPage({ viewport: { width, height: 844 } }); recordErrors(p)
          const response = await p.goto(base + route)
          assert.equal(response.status(), 200, `${width} ${route}`)
          await p.waitForLoadState('networkidle')
          assert.ok((await p.locator('main').innerText()).length > 30, route)
          assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `horizontal overflow: ${width} ${route}`)
          await p.close()
        }))
      }
    }
  })
  assert.deepEqual(errors, [], 'browser runtime errors')
  console.log(`\n${checks} browser regression groups passed; no page errors.`)
  await context.close()
} finally { await browser.close() }
