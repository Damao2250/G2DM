import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import pluginVue from 'eslint-plugin-vue'
import vueParser from 'vue-eslint-parser'
import prettierConfig from 'eslint-config-prettier'

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'unpackage/**',
      'coverage/**',
      'src/pages.json',
      'src/manifest.json',
      'src/pages/components/base64Conver/endecode-lib.js',
      'src/pages/components/base64Conver/md5.js',
      'components.d.ts',
      'uni-pages.d.ts'
    ]
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...pluginVue.configs['flat/essential'],
  {
    files: ['**/*.vue'],
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        parser: tseslint.parser,
        ecmaVersion: 'latest',
        sourceType: 'module'
      }
    }
  },
  {
    files: ['src/App.vue'],
    rules: {
      // App.vue 的 template 由 uni-app 路由系统注入，允许空根节点
      'vue/valid-template-root': 'off'
    }
  },
  {
    rules: {
      // TypeScript 已经负责未定义变量检查，避免与 uni / wx 等全局变量冲突
      'no-undef': 'off',
      // uni-app 的 #ifdef 条件编译在源码中会产生“不可达”分支，交给预处理器处理
      'no-unreachable': 'off',
      'vue/multi-word-component-names': 'off',
      'vue/no-v-html': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_'
        }
      ],
      'no-console': 'off'
    }
  },
  prettierConfig
)
