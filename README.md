# wxt-module-dev-fallback

[![npm](https://img.shields.io/npm/v/wxt-module-dev-fallback)](https://www.npmjs.com/package/wxt-module-dev-fallback)
[![ci](https://github.com/mracos/wxt-module-dev-fallback/actions/workflows/ci.yml/badge.svg)](https://github.com/mracos/wxt-module-dev-fallback/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/wxt-module-dev-fallback)](./LICENSE)

A [WXT](https://wxt.dev) module that keeps an MV3 dev build's content scripts
working when the dev server is not running.

In MV3 dev mode (`wxt`), WXT leaves content scripts out of `manifest.json` and
registers them at runtime once the extension connects to the dev server. Load
the dev build unpacked into your everyday browser, stop the server, restart the
browser, and the extension silently does nothing on its pages. This module
lists the content scripts in the dev manifest as well, mapped the way WXT maps
them for a production build, so the dev build behaves like a build with or
without the server.

With the server running, the content script still runs once per page: the
runtime registration points at the same file as the manifest entry, and Chrome
injects it once (measured on Chromium 151).

Dev mode with MV3 only. Production builds and MV2 are untouched.

## Install

```sh
npm i -D wxt-module-dev-fallback
```

```ts
// wxt.config.ts
import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['wxt-module-dev-fallback'],
});
```

No options.

## What it does not cover

- **Extension pages** (popup, options, side panel). In dev their HTML loads its
  scripts from the dev server, so with the server stopped they render blank.
- **Runtime-registered content scripts** (`registration: 'runtime'`). They stay
  out of the manifest, as they do in production.

## Contributing

```sh
npm ci
npm run check   # format + lint + typecheck + tests
```

Commits follow [Conventional Commits](https://www.conventionalcommits.org).
