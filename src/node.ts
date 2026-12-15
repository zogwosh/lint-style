import type { Linter } from 'eslint'
import { commonRules, createCommonConfig } from './common.js'
import {
  ALL_FILES,
  PACKAGE_VERSION,
  type LintStylePlugin,
  type StyleOptions,
} from './types.js'

export function createNodeConfig(options: StyleOptions = {}): Linter.Config[] {
  const { files = ALL_FILES, tsconfigRootDir, rules } = options

  const configs: Linter.Config[] = [
    ...createCommonConfig({ files: options.files, tsconfigRootDir }),
    {
      name: 'lint-style/node',
      files,
      rules: {
        'no-restricted-syntax': [
          'error',
          {
            selector: "BinaryExpression[operator='instanceof'][right.name='Buffer']",
            message: 'Use `Buffer.isBuffer()` instead of `instanceof Buffer`.',
          },
        ],
        'unicorn/consistent-assert': 'error',
        'unicorn/no-new-buffer': 'error',
        'unicorn/no-process-exit': 'error',
        'unicorn/prefer-module': 'error',
        'unicorn/prefer-node-protocol': 'error',
        'unicorn/prefer-top-level-await': 'error',
      },
    },
  ]

  if (rules !== undefined) {
    configs.push({
      name: 'lint-style/node/overrides',
      files,
      rules,
    })
  }

  return configs
}

export const nodePlugin: LintStylePlugin = {
  meta: {
    name: 'lint-style/node',
    version: PACKAGE_VERSION,
  },
  rules: {
    ...commonRules,
  },
  configs: {
    recommended: createNodeConfig(),
  },
}

export default nodePlugin
export type { LintStylePlugin, StyleOptions } from './types.js'
