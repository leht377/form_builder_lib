import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import dts from 'vite-plugin-dts'
import { resolve } from 'path'
import { readFileSync } from 'fs'
import prefixer from 'postcss-prefix-selector'

const pkg = JSON.parse(readFileSync(resolve(import.meta.dirname, './package.json'), 'utf-8')) as {
  version: string
}

const ROOT_CLASS = '.sdi-form-builder-root'
const ROOT_ATTR = '[data-sdi-form-builder-root]'
const HIGH_SPEC_PREFIX = `${ROOT_CLASS}${ROOT_CLASS}`

function getEnclosingLayerName(node: any): string | null {
  let current = node?.parent
  while (current) {
    if (current.type === 'atrule' && current.name === 'layer') {
      return (current.params || '').trim() || null
    }
    current = current.parent
  }
  return null
}

/**
 * Mantiene `theme`, `base` y `properties` dentro de `@layer base` para que las utilidades
 * pasadas por el proyecto anfitrión (p. ej. `className="p-8 mb-10"` en Tailwind v4 `@layer utilities`)
 * no sean pisadas por el reset universal `.sdi-form-builder-root * { margin: 0; padding: 0 }`.
 * Desenvuelve únicamente `@layer utilities` y `@layer components` para que las utilidades internas
 * de la librería ganen siempre sobre resets sin capa (p. ej. Preflight de Tailwind v3 en el host).
 */
const selectiveUnwrapLayersPlugin = () => ({
  postcssPlugin: 'postcss-sdi-selective-unwrap-layers',
  AtRule: {
    layer(atRule: any) {
      if (!atRule.nodes || atRule.nodes.length === 0) {
        atRule.remove()
        return
      }
      const layerName = (atRule.params || '').trim()
      if (layerName === 'theme' || layerName === 'properties' || layerName === 'base') {
        atRule.params = 'base'
        return
      }
      atRule.replaceWith(atRule.nodes)
    }
  }
})
selectiveUnwrapLayersPlugin.postcss = true

function namespaceCssVarName(varName: string): string {
  if (varName.startsWith('--sdi-form-build-')) {
    return varName
  }
  if (varName.startsWith('--tw-')) {
    return `--sdi-form-build-${varName.slice(2)}`
  }
  if (varName.startsWith('--')) {
    return `--sdi-form-build-tw-${varName.slice(2)}`
  }
  return varName
}

/**
 * Aísla el 100% de variables CSS internas de Tailwind (`--tw-*`, `--spacing`, `--color-*`, etc.),
 * reglas globales `@property`, `@keyframes` y nombres de `@container` bajo `--sdi-form-build-*`,
 * evitando cualquier colisión con Tailwind v3 o Tailwind v4 en el proyecto anfitrión.
 */
