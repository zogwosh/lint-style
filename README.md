# lint-style

ESLint v10 flat config 插件，按强类型来检查。类型要写出来，条件必须是布尔值，运算和字符串化不做隐式转换，`switch` 要穷举，形式参数是只读的。

包有 `common`、`node`、`browser` 三个入口。`node` 和 `browser` 的推荐配置包含 `common`，三份推荐配置启用同一组规则。

TypeScript 文件使用 `typescript-eslint` 的 parser，`projectService` 为 `true`。需要类型信息的规则只作用在 TypeScript 文件上，并要求 `strictNullChecks`。

## 规则

所有文件：

- 禁用三元：`no-ternary`
- `switch` 不允许穿透：`no-fallthrough`（空 `case` 可以叠在一起；`falls through` 注释不能放行）
- `+`、`-` 的简写隐式转换：`no-implicit-coercion`（一元 `+`、`"" + x`、`x - 0`、`-(-x)`）
- 必须使用 `===` / `!==`：`eqeqeq`

TypeScript 文件：

- 形式参数必须是只读类型：`@typescript-eslint/prefer-readonly-parameter-types`
- `if`、`&&`、`||`、`!` 里的条件必须是布尔值：`@typescript-eslint/strict-boolean-expressions`
- `switch` 必须穷举联合类型：`@typescript-eslint/switch-exhaustiveness-check`
- `+` 两侧必须同为 `number`、`bigint` 或 `string`：`@typescript-eslint/restrict-plus-operands`
- 模板字符串里的值必须是字符串：`@typescript-eslint/restrict-template-expressions`
- 禁止把对象转成 `[object Object]`：`@typescript-eslint/no-base-to-string`
- 一元 `-` 的操作数必须是 `number` 或 `bigint`：`@typescript-eslint/no-unsafe-unary-minus`
- 变量、解构、类字段、函数参数必须写出类型：`@typescript-eslint/typedef`
- 函数返回值必须写出类型：`@typescript-eslint/explicit-function-return-type`

## 入口

- `@newzogwosh/lintstyle/common`（`src/common.ts`）
- `@newzogwosh/lintstyle/node`（`src/node.ts`）。推荐配置包含 `common`。
- `@newzogwosh/lintstyle/browser`（`src/browser.ts`）。推荐配置包含 `common`。
- `@newzogwosh/lintstyle`（`src/index.ts`）。导出上面三个插件。

## 引入

Node.js 项目：

```js
import { defineConfig } from 'eslint/config'
import nodePlugin from '@newzogwosh/lintstyle/node'

export default defineConfig([
  ...nodePlugin.configs.recommended,
])
```

浏览器项目把 `@newzogwosh/lintstyle/node` 换成 `@newzogwosh/lintstyle/browser`。

## 脚本

```bash
pnpm run build
pnpm run typecheck
pnpm run lint
```
