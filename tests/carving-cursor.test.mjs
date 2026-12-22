/**
 * Carving-cursor tests. The feature is a standalone IIFE that only
 * touches document/window/localStorage/matchMedia, so it runs here in
 * node:vm against a tiny fake DOM — no browser needed.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');
const code = read('assets/carving-cursor.js');
const indexHtml = read('index.html');
const KEY = 'mybingo.carving-cursor.v1';

class FakeEl {
  constructor(tag) {
    this.tagName = tag.toUpperCase();
    this.children = [];
    this.parentNode = null;
    this.style = {};
    this.attributes = {};
    this.textContent = '';
    this._listeners = {};
    const set = new Set();
    this.classList = {
      add: (c) => set.add(c),
      remove: (c) => set.delete(c),
      contains: (c) => set.has(c),
      _set: set,
    };
  }
  appendChild(child) { child.parentNode = this; this.children.push(child); return child; }
  removeChild(child) {
    const i = this.children.indexOf(child);
    if (i !== -1) this.children.splice(i, 1);
    child.parentNode = null;
    return child;
  }
  setAttribute(k, v) { this.attributes[k] = String(v); }
  getAttribute(k) { return k in this.attributes ? this.attributes[k] : null; }
  addEventListener(type, fn) { (this._listeners[type] ??= []).push(fn); }
  removeEventListener(type, fn) {
    this._listeners[type] = (this._listeners[type] || []).filter((f) => f !== fn);
  }
  focus() { this.focused = true; }
}

function fire(el, type, event = {}) {
  for (const fn of [...(el._listeners[type] || [])]) fn(event);
}

function walk(el, fn) {
  if (!el) return;
  fn(el);
  for (const child of el.children) walk(child, fn);
}

function findAll(root, pred) {
  const out = [];
  walk(root, (el) => { if (pred(el)) out.push(el); });
  return out;
}

function makeHarness({ stored = null, finePointer = true, reducedMotion = false } = {}) {
  const storage = new Map();
  if (stored !== null) storage.set(KEY, stored);
  const timers = new Map();
  let nextTimerId = 1;

  const documentElement = new FakeEl('html');
  const head = new FakeEl('head');
  const body = new FakeEl('body');

  const documentStub = {
    readyState: 'complete',
    documentElement,
    head,
    body,
    _listeners: {},
    createElement: (tag) => new FakeEl(tag),
    addEventListener(type, fn) { (this._listeners[type] ??= []).push(fn); },
    removeEventListener(type, fn) {
      this._listeners[type] = (this._listeners[type] || []).filter((f) => f !== fn);
    },
    getElementById(id) {
      for (const root of [documentElement, head, body]) {
        const found = findAll(root, (el) => el.attributes.id === id);
        if (found.length) return found[0];
      }
      return null;
    },
  };

  const sandbox = {
    console,
    document: documentStub,
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: (k) => storage.delete(k),
    },
    matchMedia: (query) => ({
      matches: query.includes('pointer: fine') ? finePointer : query.includes('prefers-reduced-motion') ? reducedMotion : false,
    }),
    setTimeout: (fn, ms) => { const id = nextTimerId++; timers.set(id, { fn, ms }); return id; },
    clearTimeout: (id) => timers.delete(id),
    _listeners: {},
    addEventListener(type, fn) { (this._listeners[type] ??= []).push(fn); },
    removeEventListener(type, fn) {
      this._listeners[type] = (this._listeners[type] || []).filter((f) => f !== fn);
    },
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;

  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);

  const runNextTimer = () => {
    const [id, timer] = timers.entries().next().value;
    assert.ok(timer, 'expected a scheduled timer');
    timers.delete(id);
    timer.fn();
    return timer.ms;
  };

  const byId = (id) => documentStub.getElementById(id);
  const dialog = () => findAll(body, (el) => el.attributes.role === 'dialog')[0];
  const splats = () => findAll(body, (el) => el.attributes.class === 'carving-splat');

  return { sandbox, document: documentStub, storage, timers, runNextTimer, byId, dialog, splats, fire };
}

// ------------------------------------------------------------ wiring ------

test('index.html loads the carving-cursor script and the key is versioned', () => {
  assert.ok(indexHtml.includes('<script src="assets/carving-cursor.js"></script>'));
  assert.ok(code.includes(`'${KEY}'`), 'storage key must be declared');
  assert.match(KEY, /\.v\d+$/);
});

test('carving cursor stays offline (no fetch / XHR / WebSocket)', () => {
  assert.ok(!/\bfetch\s*\(/.test(code));
  assert.ok(!/\bXMLHttpRequest\b/.test(code));
  assert.ok(!/new\s+WebSocket\b/.test(code));
  assert.ok(!/https?:\/\//.test(code.replace(/xmlns="http[^"]*"/g, '')));
});

test('two distinct SVG data-URI cursors are injected (clean + bloody)', () => {
  const h = makeHarness({ stored: 'off' });
  const style = findAll(h.document.head, (el) => el.attributes.id === 'carving-cursor-style')[0];
  assert.ok(style, 'style block injected');
  const cursors = style.textContent.match(/url\("data:image\/svg\+xml,[^"]*"\) 26 6, auto/g) || [];
  assert.equal(cursors.length, 2, 'clean and bloody cursor rules');
  assert.notEqual(cursors[0], cursors[1], 'bloody cursor must differ from clean one');
});

// ------------------------------------------------------------- prompt ------

test('first visit (fine pointer) shows the popup with the exact question', () => {
  const h = makeHarness();
  assert.equal(h.timers.size, 1, 'prompt is scheduled, not instant');
  assert.equal(h.runNextTimer(), 600);
  const d = h.dialog();
  assert.ok(d, 'dialog rendered');
  assert.equal(d.attributes['aria-modal'], 'true');
  const texts = [];
  walk(d, (el) => { if (el.textContent) texts.push(el.textContent); });
  assert.ok(texts.some((t) => t.includes('Would you like to enable carving cursor? 💔🥀')),
    'exact prompt wording');
  // Just the question and the buttons — no disclaimer / safety copy.
  assert.equal(findAll(d, (el) => el.attributes.href === '#/safety').length, 0,
    'no safety link in the popup');
  assert.ok(!texts.some((t) => /fake pixels|no real/i.test(t)), 'no disclaimer text');
  assert.ok(h.byId('carving-enable'), 'yes button exists');
  assert.ok(h.byId('carving-decline'), 'no button exists');
});

test('saying yes enables the razor cursor and remembers it', () => {
  const h = makeHarness();
  h.runNextTimer();
  fire(h.byId('carving-enable'), 'click');
  assert.equal(h.sandbox.CarvingCursor.isEnabled(), true);
  assert.ok(h.document.documentElement.classList.contains('carving-cursor-on'));
  assert.equal(h.storage.get(KEY), 'on');
  assert.equal(h.dialog(), undefined, 'popup dismissed');
});

test('saying no leaves the cursor alone and remembers it', () => {
  const h = makeHarness();
  h.runNextTimer();
  fire(h.byId('carving-decline'), 'click');
  assert.equal(h.sandbox.CarvingCursor.isEnabled(), false);
  assert.ok(!h.document.documentElement.classList.contains('carving-cursor-on'));
  assert.equal(h.storage.get(KEY), 'off');
});

test('Escape counts as no', () => {
  const h = makeHarness();
  h.runNextTimer();
  fire(h.document, 'keydown', { key: 'Escape' });
  assert.equal(h.storage.get(KEY), 'off');
  assert.equal(h.dialog(), undefined);
});

test('a stored "on" enables immediately with no popup; "off" stays quiet', () => {
  const on = makeHarness({ stored: 'on' });
  assert.equal(on.sandbox.CarvingCursor.isEnabled(), true);
  assert.ok(on.document.documentElement.classList.contains('carving-cursor-on'));
  assert.equal(on.timers.size, 0, 'no prompt when already opted in');

  const off = makeHarness({ stored: 'off' });
  assert.equal(off.sandbox.CarvingCursor.isEnabled(), false);
  assert.equal(off.timers.size, 0, 'no popup after declining');
});

test('touch screens never get the popup (no cursor to replace)', () => {
  const h = makeHarness({ finePointer: false });
  assert.equal(h.timers.size, 0);
});

// -------------------------------------------------------------- clicks ----

test('clicking while enabled makes the cursor bloody and splats a little blood', () => {
  const h = makeHarness({ stored: 'on' });
  fire(h.sandbox.window, 'pointerdown', { clientX: 120, clientY: 240, pointerType: 'mouse' });
  assert.ok(h.document.documentElement.classList.contains('carving-cursor-bloody'),
    'cursor switches to the bloody variant');
  assert.equal(h.splats().length, 1, 'one splat at the click');
  const splat = h.splats()[0];
  assert.equal(splat.style.left, '120px');
  assert.equal(splat.style.top, '240px');
  assert.ok(findAll(splat, (el) => el.attributes.class === 'carving-splat-dot').length >= 5,
    'splat is made of little blood dots');
  h.runNextTimer(); // bloody reset
  assert.ok(!h.document.documentElement.classList.contains('carving-cursor-bloody'),
    'cursor cleans itself after a moment');
});

test('touch taps do not bloody the cursor', () => {
  const h = makeHarness({ stored: 'on' });
  fire(h.sandbox.window, 'pointerdown', { clientX: 10, clientY: 10, pointerType: 'touch' });
  assert.ok(!h.document.documentElement.classList.contains('carving-cursor-bloody'));
  assert.equal(h.splats().length, 0);
});

test('the corner toggle flips state and persists, and disabling clears blood', () => {
  const h = makeHarness({ stored: 'off' });
  const toggle = h.byId('carving-cursor-toggle');
  assert.ok(toggle, 'toggle pill rendered');
  fire(toggle, 'click');
  assert.equal(h.storage.get(KEY), 'on');
  assert.equal(toggle.getAttribute('aria-pressed'), 'true');
  fire(h.sandbox.window, 'pointerdown', { clientX: 1, clientY: 1, pointerType: 'mouse' });
  assert.ok(h.document.documentElement.classList.contains('carving-cursor-bloody'));
  fire(toggle, 'click');
  assert.equal(h.storage.get(KEY), 'off');
  assert.ok(!h.document.documentElement.classList.contains('carving-cursor-on'));
  assert.ok(!h.document.documentElement.classList.contains('carving-cursor-bloody'));
});
