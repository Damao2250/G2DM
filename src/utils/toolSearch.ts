import type { ToolItem } from './defaultTools'
import { TOOL_SEARCH_INDEX } from './toolSearchIndex'

const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]/g, '')

/**
 * 读取预生成的搜索文本：标题 + 拼音全拼 + 拼音首字母 + 别名。
 * 索引由 scripts/generate-search-index.ts 生成，运行时不再依赖 pinyin-pro。
 */
export const buildToolSearchText = (tool: ToolItem): string => {
  return TOOL_SEARCH_INDEX[tool.url] ?? (tool.title || '').toLowerCase()
}

/**
 * 预构建 URL → 搜索文本的索引。
 */
export const buildToolSearchIndex = (tools: ToolItem[]): Map<string, string> => {
  return new Map(tools.map((tool) => [tool.url, buildToolSearchText(tool)]))
}

/**
 * 判断搜索文本是否匹配查询词。查询词会去掉空格和标点。
 */
export const matchesToolQuery = (searchText: string, query: string): boolean => {
  const normalizedQuery = normalize(query)

  if (!normalizedQuery) {
    return true
  }

  return searchText.includes(normalizedQuery)
}
