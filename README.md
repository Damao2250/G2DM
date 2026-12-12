# DM工具箱（G2DM）

DM工具箱（仓库名 G2DM）是一个基于 `uni-app 3 + Vue 3 + Vite + TypeScript` 的 H5 / 微信小程序工具箱应用，主打离线可用和轻交互体验。项目当前覆盖了金额转换、时间日期、设备信息、二维码、传感器、随机工具，以及若干组件化演算模块等多个日常场景。

当前 README 对应仓库状态为 `v0.1.9`。

## 项目定位

- 双端发布：支持 H5 和微信小程序。
- 工具统一管理：主工具入口统一注册在 `src/utils/defaultTools.ts`，首页和工具管理页自动同步；更多工具页由 `src/pkg-more/utils/moreTools.ts` 单独维护。
- 本地优先：大部分功能不依赖后端，用户设置和部分记录保存在本地存储。
- 以 TypeScript 为主：当前大多数页面已使用 `Vue 3 + <script setup lang="ts">`，少量历史页面仍保留 Options API 写法。

## 当前功能

### 实用工具

- 💰 金额转大写：数字金额与中文大写金额互转。
- 🔐 编码/转换：支持 Base64、Hex、URL 编解码和 MD5。
- ⏰ 当前时间：显示精确到毫秒的时间、时间戳和世界时间。
- 📱 设备信息：查看系统、屏幕、像素比等设备信息。
- 📲 二维码分享：输入文本生成二维码，支持扫描、复制、保存。
- 📏 单位转换：支持长度、重量、温度、面积、体积、存储等类别。
- 💵 折扣/优惠计算器：折扣、满减和费用分摊计算。
- 📅 倒数日：记录纪念日并计算已过时间、周年和进度。
- ⚖️ BMI 计算器：根据身高体重计算 BMI 和区间结果。

### 设备与系统能力

- 🌐 网络信息：查看网络状态和基础网络诊断信息。
- 🧭 灵感罗盘：结合罗盘和加速度数据展示方向与水平状态。
- ⚙️ 系统设置：清理缓存、重启应用、检查更新。
- 🛠️ 工具管理：调整首页工具顺序和显示/隐藏状态。
- 🪄 更多工具：进入脑洞试验区，集中体验 8 个脑洞工具。

### 脑洞实验工具

- 🖼️ 结果卡片工厂：把倒数、生日、决策和优惠结果导出成卡片图。
- 🔮 今日命运面板：把生日、当前时间、随机数和方向信息拼成一张今日运势面板。
- 🕰️ 时间胶囊：封存今天的时间、设备、网络和短句，到未来某天再打开。
- 🧭 方向彩蛋：根据朝向解锁不同房间，把设备放平还会出现小游戏。
- 🪓 反向决策器：通过逐轮淘汰候选项，帮助用户识别真正偏好的答案。
- ⏳ 拖延启动器：倒计时、口算和随机动作三连，用仪式感帮用户开工。
- 🧠 本地人格画像：基于本地使用记录、时段和偏好生成工具人格画像。
- 🚨 紧急演出模式：提供超大字板、临时二维码、闪屏 SOS 和简易摩斯电码。

### 随机与娱乐

- 🎲 随机数工具：随机数、抛硬币、掷骰子。
- 👨‍👩‍👧‍👦 亲戚计算器：查询复杂家庭称谓。
- 💑 配对缘分计算：娱乐向名字配对和分析。
- 🎴 随机决策助手：输入选项后随机帮你做选择。
- 🎂 生日/星座计算：查看年龄、星座、生肖等信息。

### 复合练习入口

- 📝 口算练习：四则运算练习入口，同时承载多个内嵌演算模块的切换。
- 🔢 矩阵演化器：在 4x4 网格中进行数值平移与归并推演。
- 🧱 围栏计算器：固定网格围合推演，支持智能陪练 / 双人模式、1-5 级难度和结果判定。
- 🌐 地势演算器：19x19 连通地势推演，支持智能陪练 / 双人模式、1-5 级难度、结果汇总与 1 级入门指引。

## 技术栈

- `uni-app` 3
- `Vue` 3
- `TypeScript` 5
- `Vite` 5
- `Sass`
- `dayjs`
- `relationship.js`
- `weapp-qrcode`
- `wot-design-uni`

## 核心实现

