# 新增页面步骤

如果你要新增一个独立工具页面，建议按下面顺序操作。

### 1. 创建页面文件

在 `src/pages/components/` 下新建目录和页面文件，通常保持目录名和文件名一致，例如：

```text
src/pages/components/demoTool/demoTool.vue
```

推荐直接沿用现有页面结构，最小模板示例：

```vue
<template>
  <view class="container">
    <PageHeader title="🧪 示例工具" subtitle="页面描述" />

    <view class="page-content">
      <view class="card">
        <view class="section-title">示例内容</view>
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { getShareConfig } from '@/utils/useShare'

export default {
  ...getShareConfig({
    title: '示例工具 - DM工具箱',
    path: '/pages/components/demoTool/demoTool'
  })
}
</script>

<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background: #f5f7fa;
}
</style>
```

### 2. 注册页面路由

先在根目录 `pages.json` 里补上页面配置和导航标题：

```json
{
  "path": "pages/components/demoTool/demoTool",
  "style": {
    "navigationBarTitleText": "示例工具",
    "enablePullDownRefresh": false
  }
}
```

然后执行：

```bash
npm run sync:config
```

这样会自动更新 `src/pages.json` 里的派生页面清单。

如果是微信小程序分包页面，在这个项目里应当把页面注册到根目录 `pages.json` 的 `subPackages` 中；同时在 `pages.config.ts` 中补充分包根目录，并在 `vite.config.ts` 的 `UniPages({ subPackages: [...] })` 里加入对应源码目录。分包页面本身的样式统一写在页面内的 `<route>` 块中，实际页面清单由 `vite-plugin-uni-pages` 扫描生成。更完整的步骤见上面的“微信小程序分包”章节。

### 3. 接入首页工具列表

如果这个页面需要出现在首页和工具管理页，还要在 `src/utils/defaultTools.ts` 中新增一项：

```ts
{
  title: '示例工具',
  url: '/pages/components/demoTool/demoTool',
  icon: '🧪',
  visible: true
}
```

如果只是内部页面或设置页，不想出现在首页，可以只注册路由，不加到工具列表。

### 4. 复用项目公共能力

- 页面标题建议使用 `PageHeader`，保持视觉统一。
- 微信分享页建议接入 `getShareConfig()`。
- 通用样式优先复用 `src/styles/theme.scss` 中的类和变量。
- 需要本地持久化时，优先复用 `uni.setStorage` / `uni.getStorage` 的现有模式。

### 5. 只做内嵌组件时

如果功能不需要单独成为一个页面，而是像 `numberMerge` 里的演算模块一样仅在现有页面内切换，建议直接放到：

```text
src/components/<moduleName>/<moduleName>.vue
```

接入方式通常是：

- 在宿主页面中直接 `import` 组件并通过 `v-if` / `v-else-if` 控制显示。
- 通过事件（例如 `@back`）让内嵌组件把返回动作交回宿主页面处理。
- 这类组件不需要在 `pages.json` 注册，也不需要加入 `src/utils/defaultTools.ts`。

### 6. 自检

新增页面后，至少执行一次：

```bash
npm run sync:config
```

```bash
npm run type-check
```

```bash
npm run lint
```

```bash
npm run test:run
```

```bash
npm run test:e2e
```

E2E 需要先启动 H5 开发服务器，并确保本机有 Chrome。

工程规范检查：

```bash
npm run format:check
npm run knip
npm run size
```

- `format` / `format:check`：Prettier 格式化与检查
- `knip`：查找未使用的文件、导出和依赖
- `size`：检查 H5 / 小程序产物体积
- 提交信息使用 Conventional Commits，提交前会自动运行 lint-staged

新增或修改工具后，重新生成搜索索引：

```bash
npm run generate:search-index
```

如需查看测试覆盖率：

```bash
npm run test:coverage
```

如需验证构建链路，再执行：

```bash
npm run build:h5
```

更多文档：

- [设计系统](docs/design-system.md)
- [架构说明](docs/architecture.md)
- [更新日志](CHANGELOG.md)

### 7. 命名约定

- 页面路径建议使用 `src/pages/components/<目录名>/<文件名>.vue`。
- 微信小程序分包页面建议使用 `src/pkg-<分组>/<目录名>/<文件名>.vue`。
- `url` 一律使用 `/pages/components/...` 这种绝对页面路径。
- 分包页面的 `url` 使用 `/<subPackageRoot>/<目录名>/<文件名>` 这种绝对路径。
- 页面标题、分享标题、工具列表标题尽量保持一致，减少后期维护成本。
- 内嵌组件建议使用 `src/components/<目录名>/<文件名>.vue`，目录名与文件名保持一致，便于检索与迁移。
