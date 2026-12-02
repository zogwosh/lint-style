import type { Linter } from 'eslint'
import { commonRules, createCommonConfig } from './common.js'
import { preferBufferIsBuffer } from './rules/prefer-buffer-is-buffer.js'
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
        'lint-style/prefer-buffer-is-buffer': 'error',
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
    'prefer-buffer-is-buffer': preferBufferIsBuffer,
  },
  configs: {
    recommended: createNodeConfig(),
  },
}

export default nodePlugin
export type { LintStylePlugin, StyleOptions } from './types.js'
