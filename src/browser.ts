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
      rules: {
        'no-restricted-globals': [
          'error',
          {
            name: 'XMLHttpRequest',
            message: 'Use `fetch()` instead of `XMLHttpRequest`.',
          },
          {
            name: 'alert',
            message: 'Use a native `<dialog>` element instead of `alert()`.',
          },
          {
            name: 'confirm',
            message: 'Use a native `<dialog>` element instead of `confirm()`.',
          },
          {
            name: 'prompt',
            message: 'Use a native `<dialog>` element instead of `prompt()`.',
          },
        ],
        'no-restricted-syntax': [
          'error',
          {
            selector: "CallExpression[callee.type='MemberExpression'][callee.object.name='document'][callee.property.name='execCommand']",
            message: 'Use the Clipboard API (`navigator.clipboard`) instead of deprecated `document.execCommand()`.',
          },
        ],
        'unicorn/dom-node-dataset': 'error',
        'unicorn/no-document-cookie': 'error',
        'unicorn/no-invalid-remove-event-listener': 'error',
        'unicorn/prefer-add-event-listener': 'error',
        'unicorn/prefer-blob-reading-methods': 'error',
        'unicorn/prefer-classlist-toggle': 'error',
        'unicorn/prefer-dom-node-append': 'error',
        'unicorn/prefer-dom-node-remove': 'error',
        'unicorn/prefer-dom-node-replace-children': 'error',
        'unicorn/prefer-dom-node-text-content': 'error',
        'unicorn/prefer-global-this': 'error',
        'unicorn/prefer-keyboard-event-key': 'error',
        'unicorn/prefer-location-assign': 'error',
        'unicorn/prefer-modern-dom-apis': 'error',
        'unicorn/prefer-observer-apis': 'error',
        'unicorn/prefer-query-selector': 'error',
        'unicorn/prefer-toggle-attribute': 'error',
        'unicorn/require-passive-events': 'error',
      },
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
