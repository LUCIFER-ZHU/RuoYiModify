# RuoYi 前端脚手架

基于 RuoYi-Vue3（3.8.9）整理的前端脚手架，用于新项目快速初始化。保留登录、权限、动态路由、系统管理、系统监控、代码生成等主干能力，并补充了统一的请求/错误处理、常用业务组件、字典管理、WebSocket 封装和一个完整的 CRUD 示例模块。

## 技术栈

- Vue 3.4、Vite 5、Pinia 2、Vue Router 4
- Element Plus 2.10、Axios 0.28、Sass
- 自动导入：`unplugin-auto-import`（vue / vue-router / pinia）、`unplugin-vue-components`（Vant）
- 图标：`vite-plugin-svg-icons`（`src/assets/icons/svg`）

## 快速开始

要求 Node.js 18+（Vite 5 需要）。

```bash
# 安装依赖
npm install

# 开发环境（端口 8080，自动打开浏览器）
npm run dev

# 备用开发环境
npm run dev2
```

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 使用 `.env.development` 启动开发服务 |
| `npm run dev2` | 使用 `.env.development2` 启动开发服务 |
| `npm run build` | 生产构建（`.env.production`） |
| `npm run build:dev` | 开发环境构建 |
| `npm run build:stage` | 预发环境构建（`.env.staging`） |
| `npm run preview` | 预览构建产物 |

## 目录结构

```text
├── src
│   ├── api                  # 接口模块（按业务域分目录，如 api/Website/xxx.js）
│   ├── assets               # 静态资源、图标、全局样式
│   ├── components           # 公共组件（components/Website 下为业务通用组件）
│   ├── composable           # 组合式函数
│   ├── directive            # 自定义指令（权限、复制等）
│   ├── layout               # 布局（侧边栏、导航栏、标签页等）
│   ├── plugins              # 全局插件（modal、cache、tab、download 等）
│   ├── router               # 静态路由与动态路由配置
│   ├── store                # Pinia 状态管理
│   ├── utils                # 工具方法（request、dictMn、validate 等）
│   └── views                # 页面
│       └── Website          # 业务模块目录
│           ├── dict                         # 字典管理页
│           ├── meettingReviewRecords        # 示例模块（会议复盘记录）
│           └── components/meettingReviewRecords
│               └── formDialog.vue           # 示例模块弹窗
├── vite/plugins             # Vite 插件配置
├── doc                      # 补充文档
├── AGENTS.md                # 详细编码规范（AI 与人工共用）
└── vite.config.js
```

## 环境变量

各环境配置位于 `.env.development`、`.env.development2`、`.env.staging`、`.env.production`。

| 变量 | 说明 |
| --- | --- |
| `VITE_APP_TITLE` | 页面标题 |
| `VITE_APP_ENV` | 环境标识（`development` / `production` 等） |
| `VITE_APP_BASE_API` | 后端接口基础地址 |
| `VITE_BASE_IMG_URL` | 文件/图片访问基础地址 |
| `VITE_WS_URL` | WebSocket 服务地址 |
| `VITE_ENABLE_WEBSOCKET` | 是否启用 WebSocket（`true` / `false`） |
| `VITE_BUILD_COMPRESS` | 构建压缩方式（如 `gzip,brotli`） |

> 当前 `.env.*` 中仍是原 ERP 项目的接口、OSS、WS 地址和标题，复用新项目时请先全部替换。

## 初始化新项目清单

1. 修改 `package.json` 的 `name`、`description`
2. 修改各 `.env.*`：`VITE_APP_TITLE`、`VITE_APP_BASE_API`、`VITE_BASE_IMG_URL`、`VITE_WS_URL` 等
3. 替换品牌资源：`index.html` 的标题与 favicon（`public/minnuo-logo.ico`）、`src/layout/components/Navbar.vue` 头像、`src/store/modules/user.js` 默认头像
4. 按项目需要裁剪原 ERP 残留（见文末“可裁剪项”）
5. 后端配置菜单（RuoYi 动态路由，前端页面路径与菜单组件路径对应）
6. 启动 `npm run dev` 验证登录和菜单

## 新增业务模块

以示例模块 `meettingReviewRecords` 为模板：

- 列表页：`src/views/Website/meettingReviewRecords/index.vue`
- 表单弹窗：`src/views/Website/components/meettingReviewRecords/formDialog.vue`
- 接口文件：`src/api/Website/meettingReviewRecords.js`

### 命名与目录

| 类型 | 位置 |
| --- | --- |
| 页面 | `src/views/Website/<module>/index.vue` |
| 页面私有弹窗 | `src/views/Website/components/<module>/xxxDialog.vue` |
| 接口 | `src/api/Website/<module>.js` |

- 菜单在后台“菜单管理”中配置，组件路径填 `Website/<module>/index`，无需改 `src/router/index.js`
- 路由名称 / 页面 `name` 使用 PascalCase，变量函数使用 camelCase

### 接口层约定

- `src/api/**` 只封装 `request`，**不要写 try-catch**，错误交给调用方处理
- 错误提示统一由 `src/utils/request.js` 拦截器负责：
  - HTTP/网络错误：错误拦截器中 `ElMessage` 提示
  - 业务错误（`code !== 200`）：响应拦截器中提示并 `Promise.reject`
