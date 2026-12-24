/**
 * The grid detector, tested against procedurally rendered "internet cards":
 * plain white modern cards, near-invisible gray lines, dark neon themes,
 * pastel colored cells, heavy text inside cells, ruled-lines-only layouts,
 * landscape cards and images with no grid at all.
 * No fixtures, no network — every card is rasterized here.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const gridDetectSrc = readFileSync(new URL('../assets/grid-detect.js', import.meta.url), 'utf8');
const { GridDetect } = new Function('window', `${gridDetectSrc}\nreturn window;`)({});

// ---------------------------------------------------------- rasterizer ----

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function newImg(w, h, [r, g, b]) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < data.length; i += 4) { data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = 255; }
  return { data, w, h };
}

function px(img, x, y, [r, g, b]) {
  if (x < 0 || y < 0 || x >= img.w || y >= img.h) return;
  const i = (y * img.w + x) * 4;
  img.data[i] = r; img.data[i + 1] = g; img.data[i + 2] = b;
}

function rect(img, x, y, w, h, color) {
  for (let j = Math.max(0, y); j < Math.min(img.h, y + h); j++)
    for (let i = Math.max(0, x); i < Math.min(img.w, x + w); i++) px(img, i, j, color);
}

function hLine(img, y, x0, x1, thickness, color) { rect(img, x0, y, x1 - x0, thickness, color); }
function vLine(img, x, y0, y1, thickness, color) { rect(img, x, y0, thickness, y1 - y0, color); }

function addNoise(img, amp, seed) {
  const rand = mulberry32(seed);
  for (let i = 0; i < img.data.length; i += 4) {
    for (let c = 0; c < 3; c++) {
      const d = (rand() * 2 - 1) * amp;
      img.data[i + c] = Math.max(0, Math.min(255, img.data[i + c] + d));
    }
  }
}

// Little dark rectangles standing in for a word's glyphs
function addGlyphs(img, x0, y0, x1, y1, count, seed) {
  const rand = mulberry32(seed);
  for (let n = 0; n < count; n++) {
    const gx = Math.floor(x0 + rand() * (x1 - x0 - 4));
    const gy = Math.floor(y0 + rand() * (y1 - y0 - 3));
    const gw = 1 + Math.floor(rand() * 3), gh = 2 + Math.floor(rand() * 3);
    rect(img, gx, gy, gw, gh, [60, 60, 60]);
  }
}

/** A grid region inset inside a card. Returns the true box in px. */
function gridArea(img, rows, cols, yTopFrac) {
  const x0 = Math.round(img.w * 0.07), y0 = Math.round(img.h * yTopFrac);
  const x1 = Math.round(img.w * 0.93), y1 = Math.round(img.h * 0.96);
  return { x0, y0, x1, y1 };
}

function drawGrid(img, area, rows, cols, lineColor, lineW) {
  const { x0, y0, x1, y1 } = area;
  const sx = (x1 - x0) / cols, sy = (y1 - y0) / rows;
  for (let c = 0; c <= cols; c++) vLine(img, Math.round(x0 + c * sx) - Math.floor(lineW / 2), y0, y1, lineW, lineColor);
  for (let r = 0; r <= rows; r++) hLine(img, Math.round(y0 + r * sy) - Math.floor(lineW / 2), x0, x1, lineW, lineColor);
}

function headerBand(img, color, text = true) {
  rect(img, 0, 0, img.w, Math.round(img.h * 0.13), color);
  if (text) addGlyphs(img, img.w * 0.2, img.h * 0.035, img.w * 0.8, img.h * 0.1, 120, 999);
}

const near = (a, b, tol) => Math.abs(a - b) <= tol;
const normBox = (img, a) => ({ x1: a.x0 / img.w, y1: a.y0 / img.h, x2: a.x1 / img.w, y2: a.y1 / img.h });

function expectBox(det, truth, tolPx) {
  assert.ok(near(det.x1, truth.x1, tolPx), `x1 off: ${det.x1} vs ${truth.x1}`);
  assert.ok(near(det.y1, truth.y1, tolPx), `y1 off: ${det.y1} vs ${truth.y1}`);
  assert.ok(near(det.x2, truth.x2, tolPx), `x2 off: ${det.x2} vs ${truth.x2}`);
  assert.ok(near(det.y2, truth.y2, tolPx), `y2 off: ${det.y2} vs ${truth.y2}`);
}