const namespaceTailwindInternalsPlugin = () => ({
  postcssPlugin: 'postcss-sdi-namespace-tailwind-internals',
  Once(root: any) {
    const renamedKeyframes = new Map<string, string>()

    root.walkAtRules('keyframes', (atRule: any) => {
      const name = (atRule.params || '').trim()
      if (name && !name.startsWith('sdi-form-build-')) {
        const nextName = `sdi-form-build-${name}`
        renamedKeyframes.set(name, nextName)
        atRule.params = nextName
      }
    })

    root.walkAtRules('property', (atRule: any) => {
      const propName = (atRule.params || '').trim()
      if (propName.startsWith('--')) {
        atRule.params = namespaceCssVarName(propName)
      }
    })

    root.walkAtRules('container', (atRule: any) => {
      const params = (atRule.params || '').trim()
      if (params.startsWith('field-group')) {
        atRule.params = params.replace(/^field-group\b/, 'sdi-form-build-field-group')
      }
    })

    root.walkDecls((decl: any) => {
      if (decl.prop.startsWith('--')) {
        decl.prop = namespaceCssVarName(decl.prop)
      }

      if (typeof decl.value === 'string' && decl.value.includes('--')) {
        decl.value = decl.value.replace(
          /(^|[\s(,])(--[a-zA-Z][a-zA-Z0-9_-]*)/g,
          (_match: string, lead: string, varName: string) => `${lead}${namespaceCssVarName(varName)}`
        )
      }

      if (
        (decl.prop === 'container' || decl.prop === 'container-name') &&
        typeof decl.value === 'string'
      ) {
        decl.value = decl.value.replace(/\bfield-group\b/g, 'sdi-form-build-field-group')
      }

      if (
        renamedKeyframes.size > 0 &&
        (decl.prop === 'animation' ||
          decl.prop === 'animation-name' ||
          decl.prop.startsWith('--sdi-form-build-tw-animate-'))
      ) {
        for (const [oldName, newName] of renamedKeyframes.entries()) {
          decl.value = decl.value.replace(
            new RegExp(`(?<![a-zA-Z0-9_-])${oldName}(?![a-zA-Z0-9_-])`, 'g'),
            newName
          )
        }
      }
    })
  }
})
namespaceTailwindInternalsPlugin.postcss = true

const EXTERNAL_PACKAGES = [
  'react',
  'react-dom',
  'axios',
  'clsx',
  'lucide-react',
  'tailwind-merge',
  'zod',
  'zustand',
  '@dnd-kit/core',
  '@dnd-kit/sortable',
  '@dnd-kit/utilities',
  '@hookform/resolvers',
  'react-hook-form',
  'react-select'
]

const isExternalModule = (id: string) =>
  EXTERNAL_PACKAGES.some((pkg) => id === pkg || id.startsWith(`${pkg}/`))

export default defineConfig({
  define: {
    __SDI_FORM_BUILDER_VERSION__: JSON.stringify(pkg.version)
  },
  server: {
    host: '127.0.0.1',
    port: 3002
  },
  css: {
    postcss: {
      plugins: [
        prefixer({
          prefix: ROOT_CLASS,
          transform(prefix, selector, _prefixedSelector, _filePath, rule) {
            const layerName = getEnclosingLayerName(rule)
            const isBaseOrThemeLayer =
              layerName === 'base' || layerName === 'theme' || layerName === 'properties'
            const activePrefix = isBaseOrThemeLayer ? prefix : HIGH_SPEC_PREFIX

            if (selector === ':host') {
              return ROOT_ATTR
            }
            if (selector === ':root' || selector === 'html' || selector === 'body') {
              return prefix
            }
            if (selector.startsWith(':host')) {
              return selector.replace(/^:host/, ROOT_ATTR)
            }
            if (
              selector.startsWith(':root') ||
              selector.startsWith('html') ||
              selector.startsWith('body')
            ) {
              return selector.replace(/^(:root|html|body)/, prefix)
            }
            if (selector.includes(ROOT_CLASS) || selector.includes(ROOT_ATTR)) {
              return selector
            }
            if (selector.startsWith('.')) {
              return `${activePrefix}${selector}, ${activePrefix} ${selector}`
            }
            return `${activePrefix} ${selector}`
          }
        }),
        selectiveUnwrapLayersPlugin(),
        namespaceTailwindInternalsPlugin()
      ]
    }
  },
  plugins: [
    react(),
    tailwindcss(),
    dts({
      tsconfigPath: './tsconfig.build.json',
      include: ['src'],
      insertTypesEntry: true,
      rollupTypes: false
    })
  ],
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, './src')
    }
  },
  build: {
    lib: {
      entry: resolve(import.meta.dirname, 'src/index.ts'),
      name: 'SdiFormBuilder',
      cssFileName: 'sdi-form-builder',
      formats: ['es', 'cjs'],
      fileName: (format) => `index.${format === 'es' ? 'js' : 'cjs'}`
    },
    copyPublicDir: false,
    rollupOptions: {
      external: isExternalModule,
      output: {
        banner: `'use client';\nif (typeof globalThis !== 'undefined' && typeof globalThis.self === 'undefined') {\n  globalThis.self = globalThis;\n}\n`,
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM'
        }
      }
    },
    sourcemap: true,
    cssCodeSplit: false
  }
})
