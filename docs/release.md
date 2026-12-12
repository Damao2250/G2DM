# 发布检查清单

## 1. 版本号

同步更新以下位置：

- `package.json` 的 `version`
- `manifest.json` 的 `versionName` / `versionCode`
- `README.md` 中的当前版本说明
- `CHANGELOG.md` 新增对应版本条目

## 2. 本地验证

```bash
npm run format:check
npm run knip
npm run lint
npm run type-check
npm run test:run
npm run test:coverage
npm run build:h5
npm run build:mp-weixin
npm run check:mp
npm run size
npm run check:config-sync
```

## 3. E2E

```bash
npm run test:e2e:ci
```

## 4. 真机检查

- H5：Chrome / Safari 各看一遍浅色和深色
- 微信小程序：微信开发者工具 + 真机预览
- 重点检查：首页搜索、工具跳转、系统设置、备份导出/导入、设置同步

## 5. 提交与打标签

```bash
git add .
git commit -m "chore: release v0.1.9"
git tag v0.1.9
git push origin main --tags
```

## 6. 发布

- H5：上传 `dist/build/h5/`
- 微信小程序：微信开发者工具导入 `dist/build/mp-weixin/`，上传体验版/正式版
