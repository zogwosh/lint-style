import type { ESLint, Linter, Rule } from 'eslint'

export type ReadonlyRuleEntry =
  | Linter.RuleSeverity
  | readonly [Linter.RuleSeverity, ...readonly unknown[]]

export function cloneRules(
  rules: Readonly<Record<string, ReadonlyRuleEntry>> | undefined,
): Linter.RulesRecord | undefined {
  if (rules === undefined) {
    return undefined
  }
  const copy: Linter.RulesRecord = {}
  const names: string[] = Object.keys(rules)
  for (const name of names) {
    const entry: ReadonlyRuleEntry | undefined = rules[name]
    if (entry === undefined) {
      continue
    }
    if (typeof entry === 'string' || typeof entry === 'number') {
      copy[name] = entry
      continue
    }
    const mutable: [Linter.RuleSeverity, ...unknown[]] = [entry[0]]
    let index: number = 1
    while (index < entry.length) {
      const option: unknown = entry[index]
      mutable.push(option)
      index = index + 1
    }
    copy[name] = mutable
  }
  return copy
}

export interface StyleOptions {
  /**
   * Custom file globs to scope the configuration.
   */
  readonly files?: readonly string[]
  /**
   * Optional root directory for TypeScript's projectService.
   */
  readonly tsconfigRootDir?: string
  /**
   * Optional rule overrides.
   */
  readonly rules?: Readonly<Record<string, ReadonlyRuleEntry>>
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

export const TS_FILES: string[] = ['**/*.{ts,mts,cts,tsx}']
export const ALL_FILES: string[] = ['**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}']
export const PACKAGE_VERSION: string = '1.0.0'
