import type { ESLint, Linter, Rule } from 'eslint'
import tseslint from 'typescript-eslint'
import {
  ALL_FILES,
  PACKAGE_VERSION,
  TS_FILES,
  type LintStylePlugin,
  type StyleOptions,
} from './types.js'

export const commonRules: Record<string, Rule.RuleModule> = {}

export const lintStyleRulesPlugin: ESLint.Plugin = {
  meta: {
    name: 'lint-style',
    version: PACKAGE_VERSION,
  },
  rules: {},
}

function filterTsFiles(files: string[]): string[] {
  return files.filter((pattern) => {
    if (pattern.endsWith('.js') || pattern.endsWith('.mjs') || pattern.endsWith('.cjs') || pattern.endsWith('.jsx')) {
      return false
    }
    return true
  })
}

export function createCommonConfig(options: StyleOptions = {}): Linter.Config[] {
  const { files = ALL_FILES, tsconfigRootDir, rules } = options
  let tsFiles = TS_FILES
  if (options.files !== undefined) {
    tsFiles = filterTsFiles(options.files)
  }

  const parserOptions: Record<string, unknown> = {
    projectService: true,
  }
  if (tsconfigRootDir !== undefined) {
    parserOptions.tsconfigRootDir = tsconfigRootDir
  }

  const configs: Linter.Config[] = [
    {
      name: 'lint-style/common',
      files,
      plugins: {
        'lint-style': lintStyleRulesPlugin,
      },
    },
  ]

  if (tsFiles.length > 0) {
    configs.push({
      name: 'lint-style/common/typescript',
      files: tsFiles,
      languageOptions: {
        parser: tseslint.parser as Linter.Parser,
        parserOptions,
      },
    })
  }

  if (rules !== undefined) {
    configs.push({
      name: 'lint-style/common/overrides',
      files,
      rules,
    })
  }

  return configs
}

export const commonPlugin: LintStylePlugin = {
  meta: {
    name: 'lint-style/common',
    version: PACKAGE_VERSION,
  },
  rules: commonRules,
  configs: {
    recommended: createCommonConfig(),
  },
}

export default commonPlugin
export type { LintStylePlugin, StyleOptions } from './types.js'
