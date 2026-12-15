import browserPlugin from './browser.js'
import commonPlugin from './common.js'
import nodePlugin from './node.js'

export type { LintStylePlugin, StyleOptions } from './types.js'

export default {
  common: commonPlugin,
  node: nodePlugin,
  browser: browserPlugin,
}

export { createBrowserConfig, default as browserPlugin } from './browser.js'
export { createCommonConfig, default as commonPlugin } from './common.js'
export { createNodeConfig, default as nodePlugin } from './node.js'