- 工具清单统一维护在 `src/utils/defaultTools.ts`，新增主工具后首页和工具管理页会自动同步。
- 更多工具页的数据集中维护在 `src/pkg-more/utils/moreTools.ts`。
- 工具顺序和显隐状态由 `src/utils/toolsManager.ts` 管理，并通过本地存储持久化。
- 首页搜索由 `src/utils/toolSearch.ts` 提供，支持标题、拼音全拼、拼音首字母和别名；搜索无结果时会展示推荐工具。
- 首页工具卡片支持长按拖动排序，拖到屏幕上下边缘会自动滚动。
- 设计系统预览页位于 `pkg-more` 分包，避免占用主包体积。
- H5 支持 PWA：`public/manifest.webmanifest` + `public/sw.js`，构建后由 `scripts/copy-pwa-assets.mjs` 复制到输出目录。
- 数据管理页：查看本地存储占用，支持单项清理和清空全部。
- 诊断信息：系统设置 → 关于 → 诊断信息，查看最近 20 条错误记录。
- 本地存储带 schema 版本，启动时自动执行迁移。
- 设置同步：通过二维码在设备间同步工具顺序、显隐、主题和震动设置。
- 本地工具使用记录由 `src/utils/toolUsage.ts` 管理，供本地人格画像等功能复用。
- 页面分享能力统一封装在 `src/utils/useShare.ts`，便于微信小程序场景复用。
- 项目内所有时间获取与时间计算统一通过 `src/utils/dayjs.ts` 复用 `dayjs` 封装。
- 页面全局风格和通用样式集中在 `src/styles/theme.scss`。
- `vite-plugin-uni-pages` 与 `pages.config.ts`、`src/pages.json` 配合生成页面配置，`src/pages.json` 属于派生配置文件。
- 微信小程序分包使用 `uni-app` 标准 `subPackages` 机制：根目录 `pages.json` 负责注册主包/分包页面，分包页面样式以页面内 `<route>` 为单一来源，并由 `vite-plugin-uni-pages` 扫描分包目录生成实际页面清单。
- `vite.config.ts` 中通过 `UniPages({ subPackages: [...] })` 声明需要扫描的分包目录；`pages.config.ts` 中声明分包根目录元信息。
- `manifest.json` / `src/manifest.json` 当前已为微信小程序启用 `lazyCodeLoading: "requiredComponents"` 和 `optimization.subPackages`。
- `src/pages/components/numberMerge/numberMerge.vue` 目前是一个复合入口页，口算练习与多个内嵌演算模块在同页内切换。
- `src/components/matrixEvolver/`、`src/components/fenceCalculator/`、`src/components/terrainAnalyzer/` 这类目录用于承载仅在入口页中复用的组件模块，无需额外注册独立页面。
- 当前已落地的微信小程序分包有：
  - `pkg-health`：`BMI计算器`
  - `pkg-device`：`灵感罗盘`
  - `pkg-more`：`更多工具`

## 设计系统

通用 UI 组件位于 `src/components/ui/`：

- `AppButton`：`primary` / `secondary` / `ghost` / `danger` / `success`，支持 `sm` / `md` / `lg`、`block`、`pill`、`iconOnly`、`loading`、`icon`。
- `AppInput`：支持 `clearable`、`prefixIcon`、`suffix` 插槽、`textAlign`、`disabled`。
- `AppTextarea`：支持 `maxlength`、`autoHeight`、`minHeight`。
- `AppCard`：`default` / `muted` / `flat`，支持 `padding`。

主题变量集中在 `src/styles/theme.scss`，通过 `--app-*` CSS 变量支持浅色/深色模式。页面统一使用 `useTheme()` 注入 `themeClass`，不要硬编码颜色。

设计系统预览页：`/pkg-more/designSystem/designSystem`，可从「系统设置 → 开发者 → 设计系统」进入。

## 统一反馈

页面不要直接调用 `uni.showToast` / `uni.showModal`，统一使用 `src/utils/feedback.ts`：

- `toast.success(title)` / `toast.error(title)` / `toast.info(title)`：成功、失败、普通提示，成功和失败会自动触发轻/中震动。
- `toast.loading(title)` / `toast.hide()`：加载提示。
- `dialog.confirm({ title, content })`：返回 `Promise<boolean>`，替代回调式 `uni.showModal`。
- `dialog.alert({ title, content })`：只有确认按钮的提示框。
- `haptic.light()` / `haptic.medium()`：统一震动反馈。

页面模板末尾需要挂载 `<FeedbackHost />`，用于渲染自定义的 iOS 风格 toast 和 dialog：

- `src/components/ui/AppToast.vue`
- `src/components/ui/AppDialog.vue`
- `src/components/ui/FeedbackHost.vue`

全局错误处理在 `src/utils/errorHandler.ts`，由 `src/main.ts` 安装：

- Vue `app.config.errorHandler`
- `uni.onError`

