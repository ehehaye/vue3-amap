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
| `pnpm test` / `pnpm test:watch` | 运行 / 监听 Vitest 单元测试 |
| `pnpm release` | lint、测试、构建并执行 release-it 发布 |

> 测试文件位于 `tests/unit`；纯工具/组合式逻辑使用 Node 环境，组件测试使用 jsdom + `@vue/test-utils`。组件测试通过 `useProvideMap` 注入 mock 地图，`AMapMap` 测试 mock `@amap/amap-jsapi-loader`，不依赖真实高德 Key 或网络。

> `pnpm build:package` 分三步：`vite build` 输出 `dist` / `es` 的 JS，`vue-tsc -p tsconfig.build.json` 生成 `es` 下的声明文件，`scripts/patch-dts.mjs` 把声明里的 `~` 别名改写为相对路径并补上 AMap 全局类型引用。不要再引入 `vite-plugin-dts`：组件目录同时存在 `index.ts` 与 `index.vue`，两者的声明会写到同一路径，导致文件被并发覆盖损坏。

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

### 示例应用数据层

- `example/src/api/` 存放接口函数：`request.ts` 提供 axios 实例与 `http.get/post`，负责 baseURL、拦截器、全局 loading 与业务信封（`errmsg`）拆解；`fence.ts`、`assistant.ts` 只关心端点、表单序列化与响应映射。
- 接口一律导出普通函数（如 `listFences`、`addFence`、`fetchInputTips`），不写单例 Service 类；新增接口按领域拆分文件，并在 `api/index.ts` 汇总导出。
- `example/src/composables/` 按领域聚合 hook：`useFence.ts` 内提供 `useFenceList`（列表 + `refresh`）、`useFenceDetail`（详情加载）、`useFenceActions`（新增/更新/删除）、`useFenceCheck`（坐标是否在围栏内）；`useInputTips.ts` 负责输入提示。hook 统一暴露 `loading` / `error` 等状态。
- 页面与组件只调用 composables，不直接调用 `api/` 里的请求函数（类型导入除外）；新增接口时优先并入对应领域的 hook 文件，领域独立再新建文件。
- `example/mock/` 的 axios-mock-adapter 挂载在 `httpClient` 上，改动请求实例时需同步。

### 示例应用样式

- 示例应用的样式统一使用 Tailwind 工具类；`tailwindcss` 与 `@tailwindcss/vite` 只是 devDependencies，插件只能加在 `example/vite.config.ts`，不能进根 `vite.config.ts` 的 `commonConfig`，避免影响组件库构建。
- `example/src/assets/styles/tailwind.css` 不引入 preflight，只引入 theme 与 utilities 层；`--app-bg`、`--app-panel-bg`、`--app-primary` 通过 `@theme` 映射为 `bg-app-bg`、`bg-app-panel`、`text-primary` 等工具类。
- Ant Design Vue 的样式由 css-in-js 运行时后插入，覆盖组件根节点上的属性时需要 important 修饰（如 `bg-app-panel!`、`p-0!`）；组件内部结构（如 `.ant-form-item-label`、复选框选项）无法通过类名命中时，保留少量 Less 深层选择器。
- `main.less` 只保留主题变量、`html` / `body` / `#app` 基础样式与 `.transition-fade` 等无法用工具类表达的规则。

### 示例应用 Vue 规范

- 统一使用 `<script setup lang="ts">`，不使用 Options API。
- Props / Emits 使用类型声明（`defineProps<...>()`、`defineEmits<...>()`），默认值使用 `withDefaults`；类型导入统一使用 `import type`。
- 初始数据请求放在 `onMounted`；模板中不写赋值表达式，事件统一交给 `handleXxx` 处理。
- 坐标统一使用 `[number, number]`，可能为空时显式声明 `| null`。
- 表格列、行选择、菜单事件复用 Ant Design Vue 的 `TableProps` / `MenuProps` 类型，避免隐式 `any`。
- 页面状态优先使用 `ref` / `computed`，避免用 `reactive` 大对象 + `Object.assign` 承载零散状态。

## 验证清单

提交前至少执行：

```sh
pnpm test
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
