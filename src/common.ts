import type { ESLint, Linter, Rule } from 'eslint'
import eslintPluginUnicorn from 'eslint-plugin-unicorn'
import tseslint from 'typescript-eslint'
import {
  ALL_FILES,
  PACKAGE_VERSION,
  TS_FILES,
  type LintStylePlugin,
  type StyleOptions,
} from './types.js'

export const commonRules: Record<string, Rule.RuleModule> = {}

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
        unicorn: eslintPluginUnicorn as unknown as ESLint.Plugin,
      },
      rules: {
        'default-case-last': 'error',
        'eqeqeq': ['error', 'always'],
        'max-depth': ['error', 4],
        'no-fallthrough': 'error',
        'no-implicit-coercion': 'error',
        'no-new-native-nonconstructor': 'error',
        'no-shadow-restricted-names': 'error',
        'no-ternary': 'error',
        'no-var': 'error',
        'no-void': ['error', { allowAsStatement: true }],
        'prefer-const': 'error',
        'prefer-exponentiation-operator': 'error',
        'prefer-object-has-own': 'error',
        'prefer-rest-params': 'error',
        'prefer-spread': 'error',
        'preserve-caught-error': 'error',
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
        'unicorn/consistent-function-scoping': 'error',
        'unicorn/error-message': 'error',
        'unicorn/logical-assignment-operators': 'error',
        'unicorn/new-for-builtins': 'error',
        'unicorn/no-abusive-eslint-disable': 'error',
        'unicorn/no-array-callback-reference': 'error',
        'unicorn/no-array-reduce': 'error',
        'unicorn/no-array-reverse': 'error',
        'unicorn/no-array-sort': 'error',
        'unicorn/no-await-expression-member': 'error',
        'unicorn/no-await-in-promise-methods': 'error',
        'unicorn/no-empty-file': 'error',
        'unicorn/no-for-each': 'error',
        'unicorn/no-for-loop': 'error',
        'unicorn/no-instanceof-builtins': 'error',
        'unicorn/no-invalid-fetch-options': 'error',
        'unicorn/no-lonely-if': 'error',
        'unicorn/no-negated-condition': 'error',
        'unicorn/no-new-array': 'error',
        'unicorn/no-object-as-default-parameter': 'error',
        'unicorn/no-single-promise-in-promise-methods': 'error',
        'unicorn/no-typeof-undefined': 'error',
        'unicorn/no-unnecessary-await': 'error',
        'unicorn/no-useless-else': 'error',
        'unicorn/no-useless-undefined': 'error',
        'unicorn/no-using-resource-escape': 'error',
        'unicorn/prefer-abort-signal-any': 'error',
        'unicorn/prefer-abort-signal-timeout': 'error',
        'unicorn/prefer-array-find': 'error',
        'unicorn/prefer-array-flat': 'error',
        'unicorn/prefer-array-flat-map': 'error',
        'unicorn/prefer-array-from-async': 'error',
        'unicorn/prefer-array-some': 'error',
        'unicorn/prefer-at': 'error',
        'unicorn/prefer-bigint-literals': 'error',
        'unicorn/prefer-class-fields': 'error',
        'unicorn/prefer-code-point': 'error',
        'unicorn/prefer-continue': 'error',
        'unicorn/prefer-date-now': 'error',
        'unicorn/prefer-default-parameters': 'error',
        'unicorn/prefer-early-return': 'error',
        'unicorn/prefer-error-is-error': 'error',
        'unicorn/prefer-event-target': 'error',
        'unicorn/prefer-export-from': 'error',
        'unicorn/prefer-group-by': 'error',
        'unicorn/prefer-includes': 'error',
        'unicorn/prefer-iterator-helpers': 'error',
        'unicorn/prefer-math-trunc': 'error',
        'unicorn/prefer-modern-math-apis': 'error',
        'unicorn/prefer-negative-index': 'error',
        'unicorn/prefer-number-properties': 'error',
        'unicorn/prefer-object-from-entries': 'error',
        'unicorn/prefer-optional-catch-binding': 'error',
        'unicorn/prefer-private-class-fields': 'error',
        'unicorn/prefer-promise-try': 'error',
        'unicorn/prefer-promise-with-resolvers': 'error',
        'unicorn/prefer-regexp-test': 'error',
        'unicorn/prefer-response-static-json': 'error',
        'unicorn/prefer-set-has': 'error',
        'unicorn/prefer-set-methods': 'error',
        'unicorn/prefer-set-size': 'error',
        'unicorn/prefer-spread': 'error',
        'unicorn/prefer-string-match-all': 'error',
        'unicorn/prefer-string-raw': 'error',
        'unicorn/prefer-string-replace-all': 'error',
        'unicorn/prefer-string-slice': 'error',
        'unicorn/prefer-string-starts-ends-with': 'error',
        'unicorn/prefer-string-trim-start-end': 'error',
        'unicorn/prefer-structured-clone': 'error',
        'unicorn/prefer-type-error': 'error',
        'unicorn/prefer-url-can-parse': 'error',
        'unicorn/prefer-url-href': 'error',
        'unicorn/prefer-url-search-parameters': 'error',
        'unicorn/require-array-sort-compare': 'error',
        'unicorn/require-text-decoder-streaming': 'error',
        'unicorn/throw-new-error': 'error',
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
        '@typescript-eslint/consistent-type-imports': 'error',
        '@typescript-eslint/no-floating-promises': 'error',
        '@typescript-eslint/no-misused-promises': 'error',
        '@typescript-eslint/no-unnecessary-condition': 'error',
        '@typescript-eslint/prefer-find': 'error',
        '@typescript-eslint/prefer-for-of': 'error',
        '@typescript-eslint/prefer-includes': 'error',
        '@typescript-eslint/prefer-nullish-coalescing': 'error',
        '@typescript-eslint/prefer-optional-chain': 'error',
        '@typescript-eslint/prefer-string-starts-ends-with': 'error',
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
        'unicorn/no-for-loop': 'off',
        'unicorn/prefer-array-find': 'off',
        'unicorn/prefer-includes': 'off',
        'unicorn/prefer-string-starts-ends-with': 'off',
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
