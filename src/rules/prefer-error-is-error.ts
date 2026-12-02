import type { Rule } from 'eslint'
import {
  EQUALITY_OPERATORS,
  getConstructorNameTarget,
  getConstructorTarget,
  getGlobalIdentifierFromSet,
  getToStringCallArg,
  isGlobalIdentifierRef,
  isNegatedOperator,
  isProperty,
  isStringLiteral,
  unwrapChain,
  type BinaryExpression,
  type Expression,
  type PrivateIdentifier,
} from './ast-utils.js'

const BUILTIN_ERROR_SUBCLASSES = new Set([
  'AggregateError',
  'DOMException',
  'EvalError',
  'RangeError',
  'ReferenceError',
  'SuppressedError',
  'SyntaxError',
  'TypeError',
  'URIError',
])

export const preferErrorIsError: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Enforce using `Error.isError()` instead of `instanceof Error` or legacy Error checks',
      recommended: true,
    },
    fixable: 'code',
    schema: [],
    messages: {
      preferErrorIsError: 'Use `Error.isError()` instead of `{{method}}` to check for Error instances.',
      noSubclassIsError:
        '`{{name}}.isError()` does not check for `{{name}}` subclasses; use `Error.isError()` or `instanceof {{name}}` instead.',
    },
  },
  create(context) {
    const { sourceCode } = context

    function reportWithFix(node: BinaryExpression, target: Expression, method: string, negated = false) {
      const targetText = sourceCode.getText(target)
      let replacement = `Error.isError(${targetText})`
      if (negated) {
        replacement = `!${replacement}`
      }

      context.report({
        node,
        messageId: 'preferErrorIsError',
        data: { method },
        fix(fixer) {
          return fixer.replaceText(node, replacement)
        },
      })
    }

    return {
      BinaryExpression(node) {
        if (node.operator === 'instanceof') {
          if (node.left.type !== 'PrivateIdentifier' && isGlobalIdentifierRef(context, node.right, 'Error')) {
            reportWithFix(node, node.left, 'instanceof Error')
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
          if (isStringLiteral(expected, '[object Error]')) {
            const arg = getToStringCallArg(context, candidate)
            if (arg !== null) {
              reportWithFix(node, arg, 'Object.prototype.toString.call()', negated)
              return
            }
          }

          if (isStringLiteral(expected, 'Error')) {
            const target = getConstructorNameTarget(candidate)
            if (target !== null) {
              reportWithFix(node, target, '.constructor.name', negated)
              return
            }
          }

          if (isGlobalIdentifierRef(context, expected, 'Error')) {
            const target = getConstructorTarget(candidate)
            if (target !== null) {
              reportWithFix(node, target, '.constructor === Error', negated)
              return
            }
          }
        }
      },

      CallExpression(node) {
        const callee = unwrapChain(node.callee)
        if (callee.type !== 'MemberExpression' || !isProperty(callee, 'isError')) {
          return
        }

        const subclassName = getGlobalIdentifierFromSet(context, callee.object, BUILTIN_ERROR_SUBCLASSES)
        if (subclassName !== null) {
          context.report({
            node,
            messageId: 'noSubclassIsError',
            data: { name: subclassName },
          })
        }
      },
    }
  },
}

export default preferErrorIsError
