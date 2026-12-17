import type { ESLint, Linter, Rule } from "eslint";
import tseslint from "typescript-eslint";
import { syntaxRules, typeAwareRules } from "./style-rules.js";
import {
  ALL_FILES,
  cloneRules,
  PACKAGE_VERSION,
  TS_FILES,
  type LintStylePlugin,
  type StyleOptions,
} from "./types.js";

export const commonRules: Record<string, Rule.RuleModule> = {};

export const lintStyleRulesPlugin: ESLint.Plugin = {
  meta: {
    name: "lint-style",
    version: PACKAGE_VERSION,
  },
  rules: {},
};

function filterTsFiles(files: readonly string[]): string[] {
  return files.filter((pattern: string): boolean => {
    if (
      pattern.endsWith(".js") ||
      pattern.endsWith(".mjs") ||
      pattern.endsWith(".cjs") ||
      pattern.endsWith(".jsx")
    ) {
      return false;
    }
    return true;
  });
}

export function createCommonConfig(
  options: StyleOptions = {},
): Linter.Config[] {
  const files: (string | string[])[] = [...(options.files ?? ALL_FILES)];
  const tsconfigRootDir: string | undefined = options.tsconfigRootDir;
  const rules: Linter.RulesRecord | undefined = cloneRules(options.rules);
  let tsFiles: string[] = TS_FILES;
  if (options.files !== undefined) {
    tsFiles = filterTsFiles(options.files);
  }

  const parserOptions: Record<string, unknown> = {
    projectService: true,
  };
  if (tsconfigRootDir !== undefined) {
    parserOptions.tsconfigRootDir = tsconfigRootDir;
  }

  const configs: Linter.Config[] = [
    {
      name: "lint-style/common",
      files,
      plugins: {
        "lint-style": lintStyleRulesPlugin,
      },
      rules: syntaxRules,
    },
  ];

  if (tsFiles.length > 0) {
    configs.push({
      name: "lint-style/common/typescript",
      files: tsFiles,
      plugins: {
        "@typescript-eslint": tseslint.plugin,
      },
      languageOptions: {
        parser: tseslint.parser as Linter.Parser,
        parserOptions,
      },
      rules: typeAwareRules,
    });
  }

  if (rules !== undefined) {
    configs.push({
      name: "lint-style/common/overrides",
      files,
      rules,
    });
  }

  return configs;
}

export const commonPlugin: LintStylePlugin = {
  meta: {
    name: "lint-style/common",
    version: PACKAGE_VERSION,
  },
  rules: commonRules,
  configs: {
    recommended: createCommonConfig(),
  },
};

export default commonPlugin;
export type { LintStylePlugin, StyleOptions } from "./types.js";
