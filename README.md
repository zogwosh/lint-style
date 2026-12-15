# lint-style

基于 **ESLint v10 Flat Config** 的单包多入口配置预设库，区分 **通用（common）**、**Node.js（node）** 和 **浏览器（browser）** 三个环境，组合 ESLint 核心规则、`eslint-plugin-unicorn` 现代语法规则与 `typescript-eslint` 类型感知校验。

## 入口结构

- `lint-style/common`（[src/common.ts](./src/common.ts)）：通用环境插件
- `lint-style/node`（[src/node.ts](./src/node.ts)）：Node.js 环境插件（组合 `common`）
- `lint-style/browser`（[src/browser.ts](./src/browser.ts)）：浏览器环境插件（组合 `common`）
- `lint-style`（[src/index.ts](./src/index.ts)）：聚合导出 `common` / `node` / `browser`

## 内置规则

- **通用基础与安全（ESLint 核心）**：
  - `no-ternary` / `eqeqeq` / `no-shadow-restricted-names` / `no-void`（放行语句级 `void expr;`）：禁止三元表达式，强制严格相等 `===` / `!==`，禁止遮蔽受限名与表达式级 `void 0`。
  - `default-case-last` / `no-fallthrough` / `max-depth`（最大 4 层）/ `use-isnan` / `valid-typeof`：规范控制流、`switch` 分支与 `NaN` / `typeof` 检查。
  - `no-implicit-coercion` / `no-var` / `prefer-const` / `prefer-rest-params` / `prefer-spread` / `prefer-exponentiation-operator` / `prefer-object-has-own` / `no-new-native-nonconstructor` / `preserve-caught-error`：强制现代 ES 语法与错误链 `{ cause }` 保留。
- **通用现代语法（`eslint-plugin-unicorn`）**：
  - 类型与判空：`unicorn/no-instanceof-builtins`、`unicorn/no-typeof-undefined`、`unicorn/prefer-error-is-error`、`unicorn/prefer-number-properties`。
  - 控制流、异步与健壮性：`unicorn/consistent-function-scoping`、`unicorn/error-message`、`unicorn/new-for-builtins`、`unicorn/no-await-expression-member`、`unicorn/no-await-in-promise-methods`、`unicorn/no-invalid-fetch-options`、`unicorn/no-lonely-if`、`unicorn/no-negated-condition`、`unicorn/no-object-as-default-parameter`、`unicorn/no-single-promise-in-promise-methods`、`unicorn/no-unnecessary-await`、`unicorn/no-useless-else`、`unicorn/no-using-resource-escape`、`unicorn/prefer-continue`、`unicorn/prefer-default-parameters`、`unicorn/prefer-early-return`、`unicorn/prefer-type-error`、`unicorn/require-text-decoder-streaming`、`unicorn/throw-new-error`、`unicorn/no-useless-undefined`、`unicorn/no-empty-file`、`unicorn/no-abusive-eslint-disable`。
  - 现代 API 与数组：`unicorn/logical-assignment-operators`、`unicorn/no-array-callback-reference`、`unicorn/no-array-reduce`、`unicorn/no-array-reverse`、`unicorn/no-array-sort`、`unicorn/no-for-each`、`unicorn/no-for-loop`、`unicorn/no-new-array`、`unicorn/prefer-abort-signal-any`、`unicorn/prefer-abort-signal-timeout`、`unicorn/prefer-array-find`、`unicorn/prefer-array-flat`、`unicorn/prefer-array-flat-map`、`unicorn/prefer-array-from-async`、`unicorn/prefer-array-some`、`unicorn/prefer-at`、`unicorn/prefer-bigint-literals`、`unicorn/prefer-class-fields`、`unicorn/prefer-code-point`、`unicorn/prefer-date-now`、`unicorn/prefer-event-target`、`unicorn/prefer-export-from`、`unicorn/prefer-group-by`、`unicorn/prefer-includes`、`unicorn/prefer-iterator-helpers`、`unicorn/prefer-math-trunc`、`unicorn/prefer-modern-math-apis`、`unicorn/prefer-negative-index`、`unicorn/prefer-object-from-entries`、`unicorn/prefer-optional-catch-binding`、`unicorn/prefer-private-class-fields`、`unicorn/prefer-promise-try`、`unicorn/prefer-promise-with-resolvers`、`unicorn/prefer-regexp-test`、`unicorn/prefer-response-static-json`、`unicorn/prefer-set-has`、`unicorn/prefer-set-methods`、`unicorn/prefer-set-size`、`unicorn/prefer-spread`、`unicorn/prefer-string-match-all`、`unicorn/prefer-string-raw`、`unicorn/prefer-string-replace-all`、`unicorn/prefer-string-slice`、`unicorn/prefer-string-starts-ends-with`、`unicorn/prefer-string-trim-start-end`、`unicorn/prefer-structured-clone`、`unicorn/prefer-url-can-parse`、`unicorn/prefer-url-href`、`unicorn/prefer-url-search-parameters`、`unicorn/require-array-sort-compare`。
