import type { Rule } from 'eslint'
import {
  EQUALITY_OPERATORS,
  getConstructorNameTarget,
  getConstructorTarget,
  getToStringCallArg,
  isGlobalIdentifierRef,
  isNegatedOperator,
  isStringLiteral,
  type BinaryExpression,
  type Expression,
  type PrivateIdentifier,
} from './ast-utils.js'

export const preferArrayIsArray: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Enforce using `Array.isArray()` instead of `instanceof Array` or legacy Array checks',
      recommended: true,
    },
    fixable: 'code',
    schema: [],
    messages: {
      preferArrayIsArray: 'Use `Array.isArray()` instead of `{{method}}` to check for Array instances.',
    },
  },
  create(context) {
    const { sourceCode } = context

    function reportWithFix(node: BinaryExpression, target: Expression, method: string, negated = false) {
      const targetText = sourceCode.getText(target)
      let replacement = `Array.isArray(${targetText})`
      if (negated) {
        replacement = `!${replacement}`
      }

      context.report({
        node,
        messageId: 'preferArrayIsArray',
        data: { method },
        fix(fixer) {
          return fixer.replaceText(node, replacement)
        },
      })
    }

    return {
      BinaryExpression(node) {
        if (node.operator === 'instanceof') {
          if (node.left.type !== 'PrivateIdentifier' && isGlobalIdentifierRef(context, node.right, 'Array')) {
            reportWithFix(node, node.left, 'instanceof Array')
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
          if (isStringLiteral(expected, '[object Array]')) {
            const arg = getToStringCallArg(context, candidate)
            if (arg !== null) {
              reportWithFix(node, arg, 'Object.prototype.toString.call()', negated)
              return
            }
          }

          if (isStringLiteral(expected, 'Array')) {
            const target = getConstructorNameTarget(candidate)
            if (target !== null) {
              reportWithFix(node, target, '.constructor.name', negated)
              return
            }
          }

          if (isGlobalIdentifierRef(context, expected, 'Array')) {
            const target = getConstructorTarget(candidate)
            if (target !== null) {
              reportWithFix(node, target, '.constructor === Array', negated)
              return
            }
          }
        }
      },
    }
  },
}

export default preferArrayIsArray
