import { ESLint } from 'eslint'
import { defineConfig } from 'eslint/config'
import { describe, expect, it } from 'vitest'
import browserPlugin, { createBrowserConfig } from '../src/browser.js'
import commonPlugin, { createCommonConfig } from '../src/common.js'
import rootExports, {
  browserPlugin as namedBrowserPlugin,
  commonPlugin as namedCommonPlugin,
  nodePlugin as namedNodePlugin,
} from '../src/index.js'
import nodePlugin, { createNodeConfig } from '../src/node.js'

async function lintText(
  code: string,
  config: ESLint.Options['overrideConfig'],
  filePath = 'example.js',
  fix = false,
) {
  const eslint = new ESLint({
    overrideConfigFile: true,
    overrideConfig: config,
    fix,
  })
  const [result] = await eslint.lintText(code, { filePath })
  return result
}

describe('lint-style plugins', () => {
  it('exposes three ESLint plugins with recommended flat configs', () => {
    expect(commonPlugin.meta.name).toBe('lint-style/common')
    expect(nodePlugin.meta.name).toBe('lint-style/node')
    expect(browserPlugin.meta.name).toBe('lint-style/browser')

    expect(rootExports.common).toBe(commonPlugin)
    expect(rootExports.node).toBe(nodePlugin)
    expect(rootExports.browser).toBe(browserPlugin)
    expect(rootExports.common).toBe(namedCommonPlugin)
    expect(rootExports.node).toBe(namedNodePlugin)
    expect(rootExports.browser).toBe(namedBrowserPlugin)

    for (const plugin of [commonPlugin, nodePlugin, browserPlugin]) {
      expect('rules' in plugin).toBe(false)
      expect(Array.isArray(plugin.configs.recommended)).toBe(true)
    }
  })

  it('composes common and typescript into node and browser configs', () => {
    expect(commonPlugin.configs.recommended.map((c) => c.name)).toEqual([
      'lint-style/common',
      'lint-style/common/typescript',
    ])
    expect(nodePlugin.configs.recommended.map((c) => c.name)).toEqual([
      'lint-style/common',
      'lint-style/common/typescript',
      'lint-style/node',
    ])
    expect(browserPlugin.configs.recommended.map((c) => c.name)).toEqual([
      'lint-style/common',
      'lint-style/common/typescript',
      'lint-style/browser',
    ])
  })

  it('enforces unicorn/prefer-error-is-error across common, node, and browser', async () => {
    for (const plugin of [commonPlugin, nodePlugin, browserPlugin]) {
      const bad = await lintText('export const check = (e) => e instanceof Error\n', plugin.configs.recommended)
      expect(bad.messages.map((m) => m.ruleId)).toEqual(['unicorn/prefer-error-is-error'])

      const fixed = await lintText(
        'export const check = (e) => e instanceof Error\n',
        plugin.configs.recommended,
        'example.js',
        true,
      )
      expect(fixed.output).toBe('export const check = (e) => Error.isError(e)\n')

      const subclass = await lintText(
        'export const check = (e) => e instanceof TypeError\n',
        plugin.configs.recommended,
      )
      expect(subclass.messages).toEqual([])
    }
  })

  it('disallows all ternary expressions across common, node, and browser', async () => {
    for (const plugin of [commonPlugin, nodePlugin, browserPlugin]) {
      const res = await lintText(
        'export const label = (ok) => (ok ? "yes" : "no")\n',
        plugin.configs.recommended,
      )
      expect(res.messages.map((m) => m.ruleId)).toEqual(['no-ternary'])
    }
  })

  it('enforces strict boolean expressions in TypeScript files', async () => {
    const tsFilePath = 'src/index.ts'

    const validTs = [
      'export function check(flag: boolean, otherFlag: boolean, text: string, obj: { a: number } | null): string | false {',
      '  if (flag) {',
      '    return text',
      '  }',
      '  if (text.length > 0 && obj !== null) {',
      '    return otherFlag && text',
      '  }',
      '  return false',
      '}',
      '',
    ].join('\n')

    const validRes = await lintText(validTs, nodePlugin.configs.recommended, tsFilePath)
    expect(validRes.messages).toEqual([])

    const invalidTs = [
      'export function bad(flag: boolean, text: string, num: number, obj: { a: number } | null): void {',
      '  if (text) {}',
      '  if (num) {}',
      '  if (obj) {}',
      '  const a = text && "ok"',
      '  if (flag && text) {}',
      '  void a',
      '}',
      '',
    ].join('\n')

    const invalidRes = await lintText(invalidTs, nodePlugin.configs.recommended, tsFilePath)
    const ruleIds = invalidRes.messages.map((m) => m.ruleId)
    expect(ruleIds).toEqual([
      '@typescript-eslint/strict-boolean-expressions',
      '@typescript-eslint/strict-boolean-expressions',
      '@typescript-eslint/strict-boolean-expressions',
      '@typescript-eslint/strict-boolean-expressions',
      '@typescript-eslint/strict-boolean-expressions',
    ])
  })

  it('does not apply TypeScript rules to JS files matched by a mixed glob', async () => {
    const config = createCommonConfig({ files: ['src/**/*.{js,ts}'] })
    const code = 'export function check(text = "") { if (text) {} }\n'

    const jsRes = await lintText(code, config, 'src/mixed.js')
    expect(jsRes.messages.map((m) => m.ruleId)).toEqual([])

    const tsRes = await lintText(code, config, 'src/index.ts')
    expect(tsRes.messages.map((m) => m.ruleId)).toEqual(['@typescript-eslint/strict-boolean-expressions'])
  })

  it('enforces exhaustive switch branches, default-case-last, and no-fallthrough', async () => {
    const tsFilePath = 'src/index.ts'

    const validSwitch = [
      'type Status = \'pending\' | \'ok\' | \'fail\'',
      'export function describeStatus(status: Status): number {',
      '  switch (status) {',
      '    case \'pending\':',
      '      return 0',
      '    case \'ok\':',
      '      return 1',
      '    case \'fail\':',
      '      return 2',
      '  }',
      '}',
      '',
    ].join('\n')

    const validRes = await lintText(validSwitch, nodePlugin.configs.recommended, tsFilePath)
    expect(validRes.messages).toEqual([])

    const missingUnionCaseWithDefault = [
      'type Status = \'pending\' | \'ok\' | \'fail\'',
      'export function describeStatus(status: Status): number {',
      '  switch (status) {',
      '    case \'pending\':',
      '      return 0',
      '    case \'ok\':',
      '      return 1',
      '    default:',
      '      return -1',
      '  }',
      '}',
      '',
    ].join('\n')

    const unionRes = await lintText(missingUnionCaseWithDefault, nodePlugin.configs.recommended, tsFilePath)
    expect(unionRes.messages.map((m) => m.ruleId)).toEqual(['@typescript-eslint/switch-exhaustiveness-check'])

    const nonUnionMissingDefault = [
      'export function labelCode(code: number): string {',
      '  switch (code) {',
      '    case 200:',
      '      return \'ok\'',
      '  }',
      '  return \'other\'',
      '}',
      '',
    ].join('\n')

    const nonUnionRes = await lintText(nonUnionMissingDefault, nodePlugin.configs.recommended, tsFilePath)
    expect(nonUnionRes.messages.map((m) => m.ruleId)).toEqual(['@typescript-eslint/switch-exhaustiveness-check'])

    const defaultNotLastAndFallthrough = [
      'export function badSwitch(code) {',
      '  let out = 0',
      '  switch (code) {',
      '    default:',
      '      out = -1',
      '      break',
      '    case 1:',
      '      out = 1',
      '    case 2:',
      '      out = 2',
      '      break',
      '  }',
      '  return out',
      '}',
      '',
    ].join('\n')

    const jsRes = await lintText(defaultNotLastAndFallthrough, nodePlugin.configs.recommended, 'example.js')
    expect(jsRes.messages.map((m) => m.ruleId)).toEqual(['default-case-last', 'no-fallthrough'])
  })

  it('enforces type-check rules in common and Buffer.isBuffer only in node', async () => {
    const badCommonTypes = [
      'export const a = (x) => x instanceof Array',
      'export const b = (x) => x instanceof String',
      'export const c = (x) => x === NaN',
      'export const d = (x) => typeof x === "undefiend"',
      'export const e = (x) => isNaN(x)',
      'export const f = (x) => isFinite(x)',
      '',
    ].join('\n')

    for (const plugin of [commonPlugin, nodePlugin, browserPlugin]) {
      const res = await lintText(badCommonTypes, plugin.configs.recommended, 'types.js')
      expect(res.messages.map((m) => m.ruleId)).toEqual([
        'unicorn/no-instanceof-builtins',
        'unicorn/no-instanceof-builtins',
        'use-isnan',
        'valid-typeof',
        'unicorn/prefer-number-properties',
        'unicorn/prefer-number-properties',
      ])
    }

    const bufferCheck = 'export const isBuf = (x) => x instanceof Buffer\n'
    const nodeRes = await lintText(bufferCheck, nodePlugin.configs.recommended, 'buf.js')
    expect(nodeRes.messages.map((m) => m.ruleId)).toEqual(['no-restricted-syntax'])

    const browserRes = await lintText(bufferCheck, browserPlugin.configs.recommended, 'buf.js')
    expect(browserRes.messages).toEqual([])
  })

  it('enforces nullish check rules across JS and TypeScript files', async () => {
    const badJsNullish = [
      'export const a = (x) => x == null',
      'export const b = (x) => x != undefined',
      'export const c = (x) => x === void 0',
      'export const e = (x) => typeof x === "undefined"',
      'export function f() { const undefined = 1; return undefined }',
      '',
    ].join('\n')

    for (const plugin of [commonPlugin, nodePlugin, browserPlugin]) {
      const res = await lintText(badJsNullish, plugin.configs.recommended, 'nullish.js')
      expect(res.messages.map((m) => m.ruleId)).toEqual([
        'eqeqeq',
        'eqeqeq',
        'no-void',
        'unicorn/no-typeof-undefined',
        'no-shadow-restricted-names',
        'unicorn/no-useless-undefined',
      ])
    }

    const tsFilePath = 'src/index.ts'
    const badTsNullish = [
      'export function bad(x: string, obj: { a?: { b: number } } | undefined, opt: string | undefined): number {',
      '  if (x === null) {',
      '    return 0',
      '  }',
      '  if (obj !== undefined && obj.a !== undefined) {',
      '    return obj.a.b',
      '  }',
      '  const val = opt !== undefined ? opt : "fallback"',
      '  void val',
      '  return 1',
      '}',
      '',
    ].join('\n')

    const tsRes = await lintText(badTsNullish, nodePlugin.configs.recommended, tsFilePath)
    expect(tsRes.messages.map((m) => m.ruleId)).toEqual([
      '@typescript-eslint/no-unnecessary-condition',
      '@typescript-eslint/prefer-optional-chain',
      'no-ternary',
      'unicorn/no-negated-condition',
      '@typescript-eslint/prefer-nullish-coalescing',
    ])
  })

  it('runs cleanly in ESLint v10 with both spread and defineConfig extends syntax', async () => {
    const config = defineConfig([
      {
        plugins: {
          'lint-node': nodePlugin,
          'lint-browser': browserPlugin,
        },
        extends: ['lint-node/recommended'],
      },
      ...createNodeConfig({ files: ['src/server/**/*.js'] }),
      ...createBrowserConfig({ files: ['src/client/**/*.js'] }),
      ...createCommonConfig({ files: ['src/shared/**/*.js'] }),
    ])

    const ok = await lintText('export const check = (e) => Error.isError(e)\n', config, 'src/server/index.js')
    expect(ok.messages).toEqual([])

    const bad = await lintText('export const check = (e) => e instanceof Error\n', config, 'src/client/index.js')
    expect(bad.messages.map((m) => m.ruleId)).toEqual(['unicorn/prefer-error-is-error'])
  })

  it('enforces ESNext core and unicorn modern syntax rules across common, node, and browser', async () => {
    const badJs = [
      'export function run(obj, fn, args, str) {',
      '  var count = 1',
      '  let fixed = 2',
      '  const flag = !!str',
      '  const sym = new Symbol("id")',
      '  const hasKey = Object.prototype.hasOwnProperty.call(obj, "a")',
      '  const power = Math.pow(count, fixed)',
      '  const parsedInt = parseInt(str, 10)',
      '  const parsedFloat = parseFloat(str)',
      '  const applied = fn.apply(undefined, args)',
      '  const rest = arguments[0]',
      '  const last = args[args.length - 1]',
      '  const cloned = JSON.parse(JSON.stringify(obj))',
      '  const now = new Date().getTime()',
      '  try {',
      '    return [flag, sym, hasKey, power, parsedInt, parsedFloat, applied, rest, last, cloned, now]',
      '  } catch (err) {',
      '    throw new Error("failed")',
      '  }',
      '}',
      '',
    ].join('\n')

    for (const plugin of [commonPlugin, nodePlugin, browserPlugin]) {
      const res = await lintText(badJs, plugin.configs.recommended, 'esnext.js')
      expect(res.messages.map((m) => m.ruleId)).toEqual([
        'no-var',
        'prefer-const',
        'no-implicit-coercion',
        'unicorn/new-for-builtins',
        'no-new-native-nonconstructor',
        'prefer-object-has-own',
        'prefer-exponentiation-operator',
        'unicorn/prefer-number-properties',
        'prefer-spread',
        'prefer-rest-params',
        'unicorn/prefer-at',
        'unicorn/prefer-structured-clone',
        'unicorn/prefer-date-now',
        'unicorn/prefer-optional-catch-binding',
        'preserve-caught-error',
      ])
    }

    const validJs = [
      'export function run(obj, fn, args, str, ...rest) {',
      '  const count = 1',
      '  const fixed = 2',
      '  const flag = Boolean(str)',
      '  const sym = Symbol("id")',
      '  const hasKey = Object.hasOwn(obj, "a")',
      '  const power = count ** fixed',
      '  const parsedInt = Number.parseInt(str, 10)',
      '  const parsedFloat = Number.parseFloat(str)',
      '  const applied = fn(...args)',
      '  const last = args.at(-1)',
      '  const cloned = structuredClone(obj)',
      '  const now = Date.now()',
      '  try {',
      '    return [flag, sym, hasKey, power, parsedInt, parsedFloat, applied, rest.length, last, cloned, now]',
      '  } catch (err) {',
      '    throw new Error("failed", { cause: err })',
      '  }',
      '}',
      '',
    ].join('\n')

    const validRes = await lintText(validJs, commonPlugin.configs.recommended, 'esnext.js')
    expect(validRes.messages).toEqual([])
  })

  it('enforces environment-specific modern rules in node and browser', async () => {
    const badNode = 'import fs from "fs"\nexport { fs }\n'
    const nodeRes = await lintText(badNode, nodePlugin.configs.recommended, 'node-test.js')
    expect(nodeRes.messages.map((m) => m.ruleId)).toEqual([
      'unicorn/prefer-node-protocol',
      'unicorn/prefer-export-from',
    ])

    const badBrowser = [
      'export function mount(el) {',
      '  const target = document.getElementById("app")',
      '  target.appendChild(el)',
      '  return window.location.href',
      '}',
      '',
    ].join('\n')
    const browserRes = await lintText(badBrowser, browserPlugin.configs.recommended, 'browser-test.js')
    expect(browserRes.messages.map((m) => m.ruleId)).toEqual([
      'unicorn/prefer-query-selector',
      'unicorn/prefer-dom-node-append',
      'unicorn/prefer-global-this',
    ])
  })

  it('enforces ESNext TypeScript rules for includes, startsWith/endsWith, find, and for-of', async () => {
    const tsFilePath = 'src/index.ts'

    const badTs = [
      'export function bad(list: number[], text: string): boolean {',
      '  const hasOne = list.indexOf(1) !== -1',
      '  const starts = text.slice(0, 2) === "ab"',
      '  const firstEven = list.filter((n) => n % 2 === 0)[0]',
      '  let total = 0',
      '  for (let i = 0; i < list.length; i++) {',
      '    total += list[i]',
      '  }',
      '  return hasOne && starts && firstEven > 0 && total > 0',
      '}',
      '',
    ].join('\n')

    const badRes = await lintText(badTs, nodePlugin.configs.recommended, tsFilePath)
    expect(badRes.messages.map((m) => m.ruleId)).toEqual([
      '@typescript-eslint/prefer-includes',
      '@typescript-eslint/prefer-string-starts-ends-with',
      '@typescript-eslint/prefer-find',
      '@typescript-eslint/prefer-for-of',
    ])

    const validTs = [
      'export function good(list: number[], text: string): boolean {',
      '  const hasOne = list.includes(1)',
      '  const starts = text.startsWith("ab")',
      '  const firstEven = list.find((n) => n % 2 === 0)',
      '  let total = 0',
      '  for (const item of list) {',
      '    total += item',
      '  }',
      '  return hasOne && starts && firstEven !== undefined && total > 0',
      '}',
      '',
    ].join('\n')

    const validRes = await lintText(validTs, nodePlugin.configs.recommended, tsFilePath)
    expect(validRes.messages).toEqual([])
  })

  it('enforces flat control flow rules across common, node, and browser', async () => {
    const badControlFlow = [
      'export function check(a, b) {',
      '  if (a) {',
      '    return 1',
      '  } else {',
      '    return 2',
      '  }',
      '}',
      '',
      'export function wrap(user, save, log) {',
      '  if (user !== null) {',
      '    log(user)',
      '    save(user)',
      '  }',
      '}',
      '',
      'export function loop(items, run, log) {',
      '  for (const item of items) {',
      '    if (item !== null) {',
      '      log(item)',
      '      run(item)',
      '    }',
      '  }',
      '}',
      '',
      'export function lonely(a, b, fn) {',
      '  if (a) {',
      '    if (b) {',
      '      fn(2)',
      '    }',
      '  }',
      '  return 0',
      '}',
      '',
      'export function tooDeep(a, b, c, d, e, fn) {',
      '  if (a) {',
      '    fn(1)',
      '    if (b) {',
      '      fn(2)',
      '      if (c) {',
      '        fn(3)',
      '        if (d) {',
      '          fn(4)',
      '          if (e) {',
      '            fn(5)',
      '          }',
      '        }',
      '      }',
      '    }',
      '  }',
      '  return 0',
      '}',
      '',
    ].join('\n')

    for (const plugin of [commonPlugin, nodePlugin, browserPlugin]) {
      const res = await lintText(badControlFlow, plugin.configs.recommended, 'control-flow.js')
      expect(res.messages.map((m) => m.ruleId)).toEqual([
        'unicorn/no-useless-else',
        'unicorn/prefer-early-return',
        'unicorn/prefer-continue',
        'unicorn/no-lonely-if',
        'max-depth',
      ])
    }
  })

  it('enforces ES2023-2025 and modern Web standard rules', async () => {
    const badModern = [
      'export function sortAndReverse(items) {',
      '  const a = items.sort((x, y) => x - y)',
      '  const b = items.reverse()',
      '  return [a, b]',
      '}',
      '',
      'export function deferred() {',
      '  let resolve',
      '  let reject',
      '  const promise = new Promise((res, rej) => {',
      '    resolve = res',
      '    reject = rej',
      '  })',
      '  return { promise, resolve, reject }',
      '}',
      '',
      'export function isValidUrl(input) {',
      '  try {',
      '    new URL(input)',
      '    return true',
      '  } catch {',
      '    return false',
      '  }',
      '}',
      '',
      'export function makeJson(data) {',
      '  return new Response(JSON.stringify(data), {',
      '    headers: { "content-type": "application/json" },',
      '  })',
      '}',
      '',
    ].join('\n')

    for (const plugin of [commonPlugin, nodePlugin, browserPlugin]) {
      const res = await lintText(badModern, plugin.configs.recommended, 'modern.js')
      expect(res.messages.map((m) => m.ruleId)).toEqual([
        'unicorn/no-array-sort',
        'unicorn/no-array-reverse',
        'unicorn/prefer-promise-with-resolvers',
        'unicorn/prefer-url-can-parse',
        'unicorn/prefer-response-static-json',
      ])
    }
  })

  it('enforces async, stream, and array safety rules', async () => {
    const badSafety = [
      'export async function fetchAll(a, b, p, items, url) {',
      '  const both = await Promise.all([await a(), await b()])',
      '  const single = await Promise.all([p])',
      '  const val = await 123',
      '  const hasMatch = items.filter((x) => x > 0).length > 0',
      '  const response = await fetch(url)',
      '  const decoder = new TextDecoder()',
      '  let text = ""',
      '  for await (const chunk of response.body) {',
      '    text += decoder.decode(chunk)',
      '  }',
      '  return [both, single, val, hasMatch, text]',
      '}',
      '',
    ].join('\n')

    for (const plugin of [commonPlugin, nodePlugin, browserPlugin]) {
      const res = await lintText(badSafety, plugin.configs.recommended, 'safety.js')
      expect(res.messages.map((m) => m.ruleId)).toEqual([
        'unicorn/no-await-in-promise-methods',
        'unicorn/no-await-in-promise-methods',
        'unicorn/no-single-promise-in-promise-methods',
        'unicorn/no-unnecessary-await',
        'unicorn/prefer-array-some',
        'unicorn/require-text-decoder-streaming',
      ])
    }

    const nodeBuf = await lintText('export const b = new Buffer(8)\n', nodePlugin.configs.recommended, 'buf-old.js')
    expect(nodeBuf.messages.map((m) => m.ruleId)).toEqual(['unicorn/no-new-buffer'])

    const browserCookie = await lintText('globalThis.document.cookie = "a=1"\n', browserPlugin.configs.recommended, 'cookie.js')
    expect(browserCookie.messages.map((m) => m.ruleId)).toEqual(['unicorn/no-document-cookie'])
  })

  it('enforces additional modern JS, browser, and TypeScript rules', async () => {
    const badExtraJs = [
      'export function extras(a, str, arr) {',
      '  a = a ?? "fallback"',
      '  const n = BigInt(10)',
      '  const c = str.charCodeAt(0)',
      '  const flat = [].concat(...arr)',
      '  return [a, n, c, flat]',
      '}',
      '',
    ].join('\n')

    for (const plugin of [commonPlugin, nodePlugin, browserPlugin]) {
      const res = await lintText(badExtraJs, plugin.configs.recommended, 'extras.js')
      expect(res.messages.map((m) => m.ruleId)).toEqual([
        'unicorn/logical-assignment-operators',
        'unicorn/prefer-bigint-literals',
        'unicorn/prefer-code-point',
        'unicorn/prefer-array-flat',
        'unicorn/prefer-spread',
      ])
    }

    const badBrowserDom = [
      'export function handle(parent, el) {',
      '  parent.removeChild(el)',
      '  el.addEventListener("keydown", (e) => e.keyCode === 13)',
      '}',
      '',
    ].join('\n')
    const browserRes = await lintText(badBrowserDom, browserPlugin.configs.recommended, 'dom-extra.js')
    expect(browserRes.messages.map((m) => m.ruleId)).toEqual([
      'unicorn/prefer-dom-node-remove',
      'unicorn/prefer-keyboard-event-key',
    ])

    const tsFilePath = 'src/index.ts'
    const badAsyncTs = [
      'import { StyleOptions } from "./types.js"',
      'async function work(): Promise<void> {}',
      'export function run(opts: StyleOptions): void {',
      '  work()',
      '  void opts',
      '}',
      '',
    ].join('\n')
    const tsRes = await lintText(badAsyncTs, nodePlugin.configs.recommended, tsFilePath)
    expect(tsRes.messages.map((m) => m.ruleId)).toEqual([
      '@typescript-eslint/consistent-type-imports',
      '@typescript-eslint/no-floating-promises',
    ])
  })

  it('enforces modern browser API rules and bans legacy browser globals/methods', async () => {
    const badLegacyBrowser = [
      'export function legacy(el, url) {',
      '  const xhr = new XMLHttpRequest()',
      '  alert("hi")',
      '  document.execCommand("copy")',
      '  const uid = el.getAttribute("data-user-id")',
      '  location.href = url',
      '  return [xhr, uid]',
      '}',
      '',
    ].join('\n')

    const res = await lintText(badLegacyBrowser, browserPlugin.configs.recommended, 'legacy-browser.js')
    expect(res.messages.map((m) => m.ruleId)).toEqual([
      'no-restricted-globals',
      'no-restricted-globals',
      'no-restricted-syntax',
      'unicorn/dom-node-dataset',
      'unicorn/prefer-location-assign',
    ])
  })
})
