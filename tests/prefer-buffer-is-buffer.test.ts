import { RuleTester } from 'eslint'
import { describe, it } from 'vitest'
import { preferBufferIsBuffer } from '../src/rules/prefer-buffer-is-buffer.js'

RuleTester.describe = describe
RuleTester.it = it

const ruleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
})

ruleTester.run('prefer-buffer-is-buffer', preferBufferIsBuffer, {
  valid: [
    'Buffer.isBuffer(chunk)',
    '!Buffer.isBuffer(chunk)',
    'chunk instanceof Uint8Array',
    'class Buffer {} const ok = x instanceof Buffer',
  ],
  invalid: [
    {
      code: 'chunk instanceof Buffer',
      output: 'Buffer.isBuffer(chunk)',
      errors: [{ messageId: 'preferBufferIsBuffer' }],
    },
    {
      code: 'chunk instanceof globalThis.Buffer',
      output: 'Buffer.isBuffer(chunk)',
      errors: [{ messageId: 'preferBufferIsBuffer' }],
    },
    {
      code: 'chunk.constructor === Buffer',
      output: 'Buffer.isBuffer(chunk)',
      errors: [{ messageId: 'preferBufferIsBuffer' }],
    },
    {
      code: 'chunk?.constructor?.name !== "Buffer"',
      output: '!Buffer.isBuffer(chunk)',
      errors: [{ messageId: 'preferBufferIsBuffer' }],
    },
  ],
})
