# 架构说明

## 技术栈

- uni-app 3
- Vue 3 + `<script setup>`
- Vite 5
- TypeScript
- SCSS
- wot-design-uni
- Vitest

## 目录结构

```text
src/
  components/          通用组件
    ui/                设计系统组件
    PageHeader.vue     页面头部
    ToolGrid.vue       工具卡片网格
  pages/               主包页面
  pkg-health/          健康分包
  pkg-device/          设备分包
  pkg-more/            脑洞工具分包
  styles/theme.scss    主题变量与全局样式
  utils/               工具函数
  App.vue
  main.ts
```

## 核心数据流

### 工具列表

1. `src/utils/defaultTools.ts` 定义默认工具。
2. `src/utils/toolsManager.ts` 读取本地配置，合并默认工具、顺序和显隐状态。
3. 首页通过 `getToolsList()` / `getVisibleTools()` 渲染。
4. 工具管理页保存顺序后写入 `STORAGE_KEYS.toolsConfig`。

### 搜索

1. `scripts/generate-search-index.ts` 在构建前生成 `src/utils/toolSearchIndex.ts`。
2. 索引包含标题、拼音全拼、拼音首字母和别名。
3. 首页用 `buildToolSearchIndex()` 建立 URL → 搜索文本映射。
4. 运行时不再依赖 `pinyin-pro`。

新增或修改工具后执行：

```bash
npm run generate:search-index
```

### 主题

1. `src/styles/theme.scss` 定义 `--app-*` CSS 变量。
2. `src/utils/theme.ts` 读取 `STORAGE_KEYS.themeMode`，跟随系统或手动指定。
3. 页面通过 `useTheme()` 获取 `themeClass`。
4. H5 通过 `document.documentElement.classList` 切换；小程序通过 `uni.onThemeChange` 和 `theme.json`。

### 反馈

1. `src/utils/feedback.ts` 提供 `toast` / `dialog` / `haptic`。
2. `src/utils/feedbackStore.ts` 保存 toast/dialog 状态。
3. 页面挂载 `<FeedbackHost />` 后使用自定义组件。
4. `src/utils/errorHandler.ts` 安装全局错误处理。

## 配置同步

- 根目录 `pages.json` 和 `manifest.json` 是主配置来源。
- `src/pages.json` 和 `src/manifest.json` 是派生副本。
- `scripts/config-sync.mjs` 负责同步，并在 `--check` 模式下检测漂移。
- 页面按路径字母序生成，首页固定第一，避免构建后顺序漂移。

```bash
npm run sync:config
npm run check:config-sync
```

## 分包

- `pkg-health`：BMI 计算器
- `pkg-device`：灵感罗盘
- `pkg-more`：更多工具

分包页面在根 `pages.json` 的 `subPackages` 中注册，并在 `vite.config.ts` 的 `UniPages({ subPackages: [...] })` 中声明扫描目录。

## 测试

```bash
npm run test:run
npm run test:coverage
```

测试位于 `tests/`，覆盖工具列表、搜索、主题、存储、反馈、农历等核心逻辑。

## 构建

```bash
npm run build:h5
npm run build:mp-weixin
```
