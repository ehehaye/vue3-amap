# AGENTS.md

本文档面向在本仓库中工作的 AI 代理与贡献者，说明项目结构、约定和验证方式。

## 项目概览

- `src/`：`@rthx/vue3-amap` 组件库源码，技术栈为 Vue 3 + TypeScript + Less。
- `example/`：电子围栏示例应用，使用 Vue Router、Ant Design Vue、VueUse。
- `types/`：全局组件类型声明；`types/amap/` 是高德类型补充，非必要不要修改。
- `dist/`、`es/`、`example/dist/`：构建产物，均为生成目录，不要提交。

## 常用命令

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 启动示例应用（HTTPS） |
| `pnpm build:example` | 构建示例站点，生产模式生成 `.gz` 与 `.br` |
| `pnpm build:package` | 构建组件库（`dist`、`es`、类型声明） |
| `pnpm lint` / `pnpm lint:fix` | 代码检查 / 自动修复 |
| `pnpm release` | lint、构建并执行 release-it 发布 |

> `pnpm test` 目前仍是占位命令，尚未接入测试框架。

## 架构与约定

### 地图实例

- `AMapMap` 负责加载高德 JS API 并创建实例，通过 `useInjectMap()` 向子组件提供 `{ AMap, map }`。
- 除 `AMapMap` 外，组件必须放在其默认插槽中；插槽仅在 `complete` 且实例就绪后渲染。
- 组件卸载时清理自己创建的覆盖物、控件和事件监听；矢量绘制需关闭 `MouseTool` / Editor，并解绑 `draw` 监听。

### 主题

- 地图控件与组件库内部 UI 使用 `--a-map-*` CSS 变量，默认值使用 `:where()` 声明（零优先级），消费方可以直接覆盖。
- 深色模式触发方式：`html[data-theme="dark"]`、`html.dark`，未显式指定时跟随系统 `prefers-color-scheme`。
- 底图配色由 `AMapMap` 的 `mapStyle` 控制，可选值统一维护在 `src/components/Map/map-style.ts` 的 `MAP_STYLES` 中。
- 修改公开样式变量或 `mapStyle` 取值时，同步更新 README 的「主题与样式变量」章节。

### 代码风格

- 使用 TypeScript；新组件优先 `<script setup lang="ts">`，已有 `defineComponent` 组件保持局部风格。
- 样式使用 Less，类名沿用 `.a-map-*` 的 BEM 风格。
- 注释只解释不直观的逻辑，使用中文。
- 不引入未使用的依赖；示例侧优先复用已有的 `@vueuse/core` 与 Ant Design Vue 组件。

### 示例应用

- Ant Design Vue 主题主色为 `#8b5cf6`，深色模式通过 `useDark` 持久化到 `localStorage`。
- 移动端断点为 `<768px`；管理页在移动端仅保留名称、类型列，其余信息通过展开行展示。
- 新手教程仅在管理页首次进入时自动展示，存储 key 带版本号；手动查看后本会话不再自动弹出。

## 验证清单

提交前至少执行：

```sh
pnpm lint
pnpm build:package
pnpm build:example
```

涉及地图交互、深色模式、响应式或教程的改动，还需在浏览器中验证：

- 深浅色切换正常，刷新后主题保持
- 地图控件、比例尺、方向盘、信息窗体在深色下可读
- 移动端表格无横向溢出，展开行信息完整
- 教程自动弹出、勾选「不再提示」、顶栏重新打开的行为

## 安全与配置

- 高德 JS Key 通过 `example/.env` / 环境变量注入；不要提交真实安全密钥或服务端 Key。
- 生产环境请在高德控制台配置域名白名单，并通过 `_AMapService` 代理保护安全密钥。
- 不要提交 `dist/`、`es/`、`example/dist/`、`example/components.d.ts` 等生成文件。
