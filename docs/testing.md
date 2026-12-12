# 测试指南

## 单元测试

```bash
npm run test:run
npm run test:coverage
```

测试位于 `tests/`，使用 Vitest + happy-dom。组件测试使用 `@vue/test-utils`。

### Mock uni API

大部分工具函数依赖 `uni` 全局对象，测试时用 `vi.stubGlobal` 注入最小实现：

```ts
import { afterEach, beforeEach, vi } from 'vitest'

const store = new Map<string, unknown>()

beforeEach(() => {
  vi.stubGlobal('uni', {
    getStorageSync: (key: string) => store.get(key),
    setStorageSync: (key: string, value: unknown) => store.set(key, value)
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})
```

### 测试 composable

使用 `@vue/test-utils` 挂载一个最小组件，让 `onMounted` 等生命周期正常执行：

```ts
import { mount } from '@vue/test-utils'
import { useCountdown } from '@/pages/components/countdown/useCountdown'

const wrapper = mount({
  setup() {
    return useCountdown()
  },
  template: '<view />'
})
```

## E2E

```bash
npm run test:e2e
```

默认访问 `http://localhost:5180`，需要先启动 H5 开发服务器：

```bash
npm run dev:h5
```

可用环境变量：

- `E2E_BASE_URL`：覆盖目标地址
- `CHROME_PATH`：指定 Chrome 可执行文件

## E2E（构建产物）

```bash
npm run test:e2e:ci
```

该命令会先构建 H5，再用 `vite preview` 启动静态服务并运行 E2E，适合 CI 或发布前验证。

## 小程序产物校验

```bash
npm run build:mp-weixin
npm run check:mp
```

`check:mp` 会检查：

- 主包/分包页面清单是否与 `src/pages.json` 一致
- `preloadRule`、`darkmode`、`themeLocation`、`lazyCodeLoading`
- 每个页面的 `.js` / `.json` / `.wxml` / `.wxss` 是否存在
- `usingComponents` 路径是否有效
- `app.wxss` 是否包含 `:root` 或通用选择器 `*`
- 页面/组件 JS 是否残留 `document` / `window`
- 主包和分包体积是否小于 2 MB

## 覆盖率

`npm run test:coverage` 使用 `@vitest/coverage-v8`，报告输出到 `coverage/`。当前没有强制阈值，新增核心逻辑时建议同步补测试。

覆盖率范围包含：

- `src/utils/**/*.ts`
- `src/components/use*.ts`
- `src/components/randomNumber/*.ts`
- `src/pages/components/**/use*.ts`

## 已覆盖的 composable

- `useToolGridDrag`：长按、排序、选择
- `useCountdown`：新增、删除、农历开关、日期选择
- `useTimeNow`：格式化、记录、复制
- `useSystemSettings`：主题、震动、备份提醒、诊断信息
