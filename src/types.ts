import type { ESLint, Linter, Rule } from 'eslint'

export interface StyleOptions {
  /**
   * Custom file globs to scope the configuration.
   */
  files?: string[]
  /**
   * Optional root directory for TypeScript's projectService.
   */
  tsconfigRootDir?: string
  /**
   * Optional rule overrides.
   */
  rules?: Linter.RulesRecord
}

export interface LintStylePlugin extends ESLint.Plugin {
  meta: {
    name: string
    version: string
  }
  rules: Record<string, Rule.RuleModule>
  configs: {
    recommended: Linter.Config[]
  }
}

export const TS_FILES = ['**/*.{ts,mts,cts,tsx}']
export const ALL_FILES = ['**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}']
export const PACKAGE_VERSION = '1.0.0'
