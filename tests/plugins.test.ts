import { ESLint } from 'eslint'
import { defineConfig } from 'eslint/config'
import { describe, expect, it } from 'vitest'
import browserPlugin, { createBrowserConfig } from '../src/browser.js'
import commonPlugin, { createCommonConfig } from '../src/common.js'
import rootExports from '../src/index.js'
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
  it('exposes three ESLint plugins with prefer-error-is-error rule', () => {
    expect(commonPlugin.meta.name).toBe('lint-style/common')
    expect(nodePlugin.meta.name).toBe('lint-style/node')
    expect(browserPlugin.meta.name).toBe('lint-style/browser')

    expect(rootExports.common).toBe(commonPlugin)
    expect(rootExports.node).toBe(nodePlugin)
    expect(rootExports.browser).toBe(browserPlugin)

    for (const plugin of [commonPlugin, nodePlugin, browserPlugin]) {
      expect(plugin.rules['prefer-error-is-error']).toBeDefined()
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

  it('enforces lint-style/prefer-error-is-error across common, node, and browser', async () => {
    for (const plugin of [commonPlugin, nodePlugin, browserPlugin]) {
      const bad = await lintText('export const check = (e) => e instanceof Error\n', plugin.configs.recommended)
      expect(bad.messages.map((m) => m.ruleId)).toEqual(['lint-style/prefer-error-is-error'])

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
    // Use an existing TS file path inside tsconfig.json so projectService resolves types cleanly
    const tsFilePath = 'src/index.ts'

    const validTs = [
      'export function check(flag: boolean, text: string, obj: { a: number } | null): string | false {',
      '  if (flag) {',
      '    return text',
      '  }',
      '  if (text.length > 0 && obj !== null) {',
      '    return flag && text',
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
        'lint-style/prefer-array-is-array',
        'lint-style/no-primitive-instanceof',
        'use-isnan',
        'valid-typeof',
        'no-restricted-globals',
        'no-restricted-globals',
      ])
    }

    const bufferCheck = 'export const isBuf = (x) => x instanceof Buffer\n'
    const nodeRes = await lintText(bufferCheck, nodePlugin.configs.recommended, 'buf.js')
    expect(nodeRes.messages.map((m) => m.ruleId)).toEqual(['lint-style/prefer-buffer-is-buffer'])

    const browserRes = await lintText(bufferCheck, browserPlugin.configs.recommended, 'buf.js')
    expect(browserRes.messages).toEqual([])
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
    expect(bad.messages.map((m) => m.ruleId)).toEqual(['lint-style/prefer-error-is-error'])
  })
})
