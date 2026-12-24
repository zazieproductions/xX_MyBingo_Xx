/**
 * Adding a card to the board: the paths a phone user is most likely to take.
 * These guard the parts that are easy to regress quietly: asking for a
 * keyboard-operable dropzone, validating a file before it is decoded,
 * downscaling camera photos on the way in, and only celebrating on the wall
 * when the picture actually loaded.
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

test('dropzone is keyboard-operable and announced as a button', () => {
  const tag = html.match(/<div id="dropzone"[\s\S]*?>/)[0];
  assert.match(tag, /role="button"/);
  assert.match(tag, /tabindex="0"/);
  assert.match(tag, /onkeydown="[^"]*(Enter|' ')[^"]*"/);
  assert.match(tag, /aria-label="[^"]+"/);
});

test('uploads are validated before anything is decoded', () => {
  const src = between('function readImageFile(', '// Drag and Drop');
  assert.match(src, /isImageFile\(file\)/, 'readImageFile must check the file is an image');
  assert.match(src, /INGEST_MAX_BYTES/, 'readImageFile must refuse oversized files');
  assert.match(src, /reader\.onerror/, 'the FileReader path needs an error handler');
  assert.match(html, /function isImageFile\(/, 'an isImageFile() guard must exist');
  assert.match(html, /\/\^image\\\//, 'isImageFile() must trust the MIME type when there is one');
});

test('big camera photos are decoded off an object URL and downscaled on ingest', () => {
  const src = between('function readImageFile(', '// Drag and Drop');
  assert.match(src, /URL\.createObjectURL/, 'object URLs decode without the base64 memory spike');
  assert.match(html, /INGEST_MAX_DIM/, 'an ingest size cap must exist');
  assert.match(html, /URL\.revokeObjectURL/, 'object URLs must be released');
  const loader = between('function loadBingoImageFromSrc(', 'function loadPreset(');
  assert.match(loader, /naturalWidth/, 'decode must check the real pixel size');
  assert.match(loader, /loadBingoImageFromSrc\(small/, 'oversized pictures re-enter through the downscaled copy');
});

test('a picture that fails to decode never posts to the wall', () => {
  const inFlight = between('function readImageFile(', '// Drag and Drop');
  assert.doesNotMatch(inFlight, /postFriendComment/,
    'the wall comment belongs in the success path, not the read path');
  const loader = between('function loadBingoImageFromSrc(', 'function loadPreset(');
  assert.match(loader, /pendingUploadComment/, 'uploads carry their file name only until the picture decodes');
  assert.match(loader, /if \(freshUpload && pendingUploadComment\)/, 'the wall comment fires only on success');
});

test('an upload that lands on a phone announces the scanner result and jumps to the stamp tab', () => {
  const loader = between('function loadBingoImageFromSrc(', 'function loadPreset(');
  assert.match(loader, /isPhoneLayout\(\)/);
  assert.match(loader, /window\.Mobile\.showTool\('stamp'\)/);
  assert.match(html, /return det\.ok;/, 'autoDetectGrid must report whether it found the grid');
  assert.match(js, /showTool: showTool/, 'mobile.js must expose showTool');
});

test('the busy dropzone state is styled', () => {
  assert.match(html, /#dropzone\.is-loading/, 'the loading style lives in the inline stylesheet (every screen gets it)');
  assert.match(html, /setDropzoneLoading\(true\)/);
  assert.match(html, /setDropzoneLoading\(false\)/);
  assert.match(css, /html\.touch #dropzone/, 'phones get a finger-sized dropzone');
});

test('scanner readout is a live region', () => {
  assert.match(html, /id="scanner-status"[^>]*role="status"/);
});