```ts
import { dialog, toast } from '@/utils/feedback'

toast.success('已保存')
const confirmed = await dialog.confirm({ title: '确认删除', content: '删除后不可恢复' })
```

## 微信小程序分包

项目当前采用的是 `uni-app` 标准分包机制，而不是自定义路由拆分。也就是说：

- 主包页面仍放在根目录 `pages.json` 的 `pages` 中。
- 分包页面放在根目录 `pages.json` 的 `subPackages` 中，当前只注册 `path`，不在这里重复写 `style`。
- 分包页面的实际源码目录需要额外在 `vite.config.ts` 的 `UniPages({ subPackages: [...] })` 中声明，供 `vite-plugin-uni-pages` 扫描。
- 页面级导航栏等样式统一写在分包页面自身的 `<route>` 块中，作为单一来源。

当前项目的分包入口页对应关系如下：

- `pkg-health` -> `src/pkg-health/bmiCalculator/bmiCalculator.vue`
- `pkg-device` -> `src/pkg-device/compass/compass.vue`
- `pkg-more` -> `src/pkg-more/moreTools/moreTools.vue`

相关文件分工如下：

- 根目录 `pages.json`：声明主包 `pages` 与分包 `subPackages`，负责页面注册
- `pages.config.ts`：声明分包根目录
- `vite.config.ts`：让 `vite-plugin-uni-pages` 扫描 `src/pkg-*` 目录
- 分包页面 `.vue`：通过 `<route>` 定义页面样式，通过 `getShareConfig()` 定义分享路径
- `src/pages.json`：派生页面配置，可能包含由扫描或 `<route>` 合并得到的页面 `style`，不建议手动编辑
- `manifest.json` / `src/manifest.json`：平台配置与派生副本，包含微信小程序分包优化与组件按需注入相关设置
- `src/utils/defaultTools.ts`：配置首页与工具管理页跳转地址
- `src/pkg-more/utils/moreTools.ts`：配置更多工具页卡片清单
- `scripts/config-sync.mjs`：同步根配置到 `src/pages.json` 与 `src/manifest.json`

### 分包页面使用方法

如果你要新增一个微信小程序分包页面，建议按下面顺序操作。

1. 在 `src/` 下创建分包目录，例如 `src/pkg-tools/demoTool/demoTool.vue`。
2. 在页面里增加 `<route>` 块定义标题和页面样式。
3. 在页面的 `getShareConfig()` 中使用分包路径，例如 `/pkg-tools/demoTool/demoTool`。
4. 在根目录 `pages.json` 的 `subPackages` 中注册：

```json
{
  "root": "pkg-tools",
  "pages": [
    {
      "path": "demoTool/demoTool"
    }
  ]
}
```

5. 在 `pages.config.ts` 中补充分包根目录：

```ts
subPackages: [
  {
    root: 'pkg-tools',
    pages: []
  }
]
```

6. 在 `vite.config.ts` 中把源码目录加入扫描：

```ts
UniPages({
  subPackages: ['src/pkg-tools']
})
```

7. 如果页面需要出现在首页或工具管理页，再修改 `src/utils/defaultTools.ts`，将 `url` 指向 `/pkg-tools/demoTool/demoTool`。
8. 最后执行：

```bash
npm run sync:config
npm run type-check
npm run build:mp-weixin
```

这样可以同时验证：

- 根配置与 `src/pages.json` 的派生内容是否一致
- 页面类型与跳转类型是否正确
- 微信小程序构建产物中是否真正生成了 `subPackages`

## 目录结构

以下为当前主要目录结构，省略未接入页面的预留目录和构建产物：