// -------------------------------------------------------------- cases -----

test('classic white card, black lines, title header', () => {
  const w = 500, h = 620;
  const img = newImg(w, h, [255, 255, 255]);
  headerBand(img, [17, 17, 17]);
  addGlyphs(img, w * 0.12, h * 0.2, w * 0.88, h * 0.9, 900, 7); // dense cell text
  const area = gridArea(img, 5, 5, 0.17);
  drawGrid(img, area, 5, 5, [40, 40, 40], 3);
  addNoise(img, 4, 42);

  const det = GridDetect.detect(img.data, w, h);
  assert.equal(det.ok, true, 'classic card must be detected');
  assert.equal(det.cols, 5);
  assert.equal(det.rows, 5);
  expectBox(det, normBox(img, area), 0.03);
});

test('near-invisible gray lines on white are still locked on', () => {
  const w = 480, h = 600;
  const img = newImg(w, h, [255, 255, 255]);
  addGlyphs(img, w * 0.12, h * 0.2, w * 0.88, h * 0.9, 500, 8);
  const area = gridArea(img, 5, 5, 0.08);
  drawGrid(img, area, 5, 5, [240, 240, 240], 2); // 15 levels of gray
  addNoise(img, 6, 43);

  const det = GridDetect.detect(img.data, w, h);
  assert.equal(det.ok, true, 'faint gray card must be detected');
  assert.equal(det.cols, 5);
  assert.equal(det.rows, 5);
  expectBox(det, normBox(img, area), 0.05);
});

test('dark neon-on-black cyber card', () => {
  const w = 520, h = 640;
  const img = newImg(w, h, [16, 16, 20]);
  headerBand(img, [40, 0, 40]);
  const area = gridArea(img, 5, 5, 0.17);
  // dark cells with a neon grid
  const { x0, y0, x1, y1 } = area;
  const sx = (x1 - x0) / 5, sy = (y1 - y0) / 5;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
    rect(img, Math.round(x0 + c * sx) + 2, Math.round(y0 + r * sy) + 2, Math.round(sx) - 4, Math.round(sy) - 4, [24, 24, 32]);
  }
  drawGrid(img, area, 5, 5, [57, 255, 20], 2);

  const det = GridDetect.detect(img.data, w, h);
  assert.equal(det.ok, true);
  assert.equal(det.cols, 5);
  assert.equal(det.rows, 5);
  expectBox(det, normBox(img, area), 0.03);
});

test('pastel colored cells with thick dark separators', () => {
  const w = 540, h = 600;
  const pastels = [[247, 200, 215], [200, 232, 247], [252, 243, 176], [209, 244, 212], [233, 213, 251]];
  const img = newImg(w, h, [255, 255, 255]);
  const area = gridArea(img, 5, 5, 0.06);
  const { x0, y0, x1, y1 } = area;
  const sx = (x1 - x0) / 5, sy = (y1 - y0) / 5;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
    rect(img, Math.round(x0 + c * sx), Math.round(y0 + r * sy), Math.ceil(sx), Math.ceil(sy), pastels[(r + c) % 5]);
  }
  drawGrid(img, area, 5, 5, [35, 35, 35], 5);

  const det = GridDetect.detect(img.data, w, h);
  assert.equal(det.ok, true);
  assert.equal(det.cols, 5);
  assert.equal(det.rows, 5);
  expectBox(det, normBox(img, area), 0.03);
});

