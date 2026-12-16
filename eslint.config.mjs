import { defineConfig, globalIgnores } from 'eslint/config'
import nodePlugin from './dist/node.js'

export default defineConfig([
  globalIgnores(['dist/**', 'node_modules/**']),
  ...nodePlugin.configs.recommended,
])
