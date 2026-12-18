# Gles Expressive · `@gles/m3e`

纯 CSS 优先、按需 JS 增强的 **Material 3 Expressive Web 组件库**，附带完整的规范文档与演示站。

全部设计令牌从 **Compose Material 3 1.5.0 stable** 源码与 **m3.material.io** 当前规范逐项提取并锁定，覆盖 36 个官方组件目录、9 项基础规范与淘汰组件迁移路径。

## 特性

- **规范对齐**：48 个颜色角色 × 6 套方案（light/dark × standard/medium/high）、30 个字体样式（15 基线 + 15 Emphasized）、35 个 MaterialShapes、6 档高度、12 组官方 Web 动效曲线与 5 种状态层。
- **36 个组件族全覆盖**：包含官方目录中的全部组件及其 M3E 新规格；淘汰组件独立放在 `legacy.css` 中，不污染核心样式。
- **CSS 先行 + 行为增强**：视觉与动效由 CSS 层完成；菜单、对话框、底部/侧边面板、日期/时间选择器、滑块、Snackbar、Tabs、轮播等复杂交互通过 `data-m3e` 行为自动初始化，无需框架。
- **零运行时依赖**：组件库无第三方运行时依赖；字体随包分发，无需外部网络。
- **可校验**：`npm run verify` 自动校验官方令牌锁、令牌 CSS 一致性、36 组件覆盖、CSS 卫生（禁止硬编码颜色与物理 RTL 属性）、关键尺寸、类型检查与构建；对比度报告 6 套方案 × 24 对语义配对全部通过（144/144）。
- **完整文档站**：Vue 3 + Vite + TypeScript 构建，包含首页、9 个基础规范页、36 个组件页、迁移指南与规范溯源页；支持浅色/深色、对比度、Expressive/Standard 动效、RTL、减弱动效与移动端布局。

## 快速开始

要求 Node.js ≥ 20.19（建议 22 LTS 或更新版本）。

```bash
# 安装依赖
npm install

# 构建组件库并启动文档站（http://localhost:5173）
npm run dev

# 构建组件库（CSS + JS + 类型 + 字体）与文档站
npm run build

# 全量校验（令牌锁 / 对比度 / 类型 / 构建）
npm run verify
```

## 使用组件库

> 当前以 monorepo workspace 形式提供，`@gles/m3e` 的构建产物位于 `library/dist/`，可发布到 npm 或直接复制使用。

```ts
// main.ts
import '@gles/m3e/style.css';
import { initM3E } from '@gles/m3e';

initM3E(); // 初始化页面全部 data-m3e 行为（幂等，可在动态内容渲染后重复调用）
```

按需引入淘汰组件样式：

```ts
import '@gles/m3e/legacy.css';
```

### 组件示例

```html
<!-- Button -->
<button type="button" class="m3e-btn m3e-btn--filled m3e-btn--md">保存</button>

<!-- Dialog：触发器 + 原生 dialog + data-m3e="dialog" -->
<button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm" data-m3e-dialog-open="#reset-dialog">
  重置设置
</button>
<dialog class="m3e-dialog" id="reset-dialog" data-m3e="dialog" aria-labelledby="reset-title">
  <div class="m3e-dialog__content">
    <h2 class="m3e-dialog__headline" id="reset-title">要重置所有设置吗？</h2>
    <p class="m3e-dialog__supporting">此操作会将主题与偏好恢复为默认值。</p>
    <div class="m3e-dialog__actions">
      <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm" data-m3e-dialog-close="dismiss">取消</button>
      <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm" data-m3e-dialog-close="confirm">重置</button>
    </div>
  </div>
</dialog>

<!-- 图标（Material Symbols 连字） -->
<span class="m3e-icon" aria-hidden="true">favorite</span>
```

### 编程 API

```ts
import { showSnackbar, morphShape, onCustom } from '@gles/m3e';

showSnackbar({
  message: '已保存到本地',
  actionLabel: '撤销',
  onAction: () => {/* 撤销逻辑 */},
});

// 形状连续形变（100×100 SVG 路径）
const path = morphShape('circle', 'heart', 0.6, 100);

// 监听组件自定义事件（m3e:*）
onCustom(document.querySelector('.m3e-tabs'), 'tab-change', (detail) => {
  console.log('当前标签', detail);
});
```

库同时导出：`initM3E`、`destroyM3E`、`refreshM3E`、`registerBehavior`、`hasBehavior`、`emit`、`onCustom`、`morphShape`、`morphShapeCss`、`morphShapeData`、`getShapeIds`、`getShape`、`animateSpring`、`readSpringConfig`、`trapFocus`、`openLayer`。

## 命名与约定

| 项目 | 约定 |
| --- | --- |
| 包名 | `@gles/m3e` |
| 组件类名 | `m3e-*`（BEM 风格，如 `.m3e-btn__label`） |
| CSS 变量 | `--m3e-*`（颜色、字体、形状、动效、高度、状态层） |
| 行为绑定 | `data-m3e="<behavior>"`，多个行为以空格分隔 |
| 自定义事件 | `m3e:*`，冒泡且可取消（`preventDefault()` 可阻止默认行为） |
| 淘汰组件 | 独立入口 `@gles/m3e/legacy.css`，类名前缀 `m3e-legacy-*` |
| CSS 层级 | `@layer m3e.reset, m3e.tokens, m3e.base, m3e.shapes, m3e.components, m3e.utilities`；Legacy 位于 `m3e.legacy` |
| 单位换算 | 1dp = 1px；字号 `sp / 16 = rem`；字距 `tracking / size = em`；触控目标 ≥ 48px |

