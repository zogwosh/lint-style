import type { Linter } from 'eslint'
import { commonRules, createCommonConfig } from './common.js'
import {
  ALL_FILES,
  PACKAGE_VERSION,
  type LintStylePlugin,
  type StyleOptions,
} from './types.js'

export function createBrowserConfig(options: StyleOptions = {}): Linter.Config[] {
  const { files = ALL_FILES, tsconfigRootDir, rules } = options

  const configs: Linter.Config[] = [
    ...createCommonConfig({ files: options.files, tsconfigRootDir }),
    {
      name: 'lint-style/browser',
      files,
      rules: {},
    },
  ]

  if (rules !== undefined) {
    configs.push({
      name: 'lint-style/browser/overrides',
      files,
      rules,
    })
  }

  return configs
}

export const browserPlugin: LintStylePlugin = {
  meta: {
    name: 'lint-style/browser',
    version: PACKAGE_VERSION,
  },
  rules: {
    ...commonRules,
  },
  configs: {
    recommended: createBrowserConfig(),
  },
}

export default browserPlugin
export type { LintStylePlugin, StyleOptions } from './types.js'
