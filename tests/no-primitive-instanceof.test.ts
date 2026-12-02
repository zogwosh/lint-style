import { RuleTester } from 'eslint'
import { describe, it } from 'vitest'
import { noPrimitiveInstanceof } from '../src/rules/no-primitive-instanceof.js'

RuleTester.describe = describe
RuleTester.it = it

const ruleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
})

ruleTester.run('no-primitive-instanceof', noPrimitiveInstanceof, {
  valid: [
    'typeof x === "string"',
    'typeof x === "number"',
    'typeof x === "boolean"',
    'typeof fn === "function"',
    'x instanceof Date',
    'x instanceof Map',
    'x instanceof CustomClass',
    'class String {} const ok = x instanceof String',
  ],
  invalid: [
    {
      code: 'x instanceof String',
      output: 'typeof x === \'string\'',
      errors: [{ messageId: 'noPrimitiveInstanceof', data: { ctor: 'String', typeofName: 'string' } }],
    },
    {
      code: 'x instanceof Number',
      output: 'typeof x === \'number\'',
      errors: [{ messageId: 'noPrimitiveInstanceof', data: { ctor: 'Number', typeofName: 'number' } }],
    },
    {
      code: 'x instanceof Boolean',
      output: 'typeof x === \'boolean\'',
      errors: [{ messageId: 'noPrimitiveInstanceof', data: { ctor: 'Boolean', typeofName: 'boolean' } }],
    },
    {
      code: 'x instanceof Symbol',
      output: 'typeof x === \'symbol\'',
      errors: [{ messageId: 'noPrimitiveInstanceof', data: { ctor: 'Symbol', typeofName: 'symbol' } }],
    },
    {
      code: 'x instanceof BigInt',
      output: 'typeof x === \'bigint\'',
      errors: [{ messageId: 'noPrimitiveInstanceof', data: { ctor: 'BigInt', typeofName: 'bigint' } }],
    },
    {
      code: 'fn instanceof globalThis.Function',
      output: 'typeof fn === \'function\'',
      errors: [{ messageId: 'noPrimitiveInstanceof', data: { ctor: 'Function', typeofName: 'function' } }],
    },
    {
      code: '(a + b) instanceof String',
      output: 'typeof (a + b) === \'string\'',
      errors: [{ messageId: 'noPrimitiveInstanceof', data: { ctor: 'String', typeofName: 'string' } }],
    },
  ],
})