## 主题与配置

在 `<html>`（或任意子树根元素）上设置属性即可切换：

```html
<html
  data-m3e-theme="dark"
  data-m3e-contrast="high"
  data-m3e-motion="expressive"
  dir="rtl"
>
```

| 属性 | 取值 | 说明 |
| --- | --- | --- |
| `data-m3e-theme` | `light` / `dark` | 缺省时跟随系统 `prefers-color-scheme` |
| `data-m3e-contrast` | `standard` / `medium` / `high` | 由官方 `@material/material-color-utilities@0.4.0` 生成中/高对比度方案 |
| `data-m3e-motion` | `expressive`（默认）/ `standard` | 切换官方 Web 弹簧换算曲线与时长 |
| `data-m3e-reduced-motion` | `true` | 等价于系统 `prefers-reduced-motion`，压缩空间动效时长 |
| `dir` | `ltr` / `rtl` | 组件使用逻辑属性，自动镜像 |

## 组件覆盖

共 36 个官方组件目录：

- **操作（8）**：Buttons、Button groups、Icon buttons、FAB、Extended FAB、FAB menu、Split buttons、Segmented buttons（Legacy）
- **日期时间（2）**：Date pickers、Time pickers
- **加载进度（2）**：Loading indicator、Progress indicators
- **导航（3）**：Navigation bar、Navigation rail、Navigation drawer（Legacy）
- **容器（3）**：Bottom sheets、Side sheets、App bars
- **其他（18）**：Badges、Cards、Carousel、Checkbox、Chips、Dialogs、Divider、Lists、Menus、Radio button、Search、Sliders、Snackbar、Switch、Tabs、Text fields、Toolbars、Tooltips

每个组件的规范说明、示例、令牌表、无障碍约定、Do & Don't、代码与官方溯源见文档站对应页面。

## 项目结构

```text
.
├── library/                 # @gles/m3e 组件库
│   ├── scripts/             # 令牌提取/生成、构建与校验脚本
│   ├── spec/                # 锁定令牌与基线 JSON（token-lock / components / shapes / contrast-report / baseline）
│   ├── src/
│   │   ├── assets/fonts/    # Roboto Variable、Material Symbols Outlined 及许可文件
│   │   ├── behaviors/       # data-m3e 行为与核心工具（init / events / anchor / popover / spring / shape-morph 等）
│   │   ├── styles/          # reset / base / utilities / shapes / tokens / components / legacy
│   │   ├── index.ts         # 行为入口与编程 API
│   │   └── legacy.ts
│   └── dist/                # 构建产物（m3e.css / m3e-legacy.css / m3e.js / types / fonts）
├── demo/                    # Vue 3 + Vite + TS 文档与演示站
│   └── src/
│       ├── data/            # 36 个组件文档与示例数据
│       ├── pages/           # 首页、基础规范、组件页、迁移与溯源页
│       └── components/docs/ # 文档渲染组件
└── package.json             # workspace 根脚本
```

## 脚本

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 构建组件库并启动文档站开发服务器 |
| `npm run build` | 构建组件库与文档站 |
| `npm run build:lib` | 仅构建组件库（CSS、字体内联/重写、esbuild 打包、类型声明） |
| `npm run typecheck` | 运行 library `tsc --noEmit` 与 demo `vue-tsc --noEmit` |
| `npm run verify` | 依次执行 `verify.mjs`、`verify-contrast.mjs`、类型检查与构建 |
| `npm run preview` | 预览文档站生产构建 |

library 内还包含可复现的规范处理脚本：`extract-official.mjs`（从官方 1.5.0 源码提取令牌）、`generate-colors.mjs`、`generate-shapes.mjs`（MaterialShapes 与形变采样）、`generate-tokens.mjs`。

## 规范溯源

- Compose 基线：`androidx.compose.material3:material3-android:1.5.0`（stable，2026-11-18 发布）
- 设计规范：<https://m3.material.io/>（36 项组件目录与 9 项基础规范）
- 配色生成：`@material/material-color-utilities@0.4.0` 的 `SchemeExpressive`（种子 `#6750A4`，Spec 2025，phone）
- 形状算法：`androidx.graphics:graphics-shapes:1.0.1` 的 `RoundedPolygon` 保真移植
- 动效：m3.material.io 官方 Web 弹簧换算表
- 详细对照见 `library/spec/` 与文档站「规范溯源」页

## 浏览器支持

面向最新 Chromium（Chrome / Edge），使用 CSS `@layer`、`clip-path: shape()`、原生 `<dialog>`、CSS 颜色混合与可变字体等现代特性。

## 许可

本项目基于 [Apache License 2.0](LICENSE) 发布，Copyright 2026 Glassous。

仓库中包含的第三方字体文件遵循各自许可：

- Roboto Variable：SIL Open Font License 1.1（见 `library/src/assets/fonts/Roboto-OFL.txt`）
- Material Symbols Outlined：Apache License 2.0（见 `library/src/assets/fonts/MaterialSymbols-LICENSE.txt`）

Material 3 Expressive 设计规范与令牌源自 Google 公开的 Material 3 文档与 Compose Material 3 源码，本项目与 Google 无隶属或背书关系。
