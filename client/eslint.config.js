import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
      // Styles live in `<Component>.styles.js` files in `src/components/styles` (see README "Styling convention").
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXAttribute[name.name=/^(sx|style)$/] > JSXExpressionContainer > ObjectExpression",
          message: 'No inline style objects. Move them into the <Component>.styles.js (src/components/styles) file and use sx={styles.xyz}.',
        },
        {
          selector: "JSXAttribute[name.name=/^(sx|style)$/] > JSXExpressionContainer > ArrowFunctionExpression",
          message: 'No inline style functions. Move them into the <Component>.styles.js (src/components/styles) file and use sx={styles.xyz}.',
        },
      ],
    },
  },
])
