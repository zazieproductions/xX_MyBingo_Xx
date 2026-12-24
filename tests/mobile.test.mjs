/**
 * The phone layout is the same page rearranged, so these tests guard the ways
 * it could quietly fall behind the desktop one.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (rel) => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
const html = read('index.html');
const js = read('assets/mobile.js');
const css = read('assets/mobile.css');

const between = (from, to) => {
  const start = html.indexOf(from);
  const end = html.indexOf(to, start);
  assert.ok(start !== -1 && end !== -1, `could not find ${from}`);
  return html.slice(start, end);
};
const routes = (markup) => new Set([...markup.matchAll(/href="(#\/[^"]*)"/g)].map((m) => m[1]));

test('every page in the desktop nav is also linked in the phone tabs or menu', () => {
  const desktop = routes(between('<header', '</header>'));
  const phone = routes(between('id="m-tabbar"', '<script'));
  assert.ok(desktop.size >= 15, `expected desktop nav links, found ${desktop.size}`);
  assert.deepEqual([...desktop].filter((r) => !phone.has(r)), [], 'missing from the phone menu');
});

test('mobile.js runs first and mobile.css comes last in <head>', () => {
  const head = html.slice(0, html.indexOf('</head>'));
  assert.ok(head.includes('assets/mobile.js') && head.includes('assets/mobile.css'));
  assert.ok(head.indexOf('assets/mobile.js') < head.indexOf('assets/tailwind.css'));
  assert.ok(head.indexOf('assets/mobile.css') > head.lastIndexOf('</style>'));
});

test('phone styles cannot reach the desktop layout', () => {
  const flat = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const stray = [];
  for (const [, selector] of flat.matchAll(/(?<=^|[{};])([^{}@;]+)\{/g)) {
    // split on commas that are not inside :is() / :not()
    for (const part of selector.split(/,(?![^()]*\))/)) {
      const s = part.trim();
      if (!/^html(\.|:not\(\.)/.test(s) && !/^(\.m-|#m-|\.share-only|from$|to$)/.test(s)) stray.push(s);
    }
  }
  assert.deepEqual(stray, []);
});

test('people can still pinch to zoom', () => {
  const viewport = html.match(/<meta name="viewport"[^>]*>/)[0];
  assert.doesNotMatch(viewport, /user-scalable|maximum-scale/);
});

test('mobile files stay offline', () => {
  assert.doesNotMatch(js + css, /https?:\/\//);
  assert.doesNotMatch(js, /\bfetch\s*\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource/);
});
