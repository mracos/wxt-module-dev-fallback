import { defineWxtModule } from 'wxt/modules';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { contentScriptEntries } from './lib.js';

/**
 * In MV3 dev mode WXT leaves content scripts out of the manifest and registers
 * them at runtime through its dev server, so a dev build loaded unpacked does
 * nothing on its pages once the server stops. This lists them in the dev
 * manifest too. With the server running, Chrome still injects each file once:
 * the runtime registration points at the same file. Dev (`wxt`) with MV3 only;
 * builds are untouched.
 *
 * @type {import('wxt').WxtModule<never>}
 */
export default defineWxtModule({
  name: 'dev-fallback',
  setup(wxt) {
    if (wxt.config.command !== 'serve' || wxt.config.manifestVersion !== 3) return;

    /** @type {import('./lib.js').ContentScript[]} */
    let entrypoints = [];
    wxt.hook('entrypoints:resolved', (_wxt, resolved) => {
      entrypoints = /** @type {import('./lib.js').ContentScript[]} */ (resolved);
    });

    wxt.hook('build:manifestGenerated', (wxt2, manifest) => {
      const hasCss = (/** @type {string} */ name) =>
        existsSync(join(wxt2.config.outDir, 'content-scripts', `${name}.css`));
      manifest.content_scripts = [
        ...(manifest.content_scripts ?? []),
        ...contentScriptEntries(entrypoints, hasCss),
      ];
    });
  },
});
