# 设计系统

## 组件

通用组件位于 `src/components/ui/`。

### AppButton

| 属性       | 类型                                                     | 默认值    | 说明                         |
| ---------- | -------------------------------------------------------- | --------- | ---------------------------- |
| `variant`  | `primary` / `secondary` / `ghost` / `danger` / `success` | `primary` | 视觉变体                     |
| `size`     | `sm` / `md` / `lg`                                       | `md`      | 尺寸                         |
| `block`    | `boolean`                                                | `false`   | 通栏                         |
| `pill`     | `boolean`                                                | `false`   | 胶囊圆角                     |
| `disabled` | `boolean`                                                | `false`   | 禁用                         |
| `loading`  | `boolean`                                                | `false`   | 加载中                       |
| `icon`     | `string`                                                 | `''`      | wot-design-uni 图标名        |
| `iconSize` | `string`                                                 | `32rpx`   | 图标尺寸                     |
| `iconOnly` | `boolean`                                                | `false`   | 只显示图标                   |
| `label`    | `string`                                                 | `''`      | 无障碍标签，图标按钮建议填写 |

### AppInput

| 属性            | 类型                                                                          | 默认值  | 说明             |
| --------------- | ----------------------------------------------------------------------------- | ------- | ---------------- |
| `modelValue`    | `string \| number`                                                            | `''`    | 绑定值           |
| `placeholder`   | `string`                                                                      | `''`    | 占位文本         |
| `type`          | `text` / `number` / `digit` / `idcard` / `tel` / `safe-password` / `nickname` | `text`  | 输入类型         |
| `disabled`      | `boolean`                                                                     | `false` | 禁用             |
| `maxlength`     | `number`                                                                      | `140`   | 最大长度         |
| `clearable`     | `boolean`                                                                     | `false` | 显示清空按钮     |
| `prefixIcon`    | `string`                                                                      | `''`    | 前缀图标         |
| `textAlign`     | `left` / `center` / `right`                                                   | `left`  | 文本对齐         |
| `cursorSpacing` | `number`                                                                      | `20`    | 键盘与输入框距离 |

支持 `suffix` 插槽。

### AppTextarea

| 属性            | 类型      | 默认值   | 说明             |
| --------------- | --------- | -------- | ---------------- |
| `modelValue`    | `string`  | `''`     | 绑定值           |
| `placeholder`   | `string`  | `''`     | 占位文本         |
| `disabled`      | `boolean` | `false`  | 禁用             |
| `maxlength`     | `number`  | `1000`   | 最大长度         |
| `autoHeight`    | `boolean` | `false`  | 自动高度         |
| `minHeight`     | `string`  | `200rpx` | 最小高度         |
| `cursorSpacing` | `number`  | `20`     | 键盘与输入框距离 |

### AppCard

| 属性      | 类型                         | 默认值    | 说明     |
| --------- | ---------------------------- | --------- | -------- |
| `variant` | `default` / `muted` / `flat` | `default` | 视觉变体 |
| `padding` | `none` / `sm` / `md` / `lg`  | `md`      | 内边距   |

### AppToast / AppDialog / FeedbackHost

页面模板末尾挂载 `<FeedbackHost />`，用于渲染自定义 toast 和 dialog。

- `AppToast`：成功、失败、普通提示、加载中。
- `AppDialog`：确认框、提示框，支持暗黑模式。
- `FeedbackHost`：把 `feedbackStore` 的状态渲染成 UI。

## 主题

主题变量集中在 `src/styles/theme.scss`，通过 `--app-*` CSS 变量支持浅色/深色模式。

常用变量：

- `$app-bg-primary`
- `$app-surface`
- `$app-surface-muted`
- `$app-border`
- `$app-text-primary` / `$app-text-secondary` / `$app-text-tertiary`
- `$app-primary-color` / `$app-primary-dark`
- `$app-success-color` / `$app-warning-color` / `$app-danger-color`
- `$app-radius-sm` / `$app-radius-md` / `$app-radius-lg` / `$app-radius-xl` / `$app-radius-full`
- `$app-shadow-soft` / `$app-shadow-card` / `$app-shadow-hard-sm`

页面统一使用 `useTheme()` 注入 `themeClass`，不要硬编码颜色。

## 反馈

页面不要直接调用 `uni.showToast` / `uni.showModal`，统一使用 `src/utils/feedback.ts`：

```ts
import { dialog, haptic, toast } from '@/utils/feedback'

toast.success('已保存')
toast.error('保存失败')
toast.info('提示')
toast.loading('生成中...')
toast.hide()

const confirmed = await dialog.confirm({
  title: '确认删除',
  content: '删除后不可恢复'
})

await dialog.alert({ title: '提示', content: '...' })
haptic.light()
```

成功和失败会自动触发轻/中震动，可在系统设置里关闭。

## 预览

设计系统预览页：`/pkg-more/designSystem/designSystem`

入口：系统设置 → 开发者 → 设计系统。
