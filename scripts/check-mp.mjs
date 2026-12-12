import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'

const ROOT = process.cwd()
const DIST = path.join(ROOT, 'dist/build/mp-weixin')
const SRC_PAGES = path.join(ROOT, 'src/pages.json')
const MANIFEST = path.join(ROOT, 'manifest.json')

const errors = []
const warnings = []
const checks = []

const pass = (message) => {
  checks.push(message)
  console.log(`✓ ${message}`)
}

const fail = (message) => {
  errors.push(message)
  console.error(`✗ ${message}`)
}

const warn = (message) => {
  warnings.push(message)
  console.warn(`! ${message}`)
}

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'))
const exists = (file) => fs.existsSync(file)

const assert = (condition, message) => {
  if (condition) {
    pass(message)
  } else {
    fail(message)
  }
}

const dirSize = (dir) => {
  let total = 0

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    total += entry.isDirectory() ? dirSize(full) : fs.statSync(full).size
  }

  return total
}

const formatSize = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`

const checkPageFiles = (route) => {
  const base = path.join(DIST, route)
  for (const ext of ['.js', '.json', '.wxml', '.wxss']) {
    if (!exists(`${base}${ext}`)) {
      fail(`缺少页面文件: ${route}${ext}`)
      return
    }
  }
  pass(`页面文件完整: ${route}`)
}

const checkUsingComponents = (jsonFile) => {
  const json = readJson(jsonFile)
  const using = json.usingComponents || {}
  const baseDir = path.dirname(jsonFile)

  for (const [name, target] of Object.entries(using)) {
    const resolved = path.resolve(baseDir, target)
    if (!exists(`${resolved}.json`) || !exists(`${resolved}.js`)) {
      fail(`组件路径无效: ${path.relative(DIST, jsonFile)} -> ${name} (${target})`)
    }
  }
}

const main = () => {
  if (!exists(DIST)) {
    fail('未找到 dist/build/mp-weixin，请先运行 npm run build:mp-weixin')
    process.exitCode = 1
    return
  }

  const appJson = readJson(path.join(DIST, 'app.json'))
  const srcPages = readJson(SRC_PAGES)
  const manifestText = fs.readFileSync(MANIFEST, 'utf8')
  const appids = [...manifestText.matchAll(/"appid"\s*:\s*"([^"]+)"/g)].map((match) => match[1])
  const mpAppid = appids[appids.length - 1]

  // 1. 页面清单
  const expectedMainPages = srcPages.pages.map((page) => page.path)
  assert(
    JSON.stringify(appJson.pages) === JSON.stringify(expectedMainPages),
    `主包页面与 src/pages.json 一致 (${appJson.pages.length} 个)`
  )

  // 2. 分包
  const expectedSubPackages = (srcPages.subPackages || []).map((sub) => ({
    root: sub.root,
    pages: (sub.pages || []).map((page) => page.path)
  }))
  assert(
    JSON.stringify(appJson.subPackages) === JSON.stringify(expectedSubPackages),
    `分包与 src/pages.json 一致 (${appJson.subPackages.length} 个)`
  )

  // 3. preloadRule
  assert(
    JSON.stringify(appJson.preloadRule) === JSON.stringify(srcPages.preloadRule),
    'preloadRule 与 src/pages.json 一致'
  )

  // 4. 暗黑模式
  assert(appJson.darkmode === true, 'app.json 已启用 darkmode')
  assert(appJson.themeLocation === 'theme.json', 'app.json 指向 theme.json')
  assert(appJson.lazyCodeLoading === 'requiredComponents', 'app.json 启用 lazyCodeLoading')

  const themeFile = path.join(DIST, 'theme.json')
  assert(exists(themeFile), 'theme.json 存在')
  if (exists(themeFile)) {
    const theme = readJson(themeFile)
    assert(Boolean(theme.light && theme.dark), 'theme.json 包含 light/dark')
  }

  // 5. 页面文件
  for (const route of appJson.pages) {
    checkPageFiles(route)
  }
  for (const sub of appJson.subPackages) {
    for (const page of sub.pages) {
      checkPageFiles(`${sub.root}/${page}`)
    }
  }

  // 6. usingComponents 路径
  const jsonFiles = []
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        walk(full)
      } else if (entry.name.endsWith('.json')) {
        jsonFiles.push(full)
      }
    }
  }
  walk(path.join(DIST, 'pages'))
  walk(path.join(DIST, 'components'))
  for (const sub of appJson.subPackages) {
    walk(path.join(DIST, sub.root))
  }
  for (const file of jsonFiles) {
    checkUsingComponents(file)
  }
  pass(`usingComponents 路径检查完成 (${jsonFiles.length} 个 json)`)

  // 7. WXSS 兼容性
  const appWxss = fs.readFileSync(path.join(DIST, 'app.wxss'), 'utf8')
  assert(!appWxss.includes(':root'), 'app.wxss 不含 :root')
  assert(!/\*\s*\{/.test(appWxss), 'app.wxss 不含通用选择器 *')

  // 8. 页面 JS 不包含浏览器 API
  const pageJs = []
  const collectJs = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        collectJs(full)
      } else if (entry.name.endsWith('.js')) {
        pageJs.push(full)
      }
    }
  }
  collectJs(path.join(DIST, 'pages'))
  collectJs(path.join(DIST, 'components'))
  for (const sub of appJson.subPackages) {
    collectJs(path.join(DIST, sub.root))
  }

  const browserApiFiles = pageJs.filter((file) => {
    const text = fs.readFileSync(file, 'utf8')
    return /\bdocument\.|\bwindow\./.test(text)
  })
  assert(
    browserApiFiles.length === 0,
    `页面/组件 JS 不含 document/window (${browserApiFiles.length} 个文件命中)`
  )
  if (browserApiFiles.length > 0) {
    for (const file of browserApiFiles.slice(0, 5)) {
      console.error(`  - ${path.relative(DIST, file)}`)
    }
  }

  // 9. 静态资源
  assert(exists(path.join(DIST, 'static/dm-logo.png')), 'static/dm-logo.png 存在')

  // 10. project.config.json
  const projectConfig = readJson(path.join(DIST, 'project.config.json'))
  assert(projectConfig.appid === mpAppid, 'project.config.json appid 与 manifest 一致')

  // 11. 体积
  const mainSize =
    dirSize(DIST) -
    dirSize(path.join(DIST, 'pkg-health')) -
    dirSize(path.join(DIST, 'pkg-device')) -
    dirSize(path.join(DIST, 'pkg-more'))
  const mainLimit = 2 * 1024 * 1024
  assert(mainSize < mainLimit, `主包体积 ${formatSize(mainSize)} < 2 MB`)
  for (const sub of appJson.subPackages) {
    const size = dirSize(path.join(DIST, sub.root))
    assert(size < mainLimit, `分包 ${sub.root} 体积 ${formatSize(size)} < 2 MB`)
  }

  // 12. 提示
  if (!exists(path.join(DIST, 'sitemap.json'))) {
    warn('未生成 sitemap.json，微信开发者工具可能提示，但不影响运行')
  }

  console.log(`\n${checks.length} 项通过，${warnings.length} 项提示，${errors.length} 项失败`)

  if (errors.length > 0) {
    process.exitCode = 1
  }
}

main()