- 组件里调用接口后：
  - 用 `async/await + try-catch`（示例模块已按此整理）
  - 成功提示、loading/submit 状态、本地表单校验由组件负责
  - `catch` 中只做日志或清理，**不要重复弹错误提示**（取消确认框等本地交互除外）

### 弹窗约定

示例 `formDialog.vue` 的模式：

- props：`visible`（`v-model:visible`）、`editData`、`mode`（`add` / `edit` / `detail`）
- 提交成功后 `emit('submit-success')`，由列表页刷新数据
- 表单校验可复用 `src/utils/validate.js` 的 `validateAndCollect(formRef)`，返回 `{ valid, joined }`

### 字典

项目同时保留了两种字典方式，按项目后端选择一种即可：

- RuoYi 系统字典：`useDict(...)` + 全局组件 `DictTag`
- 自定义字典管理：`useDictMn(...)`（`src/utils/dictMn.js`）+ 全局组件 `DictTagMn`，字典维护页为 `src/views/Website/dict/index.vue`

```js
const { contract_state } = useDictMn('contract_state')
```

```vue
<DictTagMn :options="contract_state" :value="row.contractState" />
```

### 分页

全局分页组件 `Pagination` 通过 `v-model:page`、`v-model:limit`、`:total`、`@pagination` 使用。分页字段以实际后端为准：示例模块使用 `current` / `size`，RuoYi 默认接口使用 `pageNum` / `pageSize`。

## 已内置的通用能力

- 全局组件（`src/main.js`）：`Pagination`、`RightToolbar`、`DictTag`、`DictTagMn`、`RichTextMn`、`FileUpload`、`FileUploadMn`、`ImageUpload`、`ImageUploadGrid`、`ImageUploadGridWMark`、`ImagePreview`、`Editor`、`ElectronicSignature`、`HtmlPreviewDialog`、`DocumentPreviewMn`（异步）等
- 全局方法：`useDict`、`useDictMn`、`download`、`parseTime`、`resetForm`、`handleTree`、`addDateRange`、`selectDictLabel`、`selectDictLabels`
- `proxy.$modal`：`msgSuccess` / `msgError` / `msgWarning` / `confirm` 等
- 工具：
  - `src/utils/request.js`：请求与错误处理统一入口
  - `src/utils/errorHandler.js`：全局错误捕获，详见 [doc/error-handler-usage.md](doc/error-handler-usage.md)
  - `src/utils/validate.js`：`validateAndCollect` 等校验方法
  - `src/utils/dictMn.js`、`src/store/modules/dictManage.js`：自定义字典
  - `src/utils/socketClient.js`、`src/store/modules/socket.js`：WebSocket 封装，详见 [doc/websocket-guide.md](doc/websocket-guide.md)
- 别名：`@` 指向 `src`，`~` 指向项目根目录
- Vue / Vue Router / Pinia API 支持自动导入

## 编码规范

完整规范见 [AGENTS.md](AGENTS.md)，核心约定：

- 中文注释、JSDoc 覆盖所有自定义函数（描述、参数类型与含义、返回值、异常）
- 第三方依赖 import 上方加单行用途注释
- 2 空格缩进、单引号、语句带分号
- 组件异步逻辑使用 `async/await + try-catch`
- 金额相关表单项统一 4 位小数
- 不做无关重构、不改动未涉及代码

## 示例模块说明

`meettingReviewRecords`（会议复盘记录）演示了：

- 列表查询、搜索、重置、分页
- 新增 / 编辑 / 详情 / 删除（`formDialog` 的 `add` / `edit` / `detail` 模式）
- 富文本 `RichTextMn` 与图片/文件上传 `ImageUploadGrid`
- 接口层与组件层错误处理分工、`validateAndCollect` 表单校验

接口路径为 `/business/meettingReviewRecords`，接入新后端时请替换为实际路径；菜单组件路径填 `Website/meettingReviewRecords/index`。

## 可裁剪项

以下为原 ERP 项目遗留、当前脚手架未直接引用的内容，新项目可按需删除（删除前请全局搜索确认无引用）：

- 未引用工具：`src/utils/calculate.js`、`displayHelpers.js`、`previewPdf.js`、`mqttPassword.js`、`ProcessTimer.js`、`src/composable/useAutoRefresh.js`、`useHtmlPreview.js`
- 未引用接口 / Mock：`src/api/Website/expenseFinance.js`、`receivingAccount.js`、`dict.js`、`src/api/Website/mock/customer-mock.js`、`warehouse-mock.js`
- ERP 专属组件：`src/components/Website/socialMedia`、`whatsappChatRecordDialog`、`WebSocketExample`、`ElectronicSignature`、`ImageUploadGridWMark`、`SyncTaskPanel`
- 未使用依赖：`@twilio/voice-sdk`、`dayjs`、`lodash-es`、`vant`、`viewerjs`、`vue-demi`
- `vite.config.js` 中未使用的 `visualizer`、`importToCDN` 导入，以及 `manualChunks` 里当前未使用的 `echarts`、`@vue-office/*`
- 与原 ERP 布局耦合的部分：`Sidebar/index.vue` 的菜单徽标 WebSocket 订阅、`Navbar.vue` 的 `SystemNotification` / `SyncTaskPanel`、`user.js` 登录后的 WebSocket 连接，不需要可一并移除
