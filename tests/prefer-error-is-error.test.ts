import { RuleTester } from 'eslint'
import { describe, it } from 'vitest'
import { preferErrorIsError } from '../src/rules/prefer-error-is-error.js'

RuleTester.describe = describe
RuleTester.it = it

const ruleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
})

ruleTester.run('prefer-error-is-error', preferErrorIsError, {
  valid: [
    // Preferred check
    'Error.isError(err)',
    '!Error.isError(err)',
    'if (Error.isError(err) && err.name === "TypeError") {}',

    // Concrete Error subclasses (built-in, custom, third-party) are allowed
    'err instanceof TypeError',
    'err instanceof RangeError',
    'err instanceof DOMException',
    'err instanceof CustomError',
    'err instanceof ZodError',
    'err instanceof AxiosError',

    // Non-Error checks
    'val instanceof Date',
    'val instanceof Map',
    'Object.prototype.toString.call(val) === "[object Array]"',
    'val.constructor === Date',
    'val.constructor.name === "TypeError"',

    // Shadowed local Error class/variable should not trigger false positive
    'class Error {} const ok = x instanceof Error',
    'function check(Error, x) { return x instanceof Error }',
    'function check(TypeError, x) { return TypeError.isError(x) }',
  ],
  invalid: [
    // instanceof Error
    {
      code: 'err instanceof Error',
      output: 'Error.isError(err)',
      errors: [{ messageId: 'preferErrorIsError' }],
    },
    {
      code: '!(err instanceof Error)',
      output: '!(Error.isError(err))',
      errors: [{ messageId: 'preferErrorIsError' }],
    },
    {
      code: 'err instanceof globalThis.Error',
      output: 'Error.isError(err)',
      errors: [{ messageId: 'preferErrorIsError' }],
    },
    {
      code: 'err instanceof window.Error',
      output: 'Error.isError(err)',
      errors: [{ messageId: 'preferErrorIsError' }],
    },

    // Object.prototype.toString.call(x) === '[object Error]'
    {
      code: 'Object.prototype.toString.call(err) === "[object Error]"',
      output: 'Error.isError(err)',
      errors: [{ messageId: 'preferErrorIsError' }],
    },
    {
      code: '"[object Error]" !== Object.prototype.toString.call(err)',
      output: '!Error.isError(err)',
      errors: [{ messageId: 'preferErrorIsError' }],
    },
    {
      code: '({}).toString.call(err) === "[object Error]"',
      output: 'Error.isError(err)',
      errors: [{ messageId: 'preferErrorIsError' }],
    },

    // constructor checks
    {
      code: 'err.constructor === Error',
      output: 'Error.isError(err)',
      errors: [{ messageId: 'preferErrorIsError' }],
    },
    {
      code: 'err?.constructor !== Error',
      output: '!Error.isError(err)',
      errors: [{ messageId: 'preferErrorIsError' }],
    },
    {
      code: 'err.constructor.name === "Error"',
      output: 'Error.isError(err)',
      errors: [{ messageId: 'preferErrorIsError' }],
    },
    {
      code: 'err?.constructor?.name !== "Error"',
      output: '!Error.isError(err)',
      errors: [{ messageId: 'preferErrorIsError' }],
    },

    // Built-in subclass .isError() misuse (no autofix since intent is ambiguous)
    {
      code: 'TypeError.isError(err)',
      errors: [{ messageId: 'noSubclassIsError', data: { name: 'TypeError' } }],
    },
    {
      code: 'RangeError.isError(err)',
      errors: [{ messageId: 'noSubclassIsError', data: { name: 'RangeError' } }],
    },
    {
      code: 'globalThis.DOMException.isError(err)',
      errors: [{ messageId: 'noSubclassIsError', data: { name: 'DOMException' } }],
    },
  ],
})
