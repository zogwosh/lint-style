import { RuleTester } from 'eslint'
import { describe, it } from 'vitest'
import { preferArrayIsArray } from '../src/rules/prefer-array-is-array.js'

RuleTester.describe = describe
RuleTester.it = it

const ruleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
})

ruleTester.run('prefer-array-is-array', preferArrayIsArray, {
  valid: [
    'Array.isArray(list)',
    '!Array.isArray(list)',
    'val instanceof Date',
    'val instanceof Uint8Array',
    'Object.prototype.toString.call(val) === "[object Object]"',
    'class Array {} const ok = x instanceof Array',
    'function check(Array, x) { return x instanceof Array }',
  ],
  invalid: [
    {
      code: 'list instanceof Array',
      output: 'Array.isArray(list)',
      errors: [{ messageId: 'preferArrayIsArray' }],
    },
    {
      code: 'list instanceof globalThis.Array',
      output: 'Array.isArray(list)',
      errors: [{ messageId: 'preferArrayIsArray' }],
    },
    {
      code: 'Object.prototype.toString.call(list) === "[object Array]"',
      output: 'Array.isArray(list)',
      errors: [{ messageId: 'preferArrayIsArray' }],
    },
    {
      code: '"[object Array]" !== ({}).toString.call(list)',
      output: '!Array.isArray(list)',
      errors: [{ messageId: 'preferArrayIsArray' }],
    },
    {
      code: 'list.constructor === Array',
      output: 'Array.isArray(list)',
      errors: [{ messageId: 'preferArrayIsArray' }],
    },
    {
      code: 'list?.constructor?.name !== "Array"',
      output: '!Array.isArray(list)',
      errors: [{ messageId: 'preferArrayIsArray' }],
    },
  ],
})
