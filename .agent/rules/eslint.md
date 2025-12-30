---
trigger: always_on
---

# 🤖 SYSTEM GUARD <ESLint>

> **Purpose**: Complete reference for ESLint + TypeScript configuration in this Turborepo monorepo

---

## 🚀 Quick Reference

### Common Errors & Fixes

#### Error: "No tsconfigRootDir was set"

**Fix**: Add `tsconfigRootDir` to your ESLint config:

```javascript
// In eslint.config.mjs
{
  languageOptions: {
    parserOptions: {
      projectService: true,
      tsconfigRootDir: import.meta.dirname, // ✅ Add this
    },
  },
}
```

#### Error: "file.ts was not found by the project service"

**Fix**: Add the file to `tsconfig.json` include array:

```json
// In tsconfig.json
{
  "include": ["src/**/*", "*.ts"] // ✅ Add pattern or explicit file
}
```

### Quick Checklist for New Packages

- [ ] ESLint: Import `@enxingapay/config/eslint`
- [ ] ESLint: Set `tsconfigRootDir: import.meta.dirname`
- [ ] ESLint: Use broad file pattern (`**/*.ts`, not `src/**/*.ts`)
- [ ] TypeScript: Include root-level `.ts` files in `tsconfig.json`
- [ ] Test: `pnpm lint --filter <package-name>`

---

## 📋 Table of Contents

