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
import { buildCss, CSS_PATH } from '../scripts/build-css.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');

const indexHtml = read('index.html');
const myspacePlus = read('assets/myspace-plus.js');
const chatLines = read('assets/chat-lines.js');
const chatEngine = read('assets/chat-engine.js');
const cardHistory = read('assets/card-history.js');
const gridDetect = read('assets/grid-detect.js');
const fontsCss = read('assets/fonts.css');
const appCode = indexHtml + '\n' + myspacePlus;

// ---------------------------------------------------------------- files ----

const REQUIRED_FILES = [
  'index.html',
  'assets/myspace-plus.js',
  'assets/chat-lines.js',
  'assets/chat-engine.js',
  'assets/card-history.js',
  'assets/grid-detect.js',
  'assets/tailwind.js',
  'assets/tailwind.css',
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
  for (const [name, code] of [['index.html', indexHtml], ['assets/myspace-plus.js', myspacePlus], ['assets/chat-lines.js', chatLines], ['assets/chat-engine.js', chatEngine], ['assets/card-history.js', cardHistory], ['assets/grid-detect.js', gridDetect]]) {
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
  for (const [name, code] of [['index.html', indexHtml], ['assets/myspace-plus.js', myspacePlus], ['assets/chat-lines.js', chatLines], ['assets/chat-engine.js', chatEngine], ['assets/card-history.js', cardHistory], ['assets/grid-detect.js', gridDetect]]) {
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

// ---------------------------------------------------------- performance ----

test('tailwind.css is up to date and the JIT compiler is not shipped to the page', async () => {
  assert.equal(readFileSync(CSS_PATH, 'utf8'), await buildCss(), 'stale stylesheet: run `npm run css`');
  assert.ok(!/<script[^>]+tailwind\.js/.test(indexHtml), 'index.html must link tailwind.css, not run tailwind.js');
});

// ---------------------------------------------------------------- chats ----

const { MSChat } = new Function('window', `${chatLines}\n${chatEngine}\nreturn window;`)({});
const chatSource = myspacePlus.slice(myspacePlus.indexOf('const GENERIC = {'), myspacePlus.indexOf('const GROUP_SEEDS'));
const chat = { TOPICS: MSChat.TOPICS, ...new Function(`${chatSource}; return { GENERIC, BRAIN, AWAY, CHAT_LOGS };`)() };
const friendStart = indexHtml.indexOf('const FRIENDS = [');
const FRIENDS = new Function(`${indexHtml.slice(friendStart, indexHtml.indexOf('\n    ];', friendStart) + 7)} return FRIENDS;`)();
const rippyStart = indexHtml.indexOf('const RIPPY = {');
const { RIPPY, RIPPY_BANK } = new Function(`${indexHtml.slice(rippyStart, indexHtml.indexOf('function imReply(', rippyStart))} return { RIPPY, RIPPY_BANK };`)();
const { topicOf } = MSChat;

// A conversation with one buddy. Same seed, same answers.
function talk(id, { gossip = [], ctx = {}, seed = 7 } = {}) {
  const mem = {};
  const rippy = id === 'rippy';
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const say = (text) => MSChat.reply({
    id, text, mem, gossip, rnd, friends: FRIENDS.concat(RIPPY),
    person: rippy ? RIPPY : FRIENDS.find((f) => f.id === id), bank: rippy ? RIPPY_BANK : chat.BRAIN[id], shared: rippy ? {} : chat.GENERIC,
    ctx: { name: 'sebastian', hour: 20, hourLabel: '8:12 PM', myRank: 2, bingos: 3, marks: 17, ...ctx },
  });
  return { say, mem };
}

test('every chat topic has lines and every buddy has a chat log', () => {
  for (const [topic] of chat.TOPICS) assert.ok(chat.GENERIC[topic]?.length >= 2, `GENERIC.${topic} needs lines`);
  const topics = new Set(['default', ...chat.TOPICS.map(([topic]) => topic)]);
  for (const [id, bank] of Object.entries(chat.BRAIN)) {
    for (const topic of Object.keys(bank)) assert.ok(topics.has(topic), `BRAIN.${id}.${topic} can never be reached`);
  }
  const ids = [...appCode.matchAll(/id: '([a-z]+)', screenName:/g)].map((m) => m[1]).filter((id) => id !== 'me');
  assert.ok(ids.length >= 18);
  for (const id of new Set(ids)) assert.ok(chat.CHAT_LOGS[id]?.length, `${id} needs a chat log`);
});

test('chat topics match whole words', () => {
  assert.equal(topicOf('what do you think of this'), '', '"this" must not count as "hi"');
  assert.equal(topicOf('hi!!'), 'hello');
  assert.equal(topicOf('do u like My Chemical Romance'), 'mcr');
  assert.equal(topicOf('did you move me in your top 8'), 'top8');
});

test('buddies answer what was actually said', () => {
  for (const id of ['kait', 'ethan', 'tom', 'rippy']) {
    const { say } = talk(id);
    assert.match(say('i got a new skateboard'), /skateboard/i, id);
    assert.match(say('should i dye my hair black or red'), /black|red/i, id);
    assert.match(say('my brother keeps stealing my hoodie'), /your brother|ur brother/i, id);
    assert.match(say('no one likes me'), /\bi do\b/i, `${id} heard "no" instead of "no one"`);
  }
  assert.match(talk('devin').say('what do u think of kait'), /kait/i);
});

test('buddies remember, and follow the thread', () => {
  const { say } = talk('devin');
  say('hey my favorite band is the used');
  say('my dog is named biscuit'); // not an answer to "whats ur fav song"
  assert.match(say('whats my favorite band'), /the used/i);
  assert.match(say('whats my dogs name'), /biscuit/i);
  say('i failed math');
  assert.match(say('what were we talking about'), /math/i);
});

test('buddies get serious when it is serious', () => {
  const { say, mem } = talk('kayla');
  assert.doesNotMatch(say('my cat died'), /xD|!!/);
  assert.ok(mem.heavy > 0);
  assert.doesNotMatch(say('he was 14'), /xD|!!/);
});

test('gossip travels, and the page is visible', () => {
  const gossip = [];
  talk('kait', { gossip }).say('i failed math');
  assert.match(talk('ethan', { gossip }).say('hey'), /kait.*math/i);
  assert.match(talk('devin').say('how many bingos do i have'), /3 bingos/i);
});

test('chat never crashes, leaks a placeholder, or repeats itself back to back', () => {
  const words = ['i', 'my mom', 'u', 'what', 'is', 'the', 'cat', 'broke', '?', '!', 'no', 'yes', 'mcr', 'kait', 'should', 'or', 'if', 'xD', '<b>', '$&', 'bc', 'died', 'school', 'going to', 'r u', 'why', 'ñ'];
  let seed = 3;
  const roll = (n) => (seed = (seed * 16807) % 2147483647) % n;
  for (const id of [...FRIENDS.map((f) => f.id), 'rippy']) {
    const { say } = talk(id);
    for (let i = 0; i < 300; i++) {
      const text = Array.from({ length: 1 + roll(8) }, () => words[roll(words.length)]).join(' ');
      const line = say(text);
      assert.ok(line && !/undefined|NaN|\[object|\{\w+\}/.test(line), `${id}: "${text}" => ${line}`);
    }
    const chatty = talk(id);
    const lines = ['i got a dog', 'i got a hat', 'i got a car', 'i got a job'].map(chatty.say);
    for (let i = 1; i < lines.length; i++) assert.notEqual(lines[i], lines[i - 1], id);
  }
});
