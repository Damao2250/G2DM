import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'

const projectRoot = process.cwd()
const checkOnly = process.argv.includes('--check')

const pagesPath = path.join(projectRoot, 'pages.json')
const srcPagesPath = path.join(projectRoot, 'src/pages.json')
const manifestPath = path.join(projectRoot, 'manifest.json')
const srcManifestPath = path.join(projectRoot, 'src/manifest.json')
const homePagePath = 'pages/index/index'

const normalizeText = (text) => text.replace(/\r\n/g, '\n')
const formatJson = (value) => `${JSON.stringify(value, null, 2)}\n`

const sortKeys = (value) => {
  if (Array.isArray(value)) {
    return value.map(sortKeys)
  }

  if (value && typeof value === 'object') {
    return Object.keys(value)
      .sort()
      .reduce((result, key) => {
        result[key] = sortKeys(value[key])
        return result
      }, {})
  }

  return value
}

const stableStringify = (value) => JSON.stringify(sortKeys(value))

const readJson = async (filePath) => JSON.parse(await readFile(filePath, 'utf8'))

const buildSrcPagesConfig = (rootPagesConfig, currentSrcPagesConfig = {}) => {
  const currentSubPackages = currentSrcPagesConfig.subPackages ?? []
  const currentPages = currentSrcPagesConfig.pages ?? []
  const currentPageMap = new Map(currentPages.map((page) => [page.path, page]))
  const currentSubPageMap = new Map()

  for (const subPackage of currentSubPackages) {
    for (const page of subPackage.pages ?? []) {
      currentSubPageMap.set(`${subPackage.root}/${page.path}`, page)
    }
  }

  return {
    globalStyle: rootPagesConfig.globalStyle ?? {},
    easycom: rootPagesConfig.easycom ?? {},
    preloadRule: rootPagesConfig.preloadRule ?? {},
    subPackages: (rootPagesConfig.subPackages ?? []).map((subPackage) => {
      const currentPagesForRoot =
        currentSubPackages.find((item) => item.root === subPackage.root)?.pages ?? []
      const currentOrder = new Map(currentPagesForRoot.map((page, index) => [page.path, index]))
      const orderedPages = [...(subPackage.pages ?? [])].sort((left, right) => {
        const leftIndex = currentOrder.has(left.path)
          ? currentOrder.get(left.path)
          : Number.MAX_SAFE_INTEGER
        const rightIndex = currentOrder.has(right.path)
          ? currentOrder.get(right.path)
          : Number.MAX_SAFE_INTEGER
        return leftIndex - rightIndex
      })

      return {
        ...subPackage,
        pages: orderedPages.map((page) => {
          const currentPage = currentSubPageMap.get(`${subPackage.root}/${page.path}`)

          return {
            ...page,
            type: 'page',
            ...(currentPage?.style ? { style: currentPage.style } : {})
          }
        })
      }
    }),
    pages: [...(rootPagesConfig.pages ?? [])]
      .sort((left, right) => {
        if (left.path === homePagePath) return -1
        if (right.path === homePagePath) return 1
        return left.path.localeCompare(right.path)
      })
      .map((page, index) => {
        const currentPage = currentPageMap.get(page.path)

        return {
          path: page.path,
          type: page.path === homePagePath || index === 0 ? 'home' : 'page',
          ...(currentPage?.style ? { style: currentPage.style } : {})
        }
      })
  }
}

const syncPagesConfig = async () => {
  const rootPagesConfig = await readJson(pagesPath)
  let currentSrcPagesConfig = {}

  try {
    currentSrcPagesConfig = await readJson(srcPagesPath)
  } catch {
    currentSrcPagesConfig = {}
  }

  const expectedSrcPagesConfig = buildSrcPagesConfig(rootPagesConfig, currentSrcPagesConfig)
  const currentText = formatJson(currentSrcPagesConfig)
  const expectedText = formatJson(expectedSrcPagesConfig)

  if (stableStringify(currentSrcPagesConfig) === stableStringify(expectedSrcPagesConfig)) {
    return false
  }

  if (!checkOnly) {
    await writeFile(srcPagesPath, expectedText, 'utf8')
  }

  return true
}

const syncManifestConfig = async () => {
  const manifestText = normalizeText(await readFile(manifestPath, 'utf8'))
  const currentSrcManifestText = normalizeText(await readFile(srcManifestPath, 'utf8'))

  if (manifestText === currentSrcManifestText) {
    return false
  }

  if (!checkOnly) {
    await writeFile(srcManifestPath, manifestText, 'utf8')
  }

  return true
}

const pagesChanged = await syncPagesConfig()
const manifestChanged = await syncManifestConfig()
const changedFiles = [
  pagesChanged ? 'src/pages.json' : null,
  manifestChanged ? 'src/manifest.json' : null
].filter(Boolean)

if (checkOnly) {
  if (changedFiles.length > 0) {
    console.error(`Config drift detected: ${changedFiles.join(', ')}`)
    process.exitCode = 1
  } else {
    console.log('Config files are in sync.')
  }
} else if (changedFiles.length > 0) {
  console.log(`Synchronized ${changedFiles.join(', ')}`)
} else {
  console.log('Config files are already in sync.')
}
