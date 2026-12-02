import type { Rule } from 'eslint'
import { getGlobalIdentifierFromSet, type Expression } from './ast-utils.js'

const PRIMITIVE_CONSTRUCTOR_TO_TYPEOF: Readonly<Record<string, string>> = {
  String: 'string',
  Number: 'number',
  Boolean: 'boolean',
  Symbol: 'symbol',
  BigInt: 'bigint',
  Function: 'function',
}

const PRIMITIVE_CONSTRUCTORS = new Set(Object.keys(PRIMITIVE_CONSTRUCTOR_TO_TYPEOF))

const UNWRAPPED_TYPEOF_NODE_TYPES = new Set([
  'Identifier',
  'Literal',
  'MemberExpression',
  'CallExpression',
  'ChainExpression',
  'ThisExpression',
  'TemplateLiteral',
  'ArrayExpression',
  'ObjectExpression',
])

function needsParenthesesForTypeof(node: Expression): boolean {
  return !UNWRAPPED_TYPEOF_NODE_TYPES.has(node.type)
}

export const noPrimitiveInstanceof: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow `instanceof` with primitive/function constructors; use `typeof` instead',
      recommended: true,
    },
    fixable: 'code',
    schema: [],
    messages: {
      noPrimitiveInstanceof:
        'Do not use `instanceof {{ctor}}`; use `typeof ... === \'{{typeofName}}\'` instead.',
    },
  },
  create(context) {
    const { sourceCode } = context

    return {
      BinaryExpression(node) {
        if (node.operator !== 'instanceof' || node.left.type === 'PrivateIdentifier') {
          return
        }

        const ctor = getGlobalIdentifierFromSet(context, node.right, PRIMITIVE_CONSTRUCTORS)
        if (ctor === null) {
          return
        }

        const typeofName = PRIMITIVE_CONSTRUCTOR_TO_TYPEOF[ctor]
        const leftText = sourceCode.getText(node.left)
        let targetText = leftText
        if (needsParenthesesForTypeof(node.left)) {
          targetText = `(${leftText})`
        }

        context.report({
          node,
          messageId: 'noPrimitiveInstanceof',
          data: { ctor, typeofName },
          fix(fixer) {
            return fixer.replaceText(node, `typeof ${targetText} === '${typeofName}'`)
          },
        })
      },
    }
  },
}

export default noPrimitiveInstanceof
