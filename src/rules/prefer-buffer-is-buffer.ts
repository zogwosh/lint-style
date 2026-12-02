import type { Rule } from 'eslint'
import {
  EQUALITY_OPERATORS,
  getConstructorNameTarget,
  getConstructorTarget,
  isGlobalIdentifierRef,
  isNegatedOperator,
  isStringLiteral,
  type BinaryExpression,
  type Expression,
  type PrivateIdentifier,
} from './ast-utils.js'

export const preferBufferIsBuffer: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Enforce using `Buffer.isBuffer()` instead of `instanceof Buffer` in Node.js',
      recommended: true,
    },
    fixable: 'code',
    schema: [],
    messages: {
      preferBufferIsBuffer: 'Use `Buffer.isBuffer()` instead of `{{method}}` to check for Buffer instances.',
    },
  },
  create(context) {
    const { sourceCode } = context

    function reportWithFix(node: BinaryExpression, target: Expression, method: string, negated = false) {
      const targetText = sourceCode.getText(target)
      let replacement = `Buffer.isBuffer(${targetText})`
      if (negated) {
        replacement = `!${replacement}`
      }

      context.report({
        node,
        messageId: 'preferBufferIsBuffer',
        data: { method },
        fix(fixer) {
          return fixer.replaceText(node, replacement)
        },
      })
    }

    return {
      BinaryExpression(node) {
        if (node.operator === 'instanceof') {
          if (node.left.type !== 'PrivateIdentifier' && isGlobalIdentifierRef(context, node.right, 'Buffer')) {
            reportWithFix(node, node.left, 'instanceof Buffer')
          }
          return
        }

        if (!EQUALITY_OPERATORS.has(node.operator)) {
          return
        }

        const negated = isNegatedOperator(node.operator)
        const pairs: Array<[Expression | PrivateIdentifier, Expression | PrivateIdentifier]> = [
          [node.left, node.right],
          [node.right, node.left],
        ]

        for (const [candidate, expected] of pairs) {
          if (isStringLiteral(expected, 'Buffer')) {
            const target = getConstructorNameTarget(candidate)
            if (target !== null) {
              reportWithFix(node, target, '.constructor.name', negated)
              return
            }
          }

          if (isGlobalIdentifierRef(context, expected, 'Buffer')) {
            const target = getConstructorTarget(candidate)
            if (target !== null) {
              reportWithFix(node, target, '.constructor === Buffer', negated)
              return
            }
          }
        }
      },
    }
  },
}

export default preferBufferIsBuffer
