# lint-style

基于 **ESLint v10 Flat Config** 的单包多入口插件库，区分 **通用（common）**、**Node.js（node）** 和 **浏览器（browser）** 三个环境，支持 TypeScript 类型感知校验。

## 入口结构

- `lint-style/common`（[src/common.ts](./src/common.ts)）：通用环境插件
- `lint-style/node`（[src/node.ts](./src/node.ts)）：Node.js 环境插件（组合 `common`）
- `lint-style/browser`（[src/browser.ts](./src/browser.ts)）：浏览器环境插件（组合 `common`）
- `lint-style`（[src/index.ts](./src/index.ts)）：聚合导出 `common` / `node` / `browser`

## 内置规则

- `no-ternary`（通用层）：完全禁止所有三元表达式（`a ? b : c`）。
- `default-case-last` / `no-fallthrough`（通用层）：要求 `default` 位于最后，禁止 `case` 意外穿透。
- `use-isnan` / `valid-typeof` / 禁用全局 `isNaN`、`isFinite`（通用层）：强制使用 `Number.isNaN()`、`Number.isFinite()`，防止 `typeof` 拼写错误与 `=== NaN`。
- `lint-style/prefer-error-is-error`（通用层，自动修复）：判断基类 `Error` 时强制使用 `Error.isError()`，禁止 `instanceof Error`、`Object.prototype.toString.call(x) === '[object Error]'`、`.constructor === Error` 等写法，同时禁止内置 Error 子类误调 `.isError()`（如 `TypeError.isError(x)`）；放行所有具体子类的 `instanceof` 判断（如 `TypeError`、`ZodError`、自定义 `Error` 子类）。
- `lint-style/prefer-array-is-array`（通用层，自动修复）：判断数组强制使用 `Array.isArray()`，禁止 `instanceof Array`、`toString`、`.constructor` 等旧写法。
- `lint-style/no-primitive-instanceof`（通用层，自动修复）：禁止 `instanceof String / Number / Boolean / Symbol / BigInt / Function`，强制改用 `typeof`。
- `lint-style/prefer-buffer-is-buffer`（**Node 层专属**，自动修复）：强制使用 `Buffer.isBuffer()`，禁止 `instanceof Buffer` 等写法。
- `@typescript-eslint/strict-boolean-expressions`（通用层 TypeScript，基于 `projectService: true`）：强制 `if` / `while` / `for` 条件及 `&&` / `||` 左侧只能使用纯 `boolean` 值（禁止字符串、数字、可空对象等隐式真值转换）。
- `@typescript-eslint/switch-exhaustiveness-check`（通用层 TypeScript）：强制 `switch` 穷尽联合类型的所有具体分支（即使写了 `default` 也不允许漏写 `case`），对非联合类型强制要求 `default` 分支。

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

## 脚本

```bash
pnpm run build      # 编译 dist/ 与 .d.ts
pnpm run typecheck  # TypeScript 类型检查
pnpm run test       # 运行 Vitest 骨架测试
pnpm run lint       # 运行 ESLint 自检
```
