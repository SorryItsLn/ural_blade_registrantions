// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

const restrictImports = (patterns) => ({
  'no-restricted-imports': [
    'error',
    {
      patterns: patterns.map((group) => ({
        group,
        message: 'Нарушение границ слоёв: core ← modules ← app.',
      })),
    },
  ],
});

module.exports = defineConfig([
  { ignores: ['dist', '.angular', 'coverage'] },
  {
    files: ['**/*.ts'],
    languageOptions: { parser: tseslint.parser },
    plugins: { '@angular-eslint': angular.tsPlugin, '@typescript-eslint': tseslint.plugin },
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/explicit-function-return-type': [
        'error',
        { allowExpressions: true, allowTypedFunctionExpressions: true },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'PropertyDefinition[accessibility="private"]',
          message: 'Используй нативное приватное поле (#field) вместо модификатора private.',
        },
        {
          selector: 'MethodDefinition[accessibility="private"]',
          message: 'Используй нативный приватный метод (#method) вместо модификатора private.',
        },
        {
          selector: 'PropertyDefinition[readonly=false] > CallExpression[callee.name="inject"]',
          message: 'Все зависимости, полученные через inject(...), должны быть readonly.',
        },
      ],
      'no-console': ['error', { allow: ['warn', 'error'] }],
    },
  },
  {
    files: ['libs/**/*.ts'],
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'lib', style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'lib', style: 'kebab-case' },
      ],
    },
  },
  {
    files: ['libs/core/**/*.ts'],
    rules: restrictImports([['@ural-sword/modules', '@ural-sword/shared-ui', '**/src/app/**']]),
  },
  { files: ['libs/modules/**/*.ts'], rules: restrictImports([['**/src/app/**']]) },
  { files: ['libs/shared-ui/**/*.ts'], rules: restrictImports([['@ural-sword/modules']]) },
  { files: ['src/**/*.ts'], rules: restrictImports([['@ural-sword/core']]) },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: { '@angular-eslint/template/prefer-self-closing-tags': 'error' },
  },
]);
