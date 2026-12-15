# lintstyle 修复计划

## 交付范围

本次只出计划，不改代码。修复把审计的六项发现拆成四个 PR。落地顺序是 PR-1、PR-2、PR-3、PR-4。

依赖图：

- PR-1 从 trunk 分出，无依赖。只改 `package.json`。
- PR-2 从 trunk 分出，与 PR-1 独立。只改 `src/common.ts`、`src/types.ts`、`tests/plugins.test.ts`。
- PR-3 从 trunk 分出，与 PR-1 和 PR-2 独立。只改 `README.md`。
- PR-4 等待 PR-2，因为两者都改 `src/common.ts`、`src/types.ts`、`tests/plugins.test.ts`。另外改 `src/index.ts`、`src/node.ts`、`src/browser.ts`。

PR-2 和 PR-4 改变消费者可观察的 lint 行为，合并前需要操作者确认。

## PR-1 清单与工具链契约一致

### Depends on

- [ ] 无，从 trunk 分出。

### Files it may touch

- [ ] `package.json`

### The one change it builds

- [ ] 加 `prelint` 为 `pnpm run build`，加 `prepack` 为 `pnpm run build`，把 `engines.node` 改为 `>=22.13.0`。保留 `prepublishOnly` 原样。
- [ ] 数据形状不变。`StyleOptions` 仍是唯一公开输入。
- [ ] 原型证据。`npm pack --dry-run` 触发 `prepack`，不触发 `prepublishOnly`。`eslint-plugin-unicorn@80` 要求 Node `>=22.13`，`eslint@10.16.0` 要求 `^20.19 || ^22.13 || >=24`，`typescript-eslint@8.74.0` 要求 `^18.18 || ^20.9 || >=21.1`。

### The result you see

- [ ] 新克隆的仓库执行 `pnpm run lint` 通过，不再报 `@typescript-eslint/no-unnecessary-type-assertion`。
- [ ] `npm pack --dry-run --json` 的文件清单不再出现 `dist/rules/`。
- [ ] Node `v22.23.4` 下 `pnpm install --frozen-lockfile` 不出现 EBADENGINE 警告。

### Verification

- [ ] unit。读取 `package.json`，断言三个键都存在且值为预期字符串。
- [ ] live。把 `dist` 移到临时目录后跑 `pnpm run lint`，通过条件是 exit 0 且输出不含 `no-unnecessary-type-assertion`。恢复 `dist`。
- [ ] live。跑 `npm pack --dry-run --json`，通过条件是没有路径以 `dist/rules/` 开头。
- [ ] perf。指标是 `tsc -p tsconfig.build.json --outDir <temp>` 的墙钟时间。探针是交替 5 次运行。trunk 基线在 20 核、1 用户、2026-12-15 测得中位数 1793 ms，范围 1708 到 1850 ms。失败线是任意一次超过 2690 ms。限制因素推断为单线程 TypeScript emit，受 CPU 约束。

## PR-2 混合 glob 不再把 TS 规则跑到 JS 上

### Depends on

- [ ] 无，从 trunk 分出。

### Files it may touch

- [ ] `src/common.ts`
- [ ] `src/types.ts`
- [ ] `tests/plugins.test.ts`

### The one change it builds

- [ ] 删除 `filterTsFiles` 和 `tsFiles` 分支。TS 配置改成 `files: files` 加 `ignores: ['**/*.js', '**/*.mjs', '**/*.cjs', '**/*.jsx']`。删除不再使用的 `TS_FILES` 导出。
- [ ] 数据形状不变。`StyleOptions.files?: string[]` 仍是唯一输入，TS 配置从同一个 `files` 派生，靠 `ignores` 收窄文件集合。
- [ ] 原型证据。`files` 里的 `!**/*.js` 没有排除 JS，两个文件都被匹配。config 对象的 `ignores: ['**/*.js']` 排除了 JS，TS 文件仍被匹配。

### The result you see

