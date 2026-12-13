import test from 'node:test';
import assert from 'node:assert/strict';

import { contentScriptEntries } from '../lib.js';

const script = (name, options, extra = {}) => ({ name, type: 'content-script', options, ...extra });
const noCss = () => false;

test('maps content script options to manifest keys', () => {
  const entries = contentScriptEntries(
    [
      script('content', {
        matches: ['*://*.example.com/*'],
        excludeMatches: ['*://*.example.com/admin/*'],
        includeGlobs: ['*a*'],
        excludeGlobs: ['*b*'],
        allFrames: true,
        matchAboutBlank: true,
        matchOriginAsFallback: true,
        runAt: 'document_start',
        world: 'MAIN',
      }),
    ],
    noCss,
  );

  assert.deepEqual(entries, [
    {
      matches: ['*://*.example.com/*'],
      exclude_matches: ['*://*.example.com/admin/*'],
      include_globs: ['*a*'],
      exclude_globs: ['*b*'],
      all_frames: true,
      match_about_blank: true,
      match_origin_as_fallback: true,
      run_at: 'document_start',
      world: 'MAIN',
      js: ['content-scripts/content.js'],
    },
  ]);
});

test('leaves out options the script does not set', () => {
  const entries = contentScriptEntries([script('content', { matches: ['<all_urls>'] })], noCss);

  assert.deepEqual(entries, [{ matches: ['<all_urls>'], js: ['content-scripts/content.js'] }]);
});

test('adds the CSS the build emitted, unless the script injects it itself', () => {
  const hasCss = (name) => name !== 'plain';

  const entries = contentScriptEntries(
    [
      script('styled', { matches: ['<all_urls>'] }),
      script('manifest', { matches: ['<all_urls>'], cssInjectionMode: 'manifest' }),
      script('ui', { matches: ['<all_urls>'], cssInjectionMode: 'ui' }),
      script('manual', { matches: ['<all_urls>'], cssInjectionMode: 'manual' }),
      script('plain', { matches: ['<all_urls>'] }),
    ],
    hasCss,
  );

  assert.deepEqual(
    entries.map((e) => [e.js[0], e.css]),
    [
      ['content-scripts/styled.js', ['content-scripts/styled.css']],
      ['content-scripts/manifest.js', ['content-scripts/manifest.css']],
      ['content-scripts/ui.js', undefined],
      ['content-scripts/manual.js', undefined],
      ['content-scripts/plain.js', undefined],
    ],
  );
});

test('skips runtime-registered scripts, skipped entrypoints and other entrypoint types', () => {
  const entries = contentScriptEntries(
    [
      script('kept', { matches: ['<all_urls>'] }),
      script('runtime', { matches: ['<all_urls>'], registration: 'runtime' }),
      script('skipped', { matches: ['<all_urls>'] }, { skipped: true }),
      { name: 'popup', type: 'popup', options: {} },
      { name: 'background', type: 'background', options: {} },
    ],
    noCss,
  );

  assert.deepEqual(
    entries.map((e) => e.js[0]),
    ['content-scripts/kept.js'],
  );
});
