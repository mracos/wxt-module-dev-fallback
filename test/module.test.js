import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

import devFallback from '../index.js';

/** Minimal stand-in for the WXT instance: records hooks so a test can fire them. */
function fakeWxt(config) {
  const hooks = {};
  const wxt = { config, hook: (name, fn) => (hooks[name] = fn) };
  return { wxt, hooks };
}

test('the module declares the name WXT resolves it by', () => {
  assert.equal(devFallback.name, 'dev-fallback');
});

test('setup is a no-op for builds and for MV2 dev', () => {
  for (const config of [
    { command: 'build', manifestVersion: 3 },
    { command: 'serve', manifestVersion: 2 },
  ]) {
    const { wxt, hooks } = fakeWxt(config);

    devFallback.setup(wxt, undefined);

    assert.deepEqual(hooks, {}, `expected no hooks for ${JSON.stringify(config)}`);
  }
});

test('MV3 dev lists the resolved content scripts in the generated manifest', () => {
  const outDir = mkdtempSync(join(tmpdir(), 'dev-fallback-'));
  mkdirSync(join(outDir, 'content-scripts'));
  writeFileSync(join(outDir, 'content-scripts', 'content.css'), '');
  const { wxt, hooks } = fakeWxt({ command: 'serve', manifestVersion: 3, outDir });
  const manifest = { content_scripts: [{ matches: ['<all_urls>'], js: ['existing.js'] }] };

  devFallback.setup(wxt, undefined);
  hooks['entrypoints:resolved'](wxt, [
    { name: 'content', type: 'content-script', options: { matches: ['*://*.example.com/*'] } },
    { name: 'popup', type: 'popup', options: {} },
  ]);
  hooks['build:manifestGenerated'](wxt, manifest);

  assert.deepEqual(manifest.content_scripts, [
    { matches: ['<all_urls>'], js: ['existing.js'] },
    {
      matches: ['*://*.example.com/*'],
      js: ['content-scripts/content.js'],
      css: ['content-scripts/content.css'],
    },
  ]);
});