- **Node.js 专属（`lint-style/node`）**：
  - `no-restricted-syntax`：禁止 `instanceof Buffer`，要求使用 `Buffer.isBuffer()`。
  - `unicorn/consistent-assert` / `unicorn/no-new-buffer` / `unicorn/no-process-exit` / `unicorn/prefer-module` / `unicorn/prefer-node-protocol` / `unicorn/prefer-top-level-await`：规范 Node 断言、Buffer 构造、ESM、`node:` 协议与顶层 `await`。
- **浏览器专属（`lint-style/browser`）**：
  - `no-restricted-globals` / `no-restricted-syntax`：禁用 `XMLHttpRequest`（改用 `fetch()`）、`alert`/`confirm`/`prompt`（改用 `<dialog>`）、`document.execCommand`（改用 `navigator.clipboard`）。
  - `unicorn/dom-node-dataset` / `unicorn/no-document-cookie` / `unicorn/prefer-global-this` / `unicorn/prefer-add-event-listener` / `unicorn/require-passive-events` / `unicorn/no-invalid-remove-event-listener` / `unicorn/prefer-query-selector` / `unicorn/prefer-blob-reading-methods` / `unicorn/prefer-classlist-toggle` / `unicorn/prefer-dom-node-append` / `unicorn/prefer-dom-node-remove` / `unicorn/prefer-dom-node-replace-children` / `unicorn/prefer-dom-node-text-content` / `unicorn/prefer-keyboard-event-key` / `unicorn/prefer-location-assign` / `unicorn/prefer-modern-dom-apis` / `unicorn/prefer-observer-apis` / `unicorn/prefer-toggle-attribute`：强制现代 DOM / Observer / Web API 与事件规范。
- **TypeScript 类型感知（`lint-style/common/typescript`，基于 `projectService: true`）**：
  - `@typescript-eslint/consistent-type-imports` / `no-floating-promises` / `no-misused-promises` / `no-unnecessary-condition` / `prefer-nullish-coalescing` / `prefer-optional-chain` / `prefer-includes` / `prefer-string-starts-ends-with` / `prefer-find` / `prefer-for-of` / `strict-boolean-expressions` / `switch-exhaustiveness-check`。

## 消费者引入方式

```js
// Node.js 项目（只需引入 lint-style/node）
import { defineConfig } from 'eslint/config'
import nodePlugin from 'lint-style/node'

export default defineConfig([
  ...nodePlugin.configs.recommended,
])
```

```js
// 浏览器项目（只需引入 lint-style/browser）
import { defineConfig } from 'eslint/config'
import browserPlugin from 'lint-style/browser'

export default defineConfig([
  ...browserPlugin.configs.recommended,
])
```

## TypeScript 项目服务配置

类型感知规则使用 `projectService: true`。每个被检查的 `.ts` 文件必须出现在 `tsconfig.json` 的 `include` 或 `files` 中。文件未被任何 tsconfig 覆盖时，ESLint 报 `was not found by the project service. Consider either including it in the tsconfig.json or including it in allowDefaultProject.`
优先把文件路径加入覆盖它的 `tsconfig.json`。

`StyleOptions.tsconfigRootDir` 指定包含 `tsconfig.json` 的根目录。用 `createNodeConfig` 传给消费者配置。

```js
import { createNodeConfig } from 'lint-style/node'

export default [
  ...createNodeConfig({
    tsconfigRootDir: import.meta.dirname,
  }),
]
```

不能加入 tsconfig 的文件使用 `allowDefaultProject`。在消费者的 `eslint.config.js` 中给这些文件加一条覆盖配置。

```js
import { createNodeConfig } from 'lint-style/node'

export default [
  ...createNodeConfig(),
  {
    files: ['examples/*.ts'],
    languageOptions: {
      parserOptions: {
        projectService: {
          allowDefaultProject: ['examples/*.ts'],
        },
      },
    },
  },
]
```

`@typescript-eslint/strict-boolean-expressions` 要求条件表达式使用布尔值。字符串条件报错。

改前
```ts
if (text) {}
```

改后
```ts
if (text.length > 0) {}
```

## 脚本

```bash
pnpm run build      # 编译 dist/ 与 .d.ts
pnpm run typecheck  # TypeScript 类型检查
pnpm run test       # 运行 Vitest 测试
pnpm run lint       # 运行 ESLint 自检
```