test('ruled-lines-only modern card (no vertical lines at all)', () => {
  const w = 460, h = 640;
  const img = newImg(w, h, [255, 255, 255]);
  addGlyphs(img, w * 0.12, h * 0.12, w * 0.88, h * 0.9, 700, 11);
  // zebra rows and horizontal rules — nothing vertical
  const yTop = Math.round(h * 0.15), yBot = Math.round(h * 0.95);
  const rowH = Math.round((yBot - yTop) / 5);
  for (let r = 0; r <= 5; r++) hLine(img, yTop + r * rowH - 1, Math.round(w * 0.08), Math.round(w * 0.92), 2, [80, 80, 80]);

  const det = GridDetect.detect(img.data, w, h);
  assert.equal(det.rows, 5, 'horizontal rules must be found');
  assert.equal(det.ok, true);
  assert.ok(near(det.y1, yTop / h, 0.06), `y1 ${det.y1}`);
  assert.ok(near(det.y2, (yTop + 5 * rowH) / h, 0.06), `y2 ${det.y2}`);
  // the missing axis is synthesized square and centered
  assert.equal(det.cols, 5);
  assert.ok(Math.abs((det.x1 + det.x2) / 2 - 0.5) < 0.01, 'synthesized axis stays centered');
  assert.equal(det.confidence < 0.6, true, 'one-axis locks are honestly weaker');
});

test('landscape internet card, 5 by 4', () => {
  const w = 720, h = 480;
  const img = newImg(w, h, [250, 247, 240]);
  headerBand(img, [60, 40, 90]);
  addGlyphs(img, w * 0.05, h * 0.25, w * 0.95, h * 0.85, 700, 12);
  const area = { x0: Math.round(w * 0.05), y0: Math.round(h * 0.22), x1: Math.round(w * 0.95), y1: Math.round(h * 0.93) };
  const cols = 5, rows = 4;
  drawGrid(img, area, rows, cols, [50, 45, 60], 3);

  const det = GridDetect.detect(img.data, w, h);
  assert.equal(det.ok, true);
  assert.equal(det.cols, 5);
  assert.equal(det.rows, 4);
  expectBox(det, normBox(img, area), 0.03);
});

test('4x4 card', () => {
  const w = 440, h = 520;
  const img = newImg(w, h, [255, 255, 255]);
  const area = gridArea(img, 4, 4, 0.08);
  drawGrid(img, area, 4, 4, [20, 20, 20], 4);

  const det = GridDetect.detect(img.data, w, h);
  assert.equal(det.ok, true);
  assert.equal(det.cols, 4);
  assert.equal(det.rows, 4);
  expectBox(det, normBox(img, area), 0.03);
});

test('tophat-heavy card with a busy header banner (masked, not mistaken for lines)', () => {
  const w = 500, h = 630;
  const img = newImg(w, h, [245, 242, 238]);
  headerBand(img, [122, 0, 51], true);
  addGlyphs(img, w * 0.12, h * 0.25, w * 0.88, h * 0.92, 600, 13);
  const area = gridArea(img, 5, 5, 0.19);
  drawGrid(img, area, 5, 5, [10, 10, 10], 3);

  const det = GridDetect.detect(img.data, w, h);
  assert.equal(det.ok, true);
  assert.equal(det.cols, 5);
  assert.equal(det.rows, 5);
  expectBox(det, normBox(img, area), 0.05);
});

test('a picture with no grid at all degrades gracefully, not crashes', () => {
  const w = 480, h = 600;
  const img = newImg(w, h, [222, 226, 235]);
  // smooth diagonal gradient + one big blob: edges exist, lines do not
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = Math.max(0, Math.min(255, 222 + (x + y) * 0.08));
    const i = (y * w + x) * 4;
    img.data[i] = v * 0.95; img.data[i + 1] = v * 0.97; img.data[i + 2] = v;
  }
  rect(img, Math.round(w * 0.25), Math.round(h * 0.3), Math.round(w * 0.5), Math.round(h * 0.35), [120, 130, 150]);
  addNoise(img, 3, 44);

  const det = GridDetect.detect(img.data, w, h);
  assert.equal(det.ok, false);
  assert.equal(det.via, 'fallback');
  assert.equal(det.cols, 5);
  assert.equal(det.rows, 5);
});

test('detection is deterministic', () => {
  const w = 480, h = 600;
  const img = newImg(w, h, [255, 255, 255]);
  const area = gridArea(img, 5, 5, 0.1);
  drawGrid(img, area, 5, 5, [60, 60, 60], 2);
  const a = GridDetect.detect(img.data, w, h);
  const b = GridDetect.detect(img.data, w, h);
  assert.deepEqual(a, b);
});
