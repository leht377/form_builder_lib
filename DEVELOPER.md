# Guía de Desarrollo y Empaquetado (`DEVELOPER.md`)

Esta guía describe el flujo de trabajo para el desarrollo, compilación, empaquetado local y aislamiento de estilos de **`sdi-form-builder`**.

---

## 🏗️ 1. Requisitos del Entorno

- **Node.js**: v18.0.0 o superior (Recomendado v20+)
- **pnpm**: v9+ (o `npm` compatible)

---

## 📥 2. Instalación de Dependencias

```bash
pnpm install
```

> **Nota para Windows (PowerShell):** Si tienes restricciones de ejecución de scripts en PowerShell, ejecuta `pnpm.cmd` o `cmd /c pnpm ...`.

---

## 💻 3. Entorno de Desarrollo Local (`playground/`)

El repositorio separa el entorno de pruebas interactivas en la carpeta [`playground/`](./playground) para que ningún archivo o clase de prueba se filtre en `dist/`:

1. Crea tu archivo `.env` local a partir de la plantilla:
   ```bash
   cp .env.example .env
   ```
2. Configura `VITE_API_URL` y `VITE_AUTH_TOKEN` en `.env`.
3. Inicia el servidor de desarrollo:
   ```bash
   pnpm dev
   ```
   Se levantará en `http://127.0.0.1:3002`.

---

## 🔍 4. Verificación de Tipos y Linter

```bash
pnpm typecheck
pnpm lint
```

---

## 📦 5. Compilación de la Librería

```bash
pnpm build
```

### Archivos generados en `dist/`:

| Archivo | Formato | Descripción |
| :--- | :--- | :--- |
| `dist/index.js` | **ES Module (ESM)** | Bundle moderno con `'use client'` para Vite, Webpack y Next.js. |
| `dist/index.cjs` | **CommonJS (CJS)** | Bundle compatible con entornos Node.js / CommonJS. |
| `dist/index.d.ts` | **TypeScript Definitions** | Contratos y tipos públicos únicamente de `src/`. |
| `dist/sdi-form-builder.css` | **CSS Aislado** | Utilidades y variables 100% encapsuladas bajo `.sdi-form-builder-root`. |

---

## 🎁 6. Empaquetado Local (`.tgz`)

Para probar la librería en un proyecto anfitrión real sin publicar en un registro NPM:

```bash
pnpm pack
# o
npm pack
```

Esto generará `sdi-form-builder-<version>.tgz`, instalable en tu aplicación anfitriona mediante:

```bash
pnpm add ../ruta-a/sdi-form-builder-1.2.0.tgz
# o con npm:
npm install ../ruta-a/sdi-form-builder-1.2.0.tgz --force
```

---

## 🛡️ 7. Arquitectura de Aislamiento CSS (Tailwind v3 / v4 Host Safe)

Para evitar cualquier colisión con proyectos anfitriones que usen Tailwind CSS v3, Tailwind CSS v4, `shadcn/ui` u otros frameworks CSS:

1. **Escaneo estricto (`source("../src")`)**: `@tailwindcss/vite` escanea únicamente `src/`, ignorando `playground/` y archivos Markdown.
2. **Encapsulado de selectores y especificidad reforzada**:
   - Los resets y tokens base permanecen dentro de `@layer base` bajo `.sdi-form-builder-root`, permitiendo que clases personalizadas pasadas por el host (`className`, `sectionClassName`, etc.) funcionen sin ser anuladas por `* { margin: 0; padding: 0 }`.
   - Las utilidades internas se desenvuelven de `@layer utilities` y se prefijan con `.sdi-form-builder-root.sdi-form-builder-root`, superando en especificidad a `.dark .dark\:*`, `.peer:checked` o Preflight de Tailwind v3 sin importar el orden de importación de hojas de estilo.
3. **Namespacing total de variables, `@property`, `@keyframes` y `@container`**:
   - Todas las variables de tema públicas usan `--sdi-form-build-*`.
   - Todas las variables internas de composición de Tailwind (`--tw-*`, `--spacing`, `--color-*`, etc.) y sus declaraciones globales `@property` se renombran automáticamente en compilación a `--sdi-form-build-tw-*`, garantizando **cero contaminación global**.
4. **Componentes raíz**: Cualquier nuevo componente independiente o elemento en Top Layer (`<dialog>`, `<Toaster />`, `<DragOverlay />`) debe incluir la clase `sdi-form-builder-root`.
