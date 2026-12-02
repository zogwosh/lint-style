import type { Rule, Scope } from 'eslint'

export type BinaryExpression = Parameters<NonNullable<Rule.RuleListener['BinaryExpression']>>[0]
export type Expression = BinaryExpression['right']
export type MemberExpression = Extract<Expression, { type: 'MemberExpression' }>
export type PrivateIdentifier = Extract<BinaryExpression['left'], { type: 'PrivateIdentifier' }>
export type Super = Extract<MemberExpression['object'], { type: 'Super' }>
export type ScopeNode = Parameters<Rule.RuleContext['sourceCode']['getScope']>[0]

export const GLOBAL_OBJECTS = new Set(['globalThis', 'window', 'self'])
export const EQUALITY_OPERATORS = new Set(['===', '!==', '==', '!='])

export function unwrapChain(
  node: Expression | PrivateIdentifier | Super,
): Expression | PrivateIdentifier | Super {
  if (node.type === 'ChainExpression') {
    return node.expression
  }
  return node
}

export function isShadowed(context: Rule.RuleContext, node: ScopeNode, name: string): boolean {
  let scope: Scope.Scope | null = context.sourceCode.getScope(node)
  while (scope !== null && scope.type !== 'global') {
    if (scope.set.has(name)) {
      return true
    }
    scope = scope.upper
  }
  return false
}

export function isGlobalIdentifierRef(
  context: Rule.RuleContext,
  node: Expression | PrivateIdentifier | Super,
  targetName: string,
): boolean {
  const unwrapped = unwrapChain(node)

  if (unwrapped.type === 'Identifier' && unwrapped.name === targetName) {
    return !isShadowed(context, unwrapped, targetName)
  }

  if (
    unwrapped.type === 'MemberExpression'
    && !unwrapped.computed
    && unwrapped.object.type === 'Identifier'
    && GLOBAL_OBJECTS.has(unwrapped.object.name)
    && unwrapped.property.type === 'Identifier'
    && unwrapped.property.name === targetName
  ) {
    return !isShadowed(context, unwrapped.object, unwrapped.object.name)
  }

  return false
}

export function getGlobalIdentifierFromSet(
  context: Rule.RuleContext,
  node: Expression | PrivateIdentifier | Super,
  names: ReadonlySet<string>,
): string | null {
  const unwrapped = unwrapChain(node)

  if (unwrapped.type === 'Identifier' && names.has(unwrapped.name)) {
    if (isShadowed(context, unwrapped, unwrapped.name)) {
      return null
    }
    return unwrapped.name
  }

  if (
    unwrapped.type === 'MemberExpression'
    && !unwrapped.computed
    && unwrapped.object.type === 'Identifier'
    && GLOBAL_OBJECTS.has(unwrapped.object.name)
    && unwrapped.property.type === 'Identifier'
    && names.has(unwrapped.property.name)
  ) {
    if (isShadowed(context, unwrapped.object, unwrapped.object.name)) {
      return null
    }
    return unwrapped.property.name
  }

  return null
}

export function isProperty(node: MemberExpression, propName: string): boolean {
  if (!node.computed && node.property.type === 'Identifier') {
    return node.property.name === propName
  }
  if (node.computed && node.property.type === 'Literal' && node.property.value === propName) {
    return true
  }
  return false
}

export function isStringLiteral(
  node: Expression | PrivateIdentifier | Super,
  value: string,
): boolean {
  return node.type === 'Literal' && node.value === value
}

export function isNegatedOperator(operator: string): boolean {
  return operator === '!==' || operator === '!='
}

/**
 * Matches `Object.prototype.toString.call(arg)` or `({}).toString.call(arg)`
 * and returns the single non-spread argument node.
 */
export function getToStringCallArg(
  context: Rule.RuleContext,
  node: Expression | PrivateIdentifier | Super,
): Expression | null {
  const unwrapped = unwrapChain(node)
  if (unwrapped.type !== 'CallExpression') {
    return null
  }
  if (unwrapped.arguments.length !== 1 || unwrapped.arguments[0].type === 'SpreadElement') {
    return null
  }

  const callee = unwrapChain(unwrapped.callee)
  if (callee.type !== 'MemberExpression' || !isProperty(callee, 'call')) {
    return null
  }

  const toStringMember = unwrapChain(callee.object)
  if (toStringMember.type !== 'MemberExpression' || !isProperty(toStringMember, 'toString')) {
    return null
  }

  const receiver = unwrapChain(toStringMember.object)

  if (receiver.type === 'ObjectExpression' && receiver.properties.length === 0) {
    return unwrapped.arguments[0]
  }

  if (
    receiver.type === 'MemberExpression'
    && isProperty(receiver, 'prototype')
    && receiver.object.type === 'Identifier'
    && receiver.object.name === 'Object'
    && !isShadowed(context, receiver.object, 'Object')
  ) {
    return unwrapped.arguments[0]
  }

  return null
}

/**
 * Matches `x.constructor` / `x?.constructor` and returns `x`.
 */
export function getConstructorTarget(
  node: Expression | PrivateIdentifier | Super,
): Expression | null {
  const unwrapped = unwrapChain(node)
  if (unwrapped.type !== 'MemberExpression' || !isProperty(unwrapped, 'constructor')) {
    return null
  }
  if (unwrapped.object.type === 'Super') {
    return null
  }
  return unwrapped.object
}

/**
 * Matches `x.constructor.name` / `x?.constructor?.name` and returns `x`.
 */
export function getConstructorNameTarget(
  node: Expression | PrivateIdentifier | Super,
): Expression | null {
  const unwrapped = unwrapChain(node)
  if (unwrapped.type !== 'MemberExpression' || !isProperty(unwrapped, 'name')) {
    return null
  }
  return getConstructorTarget(unwrapped.object)
}
