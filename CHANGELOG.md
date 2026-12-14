# Changelog

## 0.1.9

### 新增

- 设计系统组件：`AppButton`、`AppInput`、`AppCard`、`AppTextarea`、`AppToast`、`AppDialog`、`FeedbackHost`
- 设计系统预览页：系统设置 → 开发者 → 设计系统
- 首页搜索支持标题、拼音全拼、拼音首字母和别名
- 首页搜索无结果时展示推荐工具
- 首页工具卡片长按拖动排序，拖到屏幕边缘自动滚动
- 首次启动引导
- 首页搜索历史
- 系统设置新增震动反馈开关
- PWA manifest、service worker 和安装提示
- 备份导入 schema 校验
- 数据管理页：查看和清理本地数据
- 设置同步：通过二维码同步工具顺序和偏好
- 设计系统组件测试：AppButton / AppInput / AppCard / AppTextarea
- Playwright E2E 冒烟测试：首页、搜索、工具跳转、设置、深色模式
- Prettier 格式化与 `format:check`
- commitlint + husky + lint-staged
- knip 未使用文件/导出检查
- size-limit 产物体积预算
- CI 增加格式检查、knip、H5 构建和体积检查
- 清理全部 `@typescript-eslint/no-explicit-any` 警告，lint 达到 0 error / 0 warning
- 统一反馈层：`toast` / `dialog` / `loading` / `haptic`
- 全局错误处理：Vue `app.config.errorHandler` + `uni.onError`

### 优化

- 统一品牌为「DM工具箱」，版本号统一为 0.1.9
- 农历统一使用数字月份（一月、十一月、十二月）
- 预生成拼音索引，移除运行时 `pinyin-pro`，主包体积减少约 300KB
- 设计系统预览页移到 `pkg-more` 分包
- 主包体积从 1.6MB 降到约 1.4MB
- 清理大量旧样式和死代码
- 仅保留 H5 + 微信小程序：移除 10 个未使用平台依赖、28 个平台脚本和 5 个 manifest 平台配置
- 拆分超大 SFC：随机数工具拆为三个面板，ToolGrid 拖拽逻辑抽为 composable，timeNow / countdown / systemSettings 逻辑抽为 composable
- 简化 motionSensor 的多平台 fallback，反馈层移除原生 toast/dialog 回退
- 反馈层在开发环境检测未挂载 FeedbackHost 时输出警告
- 拆分 `useSystemSettings`：备份逻辑移到 `useBackup`
- 拆分 `DiceRollPanel`：骰子六面抽到 `DiceFace`
- 补全可访问性：`lang="zh-CN"`、工具卡片/设置行/分段控件/滑块/农历开关的 role 和 aria 属性
- 精简 `env/.env.*`，开发端口固定为 5180
- 删除 `pages.json` 中空的 `tabBar` 和 `uniIdRouter`
- 移除未使用的 ToolItem.icon、MoreToolIdeaItem.icon、logo.png、withLoading、getToolGradient、haptic.heavy 等死代码
- 「新增页面步骤」从 README 移到 docs/adding-pages.md
- 配置同步脚本支持页面排序，避免构建后漂移
- 测试从 6 个增加到 120 个
- 新增 composable 测试：useToolGridDrag / useCountdown / useTimeNow / useSystemSettings
- 新增诊断日志：最近 20 条错误，系统设置 → 关于 → 诊断信息
- 新增本地存储 schema 版本与迁移入口
- 新增 `npm run test:e2e:ci`：构建 H5 + vite preview + E2E
- 新增微信小程序 `preloadRule`，首页预加载 pkg-more
- 新增 `docs/testing.md` 和 `docs/release.md`
- 新增 `npm run check:mp`：校验小程序页面/分包/preloadRule/组件路径/暗黑配置/体积/浏览器 API 残留
- 新增 `src/sitemap.json`，消除微信开发者工具提示
- 小程序产物校验覆盖 50 项：页面/分包/preloadRule/组件路径/暗黑配置/体积/浏览器 API 残留
- 水平仪 `aspect-ratio` 增加 `padding-bottom` 兼容回退
- 小程序自定义导航栏改用真实状态栏高度（`getSystemInfoSync().statusBarHeight`），修复刘海屏上所有页面标题贴顶、与状态栏拥挤的问题；首页同步调整顶部留白

### 修复

- 深色模式下时间卡片仍为浅色
- 时间格式选择器样式丢失
- 设备信息版本号显示 1.0.0
- 禁用按钮文字发黑
- 二维码深色模式可扫描
- 小程序端复制内容时系统提示与自定义 toast 重复弹出（设备信息、当前时间、随机数、Base64、金额转大写、二维码分享、网络信息、单位换算、命运面板、紧急演出、结果卡片、反向决策器等）
- 二维码生成、结果卡片生成的成功提示被 `finally` 中的 `toast.hide()` 立即隐藏
- 设计系统预览页重复挂载 `FeedbackHost`，导致 toast / dialog 渲染两次
- 首页手动切换深色模式后背景色不变（背景原来只跟随系统主题；现在由首页根容器按应用内主题绘制，并加内联背景兜底，不依赖 WXSS 刷新）
- 首页长按拖动排序时页面跟着手指滚动、无法调整卡片位置：首页改为 `scroll-view` 容器，拖动时关闭 `scroll-y` 锁住滚动；自动滚动改为通过 `scroll-top` 驱动并降速（边缘 64px、最大 10px/帧），手指未移动时不触发；H5 修复 `preventDefault` 因事件无 `cancelable` 而失效的问题；自动滚动未生效或到达边界时自动停止并校正滚动位置
