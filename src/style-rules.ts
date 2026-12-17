import type { Linter } from 'eslint'

export const syntaxRules: Linter.RulesRecord = {
  eqeqeq: 'error',
  'no-fallthrough': [
    'error',
    {
      allowEmptyCase: true,
      commentPattern: 'a^',
    },
  ],
  'no-implicit-coercion': [
    'error',
    {
      allow: ['*'],
      boolean: false,
      disallowTemplateShorthand: false,
      number: true,
      string: true,
    },
  ],
  'no-ternary': 'error',
}

export const typeAwareRules: Linter.RulesRecord = {
  '@typescript-eslint/explicit-function-return-type': [
    'error',
    {
      allowDirectConstAssertionInArrowFunctions: false,
      allowHigherOrderFunctions: false,
      allowTypedFunctionExpressions: false,
    },
  ],
  '@typescript-eslint/no-base-to-string': 'error',
  '@typescript-eslint/no-unsafe-unary-minus': 'error',
  '@typescript-eslint/prefer-readonly-parameter-types': 'error',
  '@typescript-eslint/restrict-template-expressions': [
    'error',
    {
      allow: [],
      allowAny: false,
      allowBoolean: false,
      allowNever: false,
      allowNullish: false,
      allowNumber: false,
      allowRegExp: false,
    },
  ],
  '@typescript-eslint/restrict-plus-operands': [
    'error',
    {
      allowAny: false,
      allowBoolean: false,
      allowNullish: false,
      allowNumberAndString: false,
      allowRegExp: false,
    },
  ],
  '@typescript-eslint/strict-boolean-expressions': [
    'error',
    {
      allowAny: false,
      allowNullableBoolean: false,
      allowNullableEnum: false,
      allowNullableNumber: false,
      allowNullableObject: false,
      allowNullableString: false,
      allowNumber: false,
      allowString: false,
    },
  ],
  '@typescript-eslint/switch-exhaustiveness-check': 'error',
  '@typescript-eslint/typedef': [
    'error',
    {
      arrayDestructuring: true,
      arrowParameter: true,
      memberVariableDeclaration: true,
      objectDestructuring: true,
      parameter: true,
      variableDeclaration: true,
    },
  ],
}
