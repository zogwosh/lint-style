import browserPlugin, { createBrowserConfig } from './browser.js'
import commonPlugin, { createCommonConfig } from './common.js'
import nodePlugin, { createNodeConfig } from './node.js'

export {
  browserPlugin,
  commonPlugin,
  createBrowserConfig,
  createCommonConfig,
  createNodeConfig,
  nodePlugin,
}

export type { LintStylePlugin, StyleOptions } from './types.js'

export default {
  common: commonPlugin,
  node: nodePlugin,
  browser: browserPlugin,
}
