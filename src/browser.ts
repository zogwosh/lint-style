import type { Linter } from "eslint";
import { commonRules, createCommonConfig } from "./common.js";
import {
  ALL_FILES,
  cloneRules,
  PACKAGE_VERSION,
  type LintStylePlugin,
  type StyleOptions,
} from "./types.js";

export function createBrowserConfig(
  options: StyleOptions = {},
): Linter.Config[] {
  const files: (string | string[])[] = [...(options.files ?? ALL_FILES)];
  const tsconfigRootDir: string | undefined = options.tsconfigRootDir;
  const rules: Linter.RulesRecord | undefined = cloneRules(options.rules);

  const configs: Linter.Config[] = [
    ...createCommonConfig({ files: options.files, tsconfigRootDir }),
    {
      name: "lint-style/browser",
      files,
    },
  ];

  if (rules !== undefined) {
    configs.push({
      name: "lint-style/browser/overrides",
      files,
      rules,
    });
  }

  return configs;
}

export const browserPlugin: LintStylePlugin = {
  meta: {
    name: "lint-style/browser",
    version: PACKAGE_VERSION,
  },
  rules: commonRules,
  configs: {
    recommended: createBrowserConfig(),
  },
};

export default browserPlugin;
export type { LintStylePlugin, StyleOptions } from "./types.js";