1. [Understanding the Problem](#understanding-the-problem)
2. [Standard Configuration Templates](#standard-configuration-templates)
3. [Common Mistakes to Avoid](#common-mistakes-to-avoid)
4. [Configuration Checklist](#configuration-checklist)
5. [Troubleshooting](#troubleshooting)
6. [Current Configuration Status](#current-configuration-status)
7. [Key Concepts](#key-concepts)

---

## Understanding the Problem

In a monorepo with multiple TypeScript projects, ESLint's TypeScript parser needs explicit guidance on:

1. **Which `tsconfig.json` to use** for each package/app
2. **Which directory** is the "root" for resolving TypeScript configuration

Without this, the parser gets confused when it finds multiple `tsconfig.json` files in parent directories.

### The Two-Part Requirement

For ESLint to properly parse TypeScript files in a monorepo package:

1. **ESLint Config**: Must specify `tsconfigRootDir` and use broad file patterns
2. **TypeScript Config**: Must include all files that ESLint will lint

**Critical**: These must align! If ESLint tries to lint a file that's not in `tsconfig.json`, you'll get errors.

---

## Standard Configuration Templates

### For Apps & Packages (Standard Pattern)

Use this template for most apps and packages:

```javascript
// eslint.config.mjs
// @ts-check
import { baseConfigEslint } from '@enxingapay/config/eslint';

/** @type {import('typescript-eslint').ConfigArray} */
export default [
  ...baseConfigEslint,
  {
    languageOptions: {
      parserOptions: {
        projectService: true, // Auto-discover tsconfig.json
        tsconfigRootDir: import.meta.dirname, // Set root to THIS package
      },
    },
  },
  {
    ignores: ['coverage', 'dist', '.turbo', 'node_modules/'],
  },
];
```

```json
// tsconfig.json
{
  "extends": "@enxingapay/config/tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "."
  },
  "include": ["src/**/*", "*.ts"], // ⚠️ Include root-level files!
  "exclude": ["node_modules", "dist", "coverage", ".turbo"]
}
```

### For UI Package (React + Storybook)

The UI package has specific needs for React and Storybook:

```javascript
// eslint.config.mjs
import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'], // ⚠️ CRITICAL: Match ALL .ts/.tsx files
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        project: './tsconfig.lint.json',
        tsconfigRootDir: import.meta.dirname, // ⚠️ CRITICAL: Set root
      },
    },
  },
  {
    ignores: [
      '.turbo',
      'dist',
      'coverage',
      '*.config.*',
      '*.setup.*',
      '.storybook', // Ignore folder but files are still linted
    ],
  },
]);
```

```json
// tsconfig.lint.json (for packages with special linting needs)
{
  "extends": "./tsconfig.json",
  "include": ["src/**/*", ".storybook/**/*"], // Include additional dirs
  "exclude": ["node_modules", "dist"]
}
```

---

## Common Mistakes to Avoid

### ❌ WRONG: Restrictive File Patterns

```javascript
{
  files: ['src/**/*.ts'],  // ❌ Misses root-level files like prisma.config.ts
  languageOptions: {
    parserOptions: {
      projectService: true,
      tsconfigRootDir: import.meta.dirname,
    },
  },
}
```

**Problem**: This only applies the parser config to files in `src/`, leaving root-level TypeScript files (like `prisma.config.ts`, `.storybook/main.ts`) without proper parser settings.

### ✅ CORRECT: Comprehensive File Patterns

```javascript
{
  files: ['**/*.ts'],  // ✅ Covers ALL TypeScript files in package
  languageOptions: {
    parserOptions: {
      projectService: true,
      tsconfigRootDir: import.meta.dirname,
    },
  },
}
```

---

### ❌ WRONG: Missing tsconfigRootDir

```javascript
{
  languageOptions: {
    parserOptions: {
      projectService: true,  // ❌ No tsconfigRootDir
    },
  },
}
```

**Problem**: Parser will search parent directories and find multiple `tsconfig.json` files, causing ambiguity.

### ✅ CORRECT: Always Set tsconfigRootDir

```javascript
{
  languageOptions: {
    parserOptions: {
      projectService: true,
      tsconfigRootDir: import.meta.dirname,  // ✅ Explicit root
    },
  },
}
```

---

### ❌ WRONG: Missing Root-Level Files in tsconfig.json

```json
{
  "include": ["src/**/*", "generated/**/*"] // ❌ Misses root-level .ts files
}
```

**Problem**: Even with correct `tsconfigRootDir` in ESLint config, if your `tsconfig.json` doesn't include root-level TypeScript files, you'll get:

```
Parsing error: prisma.config.ts was not found by the project service
```

### ✅ CORRECT: Include Root-Level Files in tsconfig.json

```json
{
  "include": [
    "src/**/*",
    "generated/**/*",
    "prisma.config.ts", // ✅ Explicitly include root-level files
    "*.config.ts" // ✅ Or use a pattern to catch all config files
  ]
}
```

**Best Practice**: For packages with root-level TypeScript files (like `prisma.config.ts`, `vite.config.ts`, etc.), either:

1. Include them explicitly: `"prisma.config.ts"`
2. Use a glob pattern: `"*.config.ts"` or `"*.ts"`

---

## Configuration Checklist

When creating or updating an ESLint config for a package/app:

- [ ] **Import shared config**: `import { baseConfigEslint } from '@enxingapay/config/eslint'`
- [ ] **Set `tsconfigRootDir`**: Always set to `import.meta.dirname`
- [ ] **Use broad file patterns**: `**/*.ts` or `**/*.{ts,tsx}` (not `src/**/*.ts`)
- [ ] **Verify tsconfig.json includes**: Ensure `tsconfig.json` includes root-level `.ts` files (e.g., `prisma.config.ts`)
- [ ] **Configure `projectService`**: Use `true` or object with `allowDefaultProject` if needed
- [ ] **Add package-specific ignores**: Add to the `ignores` array
- [ ] **Test**: Run `pnpm lint --filter <package-name>` to verify

---

## Troubleshooting

### Error: "No tsconfigRootDir was set"

If you encounter the `tsconfigRootDir` error:

1. **Locate the ESLint config** for the affected package
2. **Check the `files` pattern** - ensure it's `**/*.ts` or `**/*.{ts,tsx}`, not `src/**/*.ts`
3. **Verify `tsconfigRootDir`** is set to `import.meta.dirname`
4. **Test**: Run `pnpm lint --filter <package-name>`

### Error: "was not found by the project service"

If you encounter the project service error (e.g., `prisma.config.ts was not found by the project service`):

1. **Locate the `tsconfig.json`** for the affected package
2. **Check the `include` array** - ensure it includes root-level `.ts` files
3. **Add the missing file(s)**:
   - Explicitly: `"prisma.config.ts"`
   - Or use a pattern: `"*.config.ts"` or `"*.ts"`
4. **Test**: Run `pnpm lint --filter <package-name>`

---

## Key Concepts

### `tsconfigRootDir`

- **What**: The directory ESLint uses as the base for resolving TypeScript configuration
- **Value**: Always `import.meta.dirname` (the directory containing the ESLint config)
- **Why**: Ensures each package uses its own `tsconfig.json`

### `projectService`

- **What**: Tells the parser to use TypeScript's project service API
- **Value**: `true` or `{ allowDefaultProject: ['file1.mjs', ...] }`
- **Why**: Automatically discovers the correct `tsconfig.json` relative to `tsconfigRootDir`

### File Patterns

- **Purpose**: Determine which files get the parser configuration
- **Best Practice**: Use `**/*.ts` or `**/*.{ts,tsx}` to cover all TypeScript files
- **Avoid**: Overly restrictive patterns like `src/**/*.ts` that miss root-level files

### TypeScript Include Patterns

- **Purpose**: Tell TypeScript which files are part of the project
- **Requirement**: Must include all files that ESLint will lint
- **Best Practice**: Use patterns like `["src/**/*", "*.ts"]` to catch root-level files

---

## 📚 References

- [TypeScript ESLint Parser Docs](https://typescript-eslint.io/packages/parser/#tsconfigrootdir)
- [Flat Config Migration Guide](https://eslint.org/docs/latest/use/configure/migration-guide)
- [TypeScript tsconfig Reference](https://www.typescriptlang.org/tsconfig)
