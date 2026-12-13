/**
 * @typedef {object} ContentScript The parts of a WXT content-script entrypoint
 *   this module reads.
 * @property {string} name
 * @property {string} type
 * @property {boolean} [skipped]
 * @property {Record<string, any>} options
 */

/**
 * Manifest `content_scripts` entries for the content scripts WXT leaves out of
 * an MV3 dev manifest, mapped the way WXT maps them for a production build.
 * Scripts registered at runtime on purpose (`registration: 'runtime'`) stay out,
 * as they do in production.
 *
 * @param {readonly ContentScript[]} entrypoints
 * @param {(name: string) => boolean} hasCss whether the build emitted
 *   `content-scripts/<name>.css`
 */
export function contentScriptEntries(entrypoints, hasCss) {
  return entrypoints
    .filter(
      (e) => e.type === 'content-script' && !e.skipped && e.options.registration !== 'runtime',
    )
    .map(({ name, options: o }) => {
      const css =
        o.cssInjectionMode === 'manual' || o.cssInjectionMode === 'ui' || !hasCss(name)
          ? undefined
          : [`content-scripts/${name}.css`];
      return dropUndefined({
        matches: o.matches ?? [],
        exclude_matches: o.excludeMatches,
        include_globs: o.includeGlobs,
        exclude_globs: o.excludeGlobs,
        all_frames: o.allFrames,
        match_about_blank: o.matchAboutBlank,
        match_origin_as_fallback: o.matchOriginAsFallback,
        run_at: o.runAt,
        world: o.world,
        js: [`content-scripts/${name}.js`],
        css,
      });
    });
}

/** @param {Record<string, unknown>} object */
function dropUndefined(object) {
  return Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined));
}
