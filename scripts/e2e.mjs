import { chromium } from 'playwright-core'

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:5180'
const EXECUTABLE =
  process.env.CHROME_PATH ||
  (process.platform === 'win32'
    ? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
    : '/usr/bin/google-chrome')

const results = []

const closeBrowser = async (browser) => {
  const browserProcess = browser.process?.()

  await Promise.race([
    browser.close().catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, 5000))
  ])

  try {
    browserProcess?.kill('SIGKILL')
  } catch {
    // 浏览器进程可能已经退出
  }
}

const assert = (condition, message) => {
  if (condition) {
    results.push({ ok: true, message })
    console.log(`✓ ${message}`)
    return
  }

  results.push({ ok: false, message })
  console.error(`✗ ${message}`)
}

const dismissOnboarding = async (page) => {
  const onboarding = page.locator('.onboarding')
  if ((await onboarding.count()) > 0) {
    await page.locator('.onboarding__skip').click({ force: true })
    await page.waitForTimeout(300)
  }
}

const openHome = async (page) => {
  await page.goto(`${BASE_URL}/#/pages/index/index`, {
    waitUntil: 'domcontentloaded',
    timeout: 30000
  })
  await page.waitForSelector('.search-box', { timeout: 30000 })
  await page.waitForTimeout(800)
  await dismissOnboarding(page)
}

const run = async () => {
  try {
    const response = await fetch(BASE_URL)
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
  } catch {
    console.error(`无法访问 ${BASE_URL}，请先运行 npm run dev:h5`)
    process.exitCode = 1
    return
  }

  const browser = await chromium.launch({ executablePath: EXECUTABLE, headless: true })
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    colorScheme: 'light',
    isMobile: true,
    hasTouch: true
  })
  const page = await context.newPage()

  // 1. 首页
  await openHome(page)
  assert((await page.locator('body').innerText()).includes('工具箱'), '首页加载成功')

  // 2. 拼音搜索
  const input = page.locator('.search-box input').first()
  await input.fill('je')
  await page.waitForTimeout(400)
  assert(
    (await page.locator('.tools-grid').innerText()).includes('金额转大写'),
    '拼音搜索 je 命中金额转大写'
  )

  // 3. 无结果推荐
  await input.fill('zzzzzz')
  await page.waitForTimeout(400)
  assert(
    (await page.locator('.empty-state').innerText()).includes('试试这些'),
    '搜索无结果时展示推荐工具'
  )

  // 4. 进入工具并返回
  await input.fill('')
  await page.waitForTimeout(300)
  await page.locator('.tool-item').filter({ hasText: '当前时间' }).first().click()
  await page.waitForSelector('.time-card', { timeout: 15000 })
  assert((await page.locator('body').innerText()).includes('当前时间'), '进入当前时间页面')

  await page.locator('.header-back').click()
  await page.waitForSelector('.search-box', { timeout: 15000 })
  assert(true, '返回首页')

  // 4.1 随机数工具（验证拆分后的三个面板）
  await input.fill('随机数')
  await page.waitForTimeout(400)
  await page.locator('.tool-item').filter({ hasText: '随机数工具' }).first().click()
  await page.waitForSelector('.random-number-card', { timeout: 15000 })
  const randomText = await page.locator('body').innerText()
  assert(
    randomText.includes('幸运数字') &&
      randomText.includes('抛硬币') &&
      randomText.includes('掷骰子'),
    '随机数工具三个面板加载成功'
  )
  await page.locator('.header-back').click()
  await page.waitForSelector('.search-box', { timeout: 15000 })

  // 4.2 幸运日（验证 useCountdown 拆分）
  await input.fill('幸运日')
  await page.waitForTimeout(400)
  await page.locator('.tool-item').filter({ hasText: '幸运日' }).first().click()
  await page.waitForSelector('.add-section', { timeout: 15000 })
  assert((await page.locator('body').innerText()).includes('添加新幸运日'), '幸运日页面加载成功')
  await page.locator('.header-back').click()
  await page.waitForSelector('.search-box', { timeout: 15000 })

  // 5. 系统设置
  await page.locator('.home-action').click()
  await page.waitForSelector('.group', { timeout: 15000 })
  const settingsText = await page.locator('body').innerText()
  assert(settingsText.includes('数据管理'), '系统设置包含数据管理')
  assert(settingsText.includes('设置同步'), '系统设置包含设置同步')

  // 6. 数据管理
  await page.locator('.row').filter({ hasText: '数据管理' }).first().click()
  await page.waitForSelector('.container', { timeout: 15000 })
  assert((await page.locator('body').innerText()).includes('数据管理'), '数据管理页加载成功')
  await page.locator('.header-back').click()
  await page.waitForSelector('.group', { timeout: 15000 })

  // 7. 设置同步
  await page.locator('.row').filter({ hasText: '设置同步' }).first().click()
  await page.waitForSelector('.container', { timeout: 15000 })
  assert((await page.locator('body').innerText()).includes('生成同步二维码'), '设置同步页加载成功')

  await context.close()

  // 8. 深色模式
  const darkContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    colorScheme: 'dark',
    isMobile: true,
    hasTouch: true
  })
  const darkPage = await darkContext.newPage()
  await openHome(darkPage)
  const htmlClass = await darkPage.evaluate(() => document.documentElement.className)
  assert(htmlClass.includes('theme-dark'), '深色模式应用 theme-dark')
  await darkContext.close()

  await closeBrowser(browser)

  const failed = results.filter((result) => !result.ok).length
  console.log(`\n${results.length - failed}/${results.length} checks passed`)

  process.exit(failed > 0 ? 1 : 0)
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