- [ ] `createCommonConfig({ files: ['src/**/*.{js,ts}'] })` 产出的 TS 配置只命中 `.ts` 文件。

### Verification

- [ ] unit。新增测试用 `createCommonConfig({ files: ['src/**/*.{js,ts}'] })`，对 `src/mixed.js` 和 `src/mixed.ts` 各跑一次 lintText。通过条件是 JS 没有 `@typescript-eslint/strict-boolean-expressions` 消息，TS 有一条。
- [ ] live。在同一个真实路径 `src/mixed.ts` 上跑 ESLint，观察规则是否命中，并确认 `src/mixed.js` 不命中。
- [ ] perf。指标是 `pnpm run test` 墙钟时间。探针是 5 次运行。trunk 基线在 20 核、1 用户、2026-12-15 测得中位数 3383 ms，范围 3270 到 3437 ms。失败线是中位数超过 6766 ms。限制因素推断为类型感知解析和 worker 启动，受单进程 CPU 约束。

## PR-3 写明 projectService 的消费者契约

### Depends on

- [ ] 无，从 trunk 分出。

### Files it may touch

- [ ] `README.md`

### The one change it builds

- [ ] 新增一节说明类型感知配置要求被检查的 TS 文件出现在 tsconfig 里，说明 `tsconfigRootDir` 用法，给出消费者侧的 `allowDefaultProject` 例子。
- [ ] 按 `GEMINI.md` 第一条，每个规则给一个反例和一个正例。
- [ ] 证据。实测 `examples/outside.ts` 报 `was not found by the project service. Consider either including it in the tsconfig.json or including it in allowDefaultProject.`。

### The result you see

- [ ] README 里能查到这条完整报错和两种修法。

### Verification

- [ ] unit。不适用，本次只改文档。
- [ ] live。用当前配置对 `examples/outside.ts` 跑一次 lintText，把实际报错文字和 README 新节里的文字逐字比对。通过条件是文字一致。
- [ ] perf。不适用，没有运行时路径变更。

## PR-4 清掉规则删除后的残留 API

### Depends on

- [ ] PR-2。

### Files it may touch

- [ ] `src/index.ts`
- [ ] `src/common.ts`
- [ ] `src/node.ts`
- [ ] `src/browser.ts`
- [ ] `src/types.ts`
- [ ] `tests/plugins.test.ts`

### The one change it builds

- [ ] 删掉 `src/index.ts` 第 5 行的孤立分号，补文件末尾换行，统一导出语句空格。
- [ ] 从 `LintStylePlugin` 删掉必填的 `rules` 字段，从三个插件对象删掉空 `rules`，把 `exposes three ESLint plugins` 测试里的 `plugin.rules` 断言改成断言该键不存在。
- [ ] 数据形状从 `LintStylePlugin` 带一个恒空 `rules` 变成只带 `meta` 和 `configs`。
- [ ] 这是公开 API 形状变更，合并前需要操作者确认。

### The result you see

- [ ] 默认导出和命名导出仍解析到同一批插件对象。

### Verification

- [ ] unit。更新后的测试全绿，并新增一条断言默认导出与命名导出指向同一对象。
- [ ] live。跑 `pnpm run typecheck`、`pnpm run test`、`pnpm run lint`，三个都 exit 0。再用 Node 导入 `dist/index.js`，通过条件是导出键与 README 入口表一致。
- [ ] perf。指标和失败线沿用 PR-2。

## 尚未证明的部分

- `pnpm publish` 的生命周期顺序没有原型验证。只验证了 `npm pack --dry-run`。
- `prepack` 和 `prepublishOnly` 都构建时是否发生两次构建，没有测量。
- `ignores` 原型只覆盖 `.js` 和 `.ts`，没有覆盖 `.jsx`、`.mts`、`.cts`、`.tsx` 的真实文件。
- 删除 `rules` 字段是否影响仓库外的消费者，仓库内没有证据。
- 性能基线来自一台 20 核、1 用户的机器，不能直接迁移到其他环境。
