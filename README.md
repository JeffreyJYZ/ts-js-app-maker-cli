# tsjsapp

`tsjsapp` is a small CLI for bootstrapping JavaScript or TypeScript Node.js apps.

It is optimized for fast local scaffolding, with optional esbuild or webpack setup for TypeScript projects and package manager support for both pnpm and npm.

## What it does

- Creates a new JavaScript or TypeScript project.
- Supports scaffolding into a new directory or the current directory.
- Defaults to TypeScript.
- Can add esbuild or webpack configuration for TypeScript projects.
- Can add a Node.js shebang to the entry file.
- Writes the generated project's `packageManager` field using the current package manager context when available.
- Reuses a shared TypeScript base config when `C:/disk-files/coding_utils/tsconfig.base.json` exists.

## Requirements

- Node.js 20 or newer is recommended.
- pnpm is the default package manager for generated projects.
- npm is also supported.

This repository itself is managed with pnpm.

## Install

If you want to use the CLI from a local checkout:

```bash
pnpm install
pnpm run build
```

Then run it directly with Node.js:

```bash
node dist/index.js --help
```

If you install it globally from a package source later, the executable name is `tsjsapp`.

## Usage

```bash
tsjsapp [options] [projectName] [entryName]
```

### Positional arguments

- `projectName`
  Project folder name.
  Use `.` to scaffold into the current working directory.
  Default: `proj`

- `entryName`
  Entry file name without extension.
  Default: `index`

### Options

- `--ts`
  Create a TypeScript scaffold.
  This is the default.

- `--js`
  Create a JavaScript scaffold.

- `--esbuild`
  Add esbuild setup for a TypeScript project.

- `--webpack`
  Add webpack setup for a TypeScript project.

- `--pnpm`
  Use pnpm for package management.
  This is the default.

- `--npm`
  Use npm for package management.

- `--cmd`
  Add `#!/usr/bin/env node` to the generated entry file.

- `-h, --help`
  Show CLI help.

## Examples

Create a default TypeScript app:

```bash
tsjsapp
```

Create a TypeScript app named `my-tool` with entry file `main.ts`:

```bash
tsjsapp my-tool main
```

Create a JavaScript app:

```bash
tsjsapp my-js-app app --js
```

Create a TypeScript app with esbuild:

```bash
tsjsapp my-app main --esbuild
```

Create a TypeScript app with webpack:

```bash
tsjsapp my-app main --webpack
```

Create a project in the current directory:

```bash
tsjsapp . index
```

Use npm instead of pnpm:

```bash
tsjsapp my-app main --npm
```

Create a CLI-style entry file with a shebang:

```bash
tsjsapp my-tool cli --cmd
```

## Generated output

### JavaScript scaffold

For a JavaScript project, the CLI creates:

- an entry file such as `index.js`
- a `package.json`
- package manager initialization using npm or pnpm

### TypeScript scaffold

For a TypeScript project, the CLI creates:

- `src/<entryName>.ts`
- `dist/`
- `tsconfig.json`
- `package.json`
- dependencies for TypeScript and Node.js types

If `--esbuild` is used, it also creates:

- `build.mjs`
- esbuild as a dev dependency in the generated project

If `--webpack` is used, it also creates:

- `webpack.config.cjs`
- webpack-related dev dependencies in the generated project

## TypeScript config behavior

Generated TypeScript projects check for this file first:

```txt
C:/disk-files/coding_utils/tsconfig.base.json
```

If it exists, the generated `tsconfig.json` uses:

- `extends: "C:/disk-files/coding_utils/tsconfig.base.json"`

and still writes these local settings explicitly:

- `compilerOptions.rootDir`
- `compilerOptions.outDir`
- `compilerOptions.tsBuildInfoFile`
- `include`
- `exclude`

If the shared base file does not exist, the CLI writes a standalone `tsconfig.json` with default compiler settings.

### Bundler mode and `noEmit`

When `--esbuild` or `--webpack` is enabled, generated TypeScript projects set `compilerOptions.noEmit` to `true`.

That keeps `tsc` in type-check mode while the bundler produces the output.

Generated build scripts are adjusted accordingly:

- esbuild: `tsc --noEmit && node build.mjs`
- webpack: `tsc --noEmit && webpack --config webpack.config.cjs`

## Package manager behavior

Generated projects include a `packageManager` field in `package.json`.

The CLI tries to write the most accurate value it can:

- If it was launched from a package manager context and `npm_config_user_agent` is available, it uses that current invocation information.
- Otherwise, it falls back to probing the selected package manager version directly.

Examples:

- `pnpm@10.32.1`
- `npm@11.8.0`

## Current-directory scaffolding

If `projectName` is `.`:

- files are created in the current working directory
- the generated package name is derived from the current folder name
- no extra parent directory is created

If `projectName` is a directory name and that directory already exists, the CLI automatically finds a free variant such as:

- `my-app-1`
- `my-app-2`

## Development

### Install dependencies

```bash
pnpm install
```

### Build the CLI

```bash
pnpm run build
```

This compiles `src/index.ts` into `dist/index.js` using esbuild.

### Run from source output

```bash
node dist/index.js --help
```

### Test with a throwaway scaffold

Example with esbuild:

```bash
node dist/index.js sample main --esbuild
```

Example into the current directory:

```bash
node dist/index.js . index --npm
```

## Repository layout

```txt
build.mjs        esbuild build script for this CLI
src/index.ts     CLI source
dist/            built CLI output
package.json     repo manifest
pnpm-lock.yaml   pnpm lockfile
```

## Notes

- The distributed CLI bundle externalizes `commander` to keep runtime behavior compatible with Node.js ESM.
- This repo ignores `node_modules`, but if `node_modules` was ever tracked by git in the past, it must be removed from the index separately.

## License

ISC
