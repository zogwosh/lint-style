# lint-style

ESLint v10 flat config 插件。包有 `common`、`node`、`browser` 三个入口。三个入口的 `rules` 都是空对象。推荐配置不启用任何规则。

TypeScript 文件仍使用 `typescript-eslint` 的 parser，`projectService` 为 `true`。这一层只负责解析，不挂规则。

## 入口

- `lint-style/common`（`src/common.ts`）
- `lint-style/node`（`src/node.ts`）。推荐配置包含 `common`。
- `lint-style/browser`（`src/browser.ts`）。推荐配置包含 `common`。
- `lint-style`（`src/index.ts`）。导出上面三个插件。

## 引入

Node.js 项目：

```js
import { defineConfig } from 'eslint/config'
import nodePlugin from 'lint-style/node'

export default defineConfig([
  ...nodePlugin.configs.recommended,
])
```

浏览器项目把 `lint-style/node` 换成 `lint-style/browser`。

## 脚本

```bash
pnpm run build
pnpm run typecheck
pnpm run lint
```