```text
G2DM/
├── src/
│   ├── App.vue
│   ├── main.ts
│   ├── manifest.json
│   ├── pages.json
│   ├── theme.json
│   ├── pages/
│   │   ├── index/
│   │   └── components/
│   │       ├── base64Conver/
│   │       ├── birthdayCalculator/
│   │       ├── convertCurrency/
│   │       ├── countdown/
│   │       ├── dataManager/
│   │       ├── deviceInfo/
│   │       ├── discountCalculator/
│   │       ├── matchCalculator/
│   │       ├── networkInfo/
│   │       ├── numberMerge/
│   │       ├── qrcodeShare/
│   │       ├── randomDecider/
│   │       ├── randomNumber/
│   │       ├── relativeCalculator/
│   │       ├── settingsSync/
│   │       ├── systemSettings/
│   │       ├── timeNow/
│   │       ├── toolsManager/
│   │       └── unitConvert/
│   ├── pkg-device/
│   │   └── compass/
│   ├── pkg-health/
│   │   └── bmiCalculator/
│   ├── pkg-more/
│   │   ├── designSystem/
│   │   ├── moreTools/
│   │   ├── resultCardFactory/
│   │   ├── destinyPanel/
│   │   ├── timeCapsule/
│   │   ├── directionEasterEgg/
│   │   ├── reverseDecider/
│   │   ├── procrastinationStarter/
│   │   ├── localPersona/
│   │   ├── emergencyShow/
│   │   └── utils/
│   ├── components/
│   │   ├── PageHeader.vue
│   │   ├── ToolGrid.vue
│   │   ├── useToolGridDrag.ts
│   │   ├── Onboarding.vue
│   │   ├── InstallPrompt.vue
│   │   ├── ui/
│   │   ├── randomNumber/
│   │   ├── base64Conver/
│   │   ├── matrixEvolver/
│   │   ├── fenceCalculator/
│   │   └── terrainAnalyzer/
│   ├── styles/
│   │   └── theme.scss
│   ├── static/
│   ├── types/
│   ├── utils/
│   ├── uni.scss
│   └── shims-uni.d.ts
├── components.d.ts
├── manifest.json
├── pages.config.ts
├── pages.json
├── scripts/
│   ├── config-sync.mjs
│   ├── copy-pwa-assets.mjs
│   ├── e2e.mjs
│   └── generate-search-index.ts
├── tests/
├── docs/
├── uni-pages.d.ts
├── vite.config.ts
├── tsconfig.json
└── README.md
```

## 环境要求

- Node.js >= 18
- npm >= 7

## 快速开始

### 安装依赖

```bash
npm install
```

如果依赖解析冲突，可以使用：

```bash
npm install --legacy-peer-deps
```

### 开发

```bash
npm run dev:h5
```

```bash
npm run dev:mp
```

```bash
npm run dev:app
```

### 构建

```bash
npm run build:h5
```

```bash
npm run build:mp
```

```bash
npm run build:app
```

### 类型检查

```bash
npm run type-check
```

### 配置同步

在修改根目录 `pages.json` 或 `manifest.json` 后，执行：

```bash
npm run sync:config
```

如果只想检查根目录配置和 `src/` 副本是否漂移，执行：

```bash
npm run check:config-sync
```

## 构建输出

- H5: `dist/build/h5/`
- 微信小程序开发目录: `dist/dev/mp-weixin/`
- 微信小程序生产目录: `dist/build/mp-weixin/`

## 开发建议

- 推荐使用 VS Code 或 HBuilderX。
- 微信小程序调试建议配合微信开发者工具。
- 建议安装 `Volar`、`ESLint`、`Prettier`、`uni-helper` 等插件。

## 新增页面步骤

新增工具页、分包页或内嵌组件的完整步骤见 [docs/adding-pages.md](docs/adding-pages.md)。

## 测试与工程规范

```bash
npm run format:check
npm run knip
npm run lint
npm run type-check
npm run test:run
npm run test:coverage
npm run test:e2e
npm run test:e2e:ci
npm run build:mp-weixin
npm run check:mp
npm run size
```

- 单元测试位于 `tests/`，使用 Vitest + happy-dom
- `test:e2e` 需要先启动 H5 开发服务器
- `test:e2e:ci` 会构建 H5、启动 `vite preview` 并运行 E2E
- `check:mp` 校验小程序产物：页面/分包/preloadRule/组件路径/暗黑配置/体积/浏览器 API 残留
- 详细说明见 [docs/testing.md](docs/testing.md)
- 发布清单见 [docs/release.md](docs/release.md)

## 维护说明

- 根目录 `pages.json` 与 `manifest.json` 作为主配置来源。
- `src/pages.json` 与 `src/manifest.json` 都是派生副本，不建议手动编辑。
- `src/pages.json` 当前可能包含由分包页面 `<route>` 合并得到的 `style`，这属于工具链产物，不应再回写到根目录 `pages.json` 的分包页面注册项里。
- 分包目录的扫描入口由 `vite.config.ts` 控制，新增 `src/pkg-*` 目录后不要漏改 `UniPages({ subPackages: [...] })`。
- 分包页面样式统一使用页面内的 `<route>` 块，根目录 `pages.json` 只负责注册页面路径。
- 微信小程序当前启用了 `lazyCodeLoading: "requiredComponents"`，如调整组件注册策略或平台配置，请同步检查 `manifest.json` 与 `src/manifest.json`。
- 修改配置后用 `npm run sync:config` 更新 `src/manifest.json` 和 `src/pages.json` 的派生内容。
- `npm run check:config-sync` 可用于 CI 或提交前检查配置漂移。
- 本仓库当前采用 `MIT` License，详见根目录 [LICENSE](./LICENSE)。
