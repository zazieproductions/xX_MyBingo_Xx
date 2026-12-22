/**
 * Static integrity tests for xX_EmoBingo_2007_Xx.
 *
 * The app is a zero-build static site, so these tests read the source files
 * directly and assert invariants — no browser needed. The big one: the app
 * must stay fully offline (no external src/href, no fetch/XHR), which is the
 * foundation of the privacy story in docs/SECURITY.md.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');

const indexHtml = read('index.html');
const myspacePlus = read('assets/myspace-plus.js');
const cardHistory = read('assets/card-history.js');
const fontsCss = read('assets/fonts.css');
const appCode = indexHtml + '\n' + myspacePlus;

// ---------------------------------------------------------------- files ----

const REQUIRED_FILES = [
  'index.html',
  'assets/myspace-plus.js',
  'assets/card-history.js',
  'assets/tailwind.js',
  'assets/fonts.css',
  'assets/forum/CREDITS.md',
  'assets/glitter-bg.gif',
  'README.md',
  'LICENSE',
  'CONTRIBUTING.md',
  'SECURITY.md',
  'CODE_OF_CONDUCT.md',
  'docs/ARCHITECTURE.md',
  'docs/DEVELOPMENT.md',
  'docs/SECURITY.md',
];

test('all required project files exist', () => {
  const missing = REQUIRED_FILES.filter((f) => !existsSync(resolve(ROOT, f)));
  assert.deepEqual(missing, [], `missing files: ${missing.join(', ')}`);
});

// ------------------------------------------------------------ offline -----

test('no external src/href anywhere in app markup or scripts (except Spotify embed)', () => {
  const ALLOWED = [
    'https://open.spotify.com/embed/playlist/7bgLlf1zw9BuqbuIU6MIvg?utm_source=generator&theme=0',
  ];
  const offenders = [];
  for (const [name, code] of [['index.html', indexHtml], ['assets/myspace-plus.js', myspacePlus], ['assets/card-history.js', cardHistory]]) {
    const re = /(?:src|href)\s*=\s*"([^"]*)"/g;
    let m;
    while ((m = re.exec(code)) !== null) {
      const url = m[1].trim();
      if (/^(https?:)?\/\//i.test(url) && !ALLOWED.includes(url)) offenders.push(`${name}: ${url}`);
    }
  }
  assert.deepEqual(offenders, [], `external URLs leaked into src/href:\n${offenders.join('\n')}`);
});

test('no network APIs are used at runtime', () => {
  const patterns = [
    [/\bfetch\s*\(/, 'fetch()'],
    [/\bXMLHttpRequest\b/, 'XMLHttpRequest'],
    [/\bnew\s+WebSocket\b/, 'WebSocket'],
    [/\bsendBeacon\s*\(/, 'navigator.sendBeacon'],
    [/\bnew\s+EventSource\b/, 'EventSource'],
  ];
  for (const [name, code] of [['index.html', indexHtml], ['assets/myspace-plus.js', myspacePlus], ['assets/card-history.js', cardHistory]]) {
    for (const [re, label] of patterns) {
      assert.ok(!re.test(code), `${name} must not use ${label} (offline guarantee)`);
    }
  }
});

test('vendored third-party runtime files are present (no CDN needed)', () => {
  assert.ok(readFileSync(resolve(ROOT, 'assets/tailwind.js'), 'utf8').length > 10000,
    'assets/tailwind.js should be the vendored Tailwind build');
});

// ------------------------------------------------------- persistence ------

test('versioned storage keys are declared', () => {
  const keys = [
    ['mybingo.savedBoard.v1', indexHtml],
    ['mybingo.world.v1', indexHtml],
    ['mybingo.rippyChat.v1', indexHtml],
    ['myspace.world.v1', myspacePlus],
    ['mybingo.cards.v1', cardHistory],
  ];
  for (const [key, code] of keys) {
    assert.ok(code.includes(key), `storage key ${key} must be declared`);
    assert.match(key, /\.v\d+$/, `${key} must be versioned`);
  }
});

test('debounced saves are flushed when the page goes away', () => {
  for (const code of [indexHtml, myspacePlus]) {
    assert.match(code, /addEventListener\('pagehide', flushSave\)/, 'a pending save must not die with the tab');
  }
});

// -------------------------------------------------------------- assets ----

test('every asset referenced by index.html exists on disk', () => {
  const missing = [];
  const re = /(?:src|href)\s*=\s*"([^"]*)"/g;
  let m;
  while ((m = re.exec(indexHtml)) !== null) {
    const url = m[1].trim();
    if (!url || url.startsWith('#') || url.includes('${')) continue;   // hash links / template literals
    if (/^(https?:)?\/\//i.test(url) || /^(data|javascript|mailto|blob):/i.test(url)) continue;
    const fileUrl = url.split(/[?#]/)[0];
    if (!fileUrl) continue;
    if (!existsSync(resolve(ROOT, fileUrl))) missing.push(url);
  }
  assert.deepEqual(missing, [], `broken references: ${missing.join(', ')}`);
});

test('every font referenced by assets/fonts.css exists on disk', () => {
  const missing = [];
  const re = /url\(\s*['"]?([^'")]+)['"]?\s*\)/g;
  let m;
  while ((m = re.exec(fontsCss)) !== null) {
    const ref = m[1].trim();
    if (/^(https?:)?\/\//i.test(ref)) continue; // would also fail the offline test
    const fileUrl = ref.split(/[?#]/)[0];
    if (!existsSync(resolve(ROOT, 'assets', fileUrl))) missing.push(ref);
  }
  assert.deepEqual(missing, [], `broken font references: ${missing.join(', ')}`);
});

// ------------------------------------------------------------- routing ----

test('hash router is wired up', () => {
  assert.match(indexHtml, /function\s+parseHash\s*\(/, 'parseHash() must exist');
  assert.match(indexHtml, /addEventListener\(\s*['"]hashchange['"]/, 'hashchange listener must exist');
  assert.match(indexHtml, /function\s+render\s*\(/, 'render() dispatcher must exist');
});

test('nav routes are well-formed and cover the core sections', () => {
  const routes = [...indexHtml.matchAll(/href="#\/([^"]*)"/g)].map((m) => m[1]);
  assert.ok(routes.length >= 15, `expected nav links, found ${routes.length}`);
  assert.ok(routes.includes(''), 'the home link #/ must exist');
  for (const r of routes) {
    if (r === '') continue; // '#/' home link
    assert.match(r, /^[a-z0-9]/i, `route must start with a segment: #/${r}`);
  }
  const firstSegments = new Set(routes.map((r) => r.split('/')[0].split('?')[0]));
  for (const must of ['forum', 'cards', 'im', 'mail', 'friends', 'edit', 'faq', 'privacy', 'terms', 'safety']) {
    assert.ok(firstSegments.has(must), `core route #/${must} must be linked`);
  }
});

// -------------------------------------------------------- accessibility ----

test('bingo canvas is labelled and wins are announced', () => {
  assert.match(indexHtml, /id="bingo-canvas"[^>]*aria-label="[^"]*Bingo/i,
    'canvas needs an aria-label mentioning Bingo');
  assert.match(indexHtml, /aria-live="polite"/, 'aria-live regions must exist');
  assert.match(indexHtml, /role="status"/, 'status live region must exist');
});

test('reduced-motion preference is respected', () => {
  assert.match(indexHtml, /prefers-reduced-motion:\s*reduce/,
    'animations must honour prefers-reduced-motion');
});

// ---------------------------------------------------------- sebastian -----

test('Sebastian\'s lists: Billy Joe Armstrong, no Chiodos/Underoath/Invader Zim/Degrassi', () => {
  const meBlock = indexHtml.slice(
    indexHtml.indexOf('const ME = {'),
    indexHtml.indexOf('const FRIENDS = ['),
  );
  assert.ok(meBlock.includes('Billy Joe Armstrong'), 'Billy Joe Armstrong should be in Heroes');
  assert.ok(!/Hayley|Hailey/.test(meBlock), 'Hailey/Hayley Williams should be gone from Sebastian');
  assert.ok(!/Chiodos|Underoath/.test(meBlock), 'Chiodos and Underoath should be gone from Music');
  assert.ok(!/Invader Zim|Degrassi/.test(meBlock), 'Invader Zim and Degrassi should be gone from TV');
  assert.match(meBlock, /music: 'MCR, Fall Out Boy, P!ATD, The Used, Brand New, Taking Back Sunday'/);
  assert.match(meBlock, /tv: 'Gilmore Girls \(do not tell anyone\)'/);
  assert.match(meBlock, /heroes: 'Gerard Way, Pete Wentz, Billy Joe Armstrong, my mom/);
});

// ----------------------------------------------------- default template ----

test('page opens on the 2007 emo template, not a saved non-emo board', () => {
  // Boot falls back to the emo preset...
  assert.match(indexHtml, /if\s*\(\s*!restoreState\(\)\s*\)\s*loadPreset\(['"]emo['"]\)/,
    'DOMContentLoaded boot must fall back to loadPreset(\'emo\')');
  // ...and restoreState() only resurrects a saved emo board, so a saved
  // Net Addict / Scene Kid / uploaded card cannot take over on open.
  const restoreFn = indexHtml.slice(
    indexHtml.indexOf('function restoreState('),
    indexHtml.indexOf('function syncStampUI('),
  );
  assert.ok(restoreFn.includes('emo_bingo_2007.png'),
    'restoreState() must only restore the emo template board');
  assert.match(restoreFn, /snap\.fileName\s*!==\s*['"]emo_bingo_2007\.png['"]\s*\)\s*return false/,
    'restoreState() must reject saved non-emo boards so boot defaults to emo');
});
