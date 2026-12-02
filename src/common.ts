import type { ESLint, Linter, Rule } from 'eslint'
import tseslint from 'typescript-eslint'
import { noPrimitiveInstanceof } from './rules/no-primitive-instanceof.js'
import { preferArrayIsArray } from './rules/prefer-array-is-array.js'
import { preferBufferIsBuffer } from './rules/prefer-buffer-is-buffer.js'
import { preferErrorIsError } from './rules/prefer-error-is-error.js'
import {
  ALL_FILES,
  PACKAGE_VERSION,
  TS_FILES,
  type LintStylePlugin,
  type StyleOptions,
} from './types.js'

export const commonRules: Record<string, Rule.RuleModule> = {
  'no-primitive-instanceof': noPrimitiveInstanceof,
  'prefer-array-is-array': preferArrayIsArray,
  'prefer-error-is-error': preferErrorIsError,
}

export const lintStyleRulesPlugin: ESLint.Plugin = {
  meta: {
    name: 'lint-style',
    version: PACKAGE_VERSION,
  },
  rules: {
    ...commonRules,
    'prefer-buffer-is-buffer': preferBufferIsBuffer,
  },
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
      rules: {
        'default-case-last': 'error',
        'no-fallthrough': 'error',
        'no-restricted-globals': [
          'error',
          {
            name: 'isNaN',
            message: 'Use `Number.isNaN()` instead of global `isNaN()`.',
          },
          {
            name: 'isFinite',
            message: 'Use `Number.isFinite()` instead of global `isFinite()`.',
          },
        ],
        'no-ternary': 'error',
        'use-isnan': [
          'error',
          {
            enforceForSwitchCase: true,
            enforceForIndexOf: true,
          },
        ],
        'valid-typeof': [
          'error',
          {
            requireStringLiterals: true,
          },
        ],
        'lint-style/no-primitive-instanceof': 'error',
        'lint-style/prefer-array-is-array': 'error',
        'lint-style/prefer-error-is-error': 'error',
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
      plugins: {
        '@typescript-eslint': tseslint.plugin as ESLint.Plugin,
      },
      rules: {
        '@typescript-eslint/strict-boolean-expressions': [
          'error',
          {
            allowString: false,
            allowNumber: false,
            allowNullableObject: false,
            allowNullableBoolean: false,
            allowNullableString: false,
            allowNullableNumber: false,
            allowNullableEnum: false,
            allowAny: false,
          },
        ],
        '@typescript-eslint/switch-exhaustiveness-check': [
          'error',
          {
            considerDefaultExhaustiveForUnions: false,
            requireDefaultForNonUnion: true,
          },
        ],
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
