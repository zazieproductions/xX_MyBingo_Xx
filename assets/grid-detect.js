/* Grid detector: finds the bingo grid in an arbitrary card image.
 *
 * Pure functions, no DOM, no network — loaded by the page with <script src> and
 * by the test suite with new Function('window', …). Everything runs on a raw
 * RGBA buffer (a downscaled copy of the picture): ~600–900 px wide is plenty,
 * grid lines are long straight edges and survive any scale.
 *
 * How it works:
 *   1. Adjacent-pixel channel deltas (max of |ΔR|, |ΔG|, |ΔB|) — catches faint
 *      colored grid lines that vanish in a pure luma difference.
 *   2. Edge energy per row / per column; rows/columns are only scored over the
 *      card's middle 90%, and long flat title banners and side strips are masked
 *      out (a solid banner is not N divider lines).
 *   3. Peaks are found adaptively: if a threshold finds nothing, the edge
 *      sensitivity is lowered one step at a time — faint gray-on-white cards
 *      still detect.
 *   4. The best set of N+1 evenly spaced lines is fitted (N between 3 and 9
 *      squares). Failed faint cards get two more, weaker "strong line" cuts.
 *   5. Any surviving candidate must pass a per-line continuity gate: every
 *      fitted line must show an edge in ≥30% of the scan samples along the
 *      other axis. A fit latched onto text strokes is rejected instead of
 *      believed.
 *
 * Returns normalized 0–1 coordinates so the result survives any canvas size.
 * Exposes GridDetect.detect(rgba, width, height).
 */
(function (root) {
    'use strict';

    var VERSION = '3.00';
    var EDGE_TRIES = [12, 9, 6];        // abs channel delta for "there is an edge here"; tried in order
    var STRONG_TRIES = [0.72, 0.55, 0.4]; // fraction of the best peak a "grid line" must reach
    var MIN_CELLS = 3;
    var MAX_CELLS = 9;

    // ---------------- shared helpers ----------------

    function buildDeltas(rgba, w, h) {
        // Horizontal edge at (x, y): |Δ| between (x, y) and (x - 1, y)
        // Vertical edge at (x, y):   |Δ| between (x, y) and (x, y - 1)
        var dCol = new Float32Array(w * h); // column edge strength, indexed y * w + x
        var dRow = new Float32Array(w * h); // row edge strength
        for (var y = 0; y < h; y++) {
            var row = y * w;
            for (var x = 0; x < w; x++) {
                var i = (row + x) * 4;
                var r = rgba[i], g = rgba[i + 1], b = rgba[i + 2];
                if (x > 0) {
                    var il = i - 4;
                    dCol[row + x] = Math.max(Math.abs(r - rgba[il]), Math.abs(g - rgba[il + 1]), Math.abs(b - rgba[il + 2]));
                }
                if (y > 0) {
                    var iu = i - w * 4;
                    dRow[row + x] = Math.max(Math.abs(r - rgba[iu]), Math.abs(g - rgba[iu + 1]), Math.abs(b - rgba[iu + 2]));
                }
            }
        }
        return { dCol: dCol, dRow: dRow };
    }

    function lumaOf(rgba, w, h) {
        var luma = new Float32Array(w * h);
        for (var i = 0, p = 0; i < luma.length; i++, p += 4) {
            luma[i] = 0.299 * rgba[p] + 0.587 * rgba[p + 1] + 0.114 * rgba[p + 2];
        }
        return luma;
    }

    // Solid title banners / side strips are not cell dividers: mask thick flat bands out.
    function bandMask(means, devs) {
        var sorted = Array.from(means).sort(function (a, b) { return a - b; });
        var baseline = sorted[Math.floor(sorted.length / 2)]; // the card's own background tone
        var minRun = Math.max(8, Math.round(means.length * 0.06));
        var mask = new Uint8Array(means.length);
        var start = -1;

        function close(end) {
            if (start >= 0 && end - start >= minRun) {
                var sum = 0;
                for (var j = start; j < end; j++) sum += means[j];
                if (Math.abs(sum / (end - start) - baseline) >= 26) {
                    // dilate by 2px so the banner's own edges are masked too
                    for (var k = Math.max(0, start - 2); k < Math.min(means.length, end + 2); k++) mask[k] = 1;
                }
            }
            start = -1;
        }

        for (var i = 0; i <= means.length; i++) {
            var flat = i < means.length && devs[i] < 12;
            if (!flat) { close(i); continue; }
            if (start < 0) start = i;
            else if (Math.abs(means[i] - means[i - 1]) >= 26) { close(i); start = i; }
        }
        close(means.length);
        return mask;
    }

    function stats(scores, from, to) {
        var sum = 0, count = 0, i;
        for (i = from; i < to; i++) { sum += scores[i]; count++; }
        var mean = sum / count;
        var variance = 0;
        for (i = from; i < to; i++) variance += (scores[i] - mean) ** 2;
        return { mean: mean, std: Math.sqrt(variance / count) };
    }

    function findPeaks(scores, from, to, band) {
        var s = stats(scores, from, to);
        var threshold = s.mean + s.std * 0.55;
        var minSep = Math.max(4, Math.round((to - from) * 0.035)); // thick strokes give two edges: merge them
        var peaks = [];
        for (var i = Math.max(1, from + 1); i < Math.min(to, scores.length - 1); i++) {
            var isPeak = scores[i] > threshold && !band[i] &&
                scores[i] >= scores[i - 1] && scores[i] > scores[i + 1];
            if (!isPeak) continue;
            var prev = peaks[peaks.length - 1];
            if (prev && i - prev.pos < minSep) {
                if (scores[i] > prev.val) peaks[peaks.length - 1] = { pos: i, val: scores[i] };
            } else {
                peaks.push({ pos: i, val: scores[i] });
            }
        }
        return { peaks: peaks, mean: s.mean, std: s.std };
    }

    // Find the best set of N + 1 evenly spaced lines (the borders of N squares)
    function fitGrid(scores, length, minCoverage, band) {
        var from = Math.floor(length * 0.01);
        var to = Math.ceil(length * 0.99);
        var found = findPeaks(scores, from, to, band);
        var peaks = found.peaks, mean = found.mean;
        if (peaks.length < 4) return null;

        var maxVal = 0, k;
        for (k = 0; k < peaks.length; k++) maxVal = Math.max(maxVal, peaks[k].val);

        for (var t = 0; t < STRONG_TRIES.length; t++) {
            // Only lines as continuous as the best one can be grid lines; text rows are shorter
            var strong = peaks.filter(function (p) { return p.val >= maxVal * STRONG_TRIES[t]; });
            if (strong.length < 4) continue;
            var best = null, a, b;

            for (a = 0; a < strong.length; a++) {
                for (b = a + 1; b < strong.length; b++) {
                    var first = strong[a].pos, last = strong[b].pos, span = last - first;
                    if (span < length * minCoverage) continue;

                    for (var cells = MIN_CELLS; cells <= MAX_CELLS; cells++) {
                        var step = span / cells;
                        if (step < length * 0.05) continue;
                        var tol = Math.min(step * 0.42, length * 0.03);

                        var error = 0, energy = 0, matched = 0;
                        for (var i2 = 0; i2 <= cells; i2++) {
                            var target = first + i2 * step;
                            var nearest = Infinity, nearestVal = 0;
                            for (var j = 0; j < strong.length; j++) {
                                var d = Math.abs(strong[j].pos - target);
                                if (d < nearest) { nearest = d; nearestVal = strong[j].val; }
                            }
                            if (nearest > tol) break;
                            error += nearest / tol;
                            energy += nearestVal;
                            matched++;
                        }
                        if (matched !== cells + 1) continue;

                        // A real grid accounts for every strong line in the picture
                        var explained = 0;
                        for (var p2 = 0; p2 < strong.length; p2++) {
                            var off = (strong[p2].pos - first) / step;
                            var rounded = Math.round(off);
                            if (rounded >= 0 && rounded <= cells && Math.abs(off - rounded) * step <= tol) explained++;
                        }
                        var coverage = strong.length ? explained / strong.length : 1;
                        if (coverage < 0.6) continue;

                        var score = (energy / matched) * coverage *
                            (1 - 0.5 * (error / matched)) *
                            (0.5 + 0.5 * (span / length));
                        if (!best || score > best.score) {
                            best = {
                                score: score,
                                cells: cells,
                                start: first / length,
                                end: last / length,
                                strength: energy / matched,
                                mean: mean,
                                linePositions: (function () {
                                    var pts = [];
                                    for (var m = 0; m <= cells; m++) pts.push((first + m * step) / length);
                                    return pts;
                                })()
                            };
                        }
                    }
                }
            }

            if (!best) continue;
            if (best.strength < best.mean * 1.15) continue; // too faint to trust
            return best;
        }
        return null;
    }

    // A fitted line must be CONTINUOUS across the other axis: a true grid line is
    // present in nearly every scanline it spans, while text strokes occupy only a
    // few pixels. Returns the mean fraction of scan samples showing an edge.
    function lineContinuity(deltas, w, h, axis, linesPx, from, to, edge) {
        var limit = axis === 'x' ? w : h;
        var span = Math.max(1, to - from);
        var sum = 0;
        for (var li = 0; li < linesPx.length; li++) {
            var p = Math.round(linesPx[li]);
            var hits = 0;
            for (var i = from; i < to; i++) {
                var best = 0;
                for (var o = -1; o <= 1; o++) {
                    var q = p + o;
                    if (q < 0 || q >= limit) continue;
                    var v = axis === 'x' ? deltas[i * w + q] : deltas[q * w + i];
                    if (v > best) best = v;
                }
                if (best > edge) hits++;
            }
            sum += hits / span;
        }
        return sum / Math.max(1, linesPx.length);
    }

    // ---------------- main entry ----------------

    function attempt(dCol, dRow, luma, w, h, edge) {
        var EDGE = edge;
        var scanW = w, scanH = h;
        var colScanTop = Math.floor(scanH * 0.06); // ignore top border glare / tiny title noise
        var innerX0 = Math.floor(scanW * 0.05), innerX1 = Math.ceil(scanW * 0.95);
        var innerY0 = Math.floor(scanH * 0.05), innerY1 = Math.ceil(scanH * 0.95);

        var rowScore = new Float32Array(scanH);
        var colScore = new Float32Array(scanW);
        var x, y;
        for (y = 1; y < scanH; y++) {
            var hits = 0;
            var base = y * scanW;
            for (x = 0; x < scanW; x++) if (dRow[base + x] > EDGE) hits++;
            rowScore[y] = hits / scanW;
        }
        for (x = 1; x < scanW; x++) {
            var hits2 = 0, rows = 0;
            for (y = colScanTop; y < scanH; y++) {
                if (dCol[y * scanW + x] > EDGE) hits2++;
                rows++;
            }
            colScore[x] = hits2 / Math.max(1, rows);
        }

        // Means/deviations per row & column, for the banner mask
        var rowMean = new Float32Array(scanH), rowDev = new Float32Array(scanH);
        for (y = 0; y < scanH; y++) {
            var sum = 0, count = 0;
            for (x = innerX0; x < innerX1; x++) { sum += luma[y * scanW + x]; count++; }
            var mean = sum / Math.max(1, count);
            rowMean[y] = mean;
            var variance = 0;
            for (x = innerX0; x < innerX1; x++) variance += (luma[y * scanW + x] - mean) ** 2;
            rowDev[y] = Math.sqrt(variance / Math.max(1, count));
        }
        var colMean = new Float32Array(scanW), colDev = new Float32Array(scanW);
        var bandTop = Math.max(colScanTop, innerY0);
        for (x = 0; x < scanW; x++) {
            var sum2 = 0, count2 = 0;
            for (y = bandTop; y < innerY1; y++) { sum2 += luma[y * scanW + x]; count2++; }
            var mean2 = sum2 / Math.max(1, count2);
            colMean[x] = mean2;
            var variance2 = 0;
            for (y = bandTop; y < innerY1; y++) variance2 += (luma[y * scanW + x] - mean2) ** 2;
            colDev[x] = Math.sqrt(variance2 / Math.max(1, count2));
        }
        var rowBand = bandMask(rowMean, rowDev);
        var colBand = bandMask(colMean, colDev);

        var xFit = fitGrid(colScore, scanW, 0.35, colBand);
        var yFit = fitGrid(rowScore, scanH, 0.30, rowBand);

        // Continuity gate: sample the other axis's fitted span when we have one
        if (xFit) {
            var xs = xFit.linePositions.map(function (p) { return p * scanW; });
            var yTop = yFit ? Math.max(0, Math.floor(yFit.start * scanH)) : Math.floor(scanH * 0.05);
            var yBot = yFit ? Math.min(scanH, Math.ceil(yFit.end * scanH)) : Math.ceil(scanH * 0.95);
            if (lineContinuity(dCol, scanW, scanH, 'x', xs, yTop, yBot, EDGE) < 0.3) xFit = null;
        }
        if (yFit) {
            var ys = yFit.linePositions.map(function (p) { return p * scanH; });
            var xL = xFit ? Math.max(0, Math.floor(xFit.start * scanW)) : Math.floor(scanW * 0.05);
            var xR = xFit ? Math.min(scanW, Math.ceil(xFit.end * scanW)) : Math.ceil(scanW * 0.95);
            if (lineContinuity(dRow, scanW, scanH, 'y', ys, xL, xR, EDGE) < 0.3) yFit = null;
        }

        return { xFit: xFit, yFit: yFit };
    }

    function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

    /**
     * Detect the bingo grid in an RGBA buffer.
     * Returns { ok, cols, rows, x1, y1, x2, y2, confidence, via }.
     * Coordinates are normalized against (w, h).
     */
    function detect(rgba, w, h) {
        if (!rgba || !(w > 10) || !(h > 10)) {
            return { ok: false, cols: 5, rows: 5, x1: 0.03, y1: 0.03, x2: 0.97, y2: 0.97, confidence: 0, via: 'blank' };
        }
        var deltas = buildDeltas(rgba, w, h);
        var luma = lumaOf(rgba, w, h);

        var best = null;
        for (var t = 0; t < EDGE_TRIES.length; t++) {
            var res = attempt(deltas.dCol, deltas.dRow, luma, w, h, EDGE_TRIES[t]);
            if (res.xFit || res.yFit) { best = res; break; }
            if (!best) best = res;
        }
        var xFit = best.xFit, yFit = best.yFit;

        var aspect = h / w;
        var out = { via: 'lines', confidence: 0 };

        if (xFit) {
            out.cols = xFit.cells;
            out.x1 = clamp(xFit.start, 0.005, 0.4);
            out.x2 = clamp(xFit.end, 0.6, 0.995);
        } else {
            out.cols = yFit ? yFit.cells : 5;
            out.x1 = 0.03; out.x2 = 0.97;
        }

        if (yFit) {
            out.rows = yFit.cells;
            out.y1 = clamp(yFit.start, 0.005, 0.5);
            out.y2 = clamp(yFit.end, 0.5, 0.995);
        } else {
            out.rows = xFit ? xFit.cells : 5; // square-ish cells; assume 5 when this axis is invisible
            var margin = aspect > 1.08 ? 0.16 : 0.03;
            out.y1 = margin; out.y2 = 0.98;
        }

        // Square-cell prior for the axis we could not fit: bingo cells are squares,
        // so the unfitted span should at least cover the fitted span, centered.
        if (xFit && !yFit) {
            var spanPx = (xFit.end - xFit.start) * w;
            var half = (spanPx / h) / 2;
            var need = clamp(half * 2, 0.3, 0.96);
            out.y1 = clamp(0.5 - need / 2, 0.01, 0.5);
            out.y2 = clamp(out.y1 + need, 0.5, 0.99);
        } else if (!xFit && yFit) {
            var spanPy = (yFit.end - yFit.start) * h;
            var halfw = (spanPy / w) / 2;
            var needw = clamp(halfw * 2, 0.3, 0.96);
            out.x1 = clamp(0.5 - needw / 2, 0.01, 0.5);
            out.x2 = clamp(out.x1 + needw, 0.5, 0.99);
        }

        var fits = (xFit ? 1 : 0) + (yFit ? 1 : 0);
        // Both axes found = a real lock; one axis = usable but the caller should offer handles
        out.confidence = fits === 2 ? 0.85 : fits === 1 ? 0.45 : 0;
        out.cols = clamp(out.cols, 2, 10);
        out.rows = clamp(out.rows, 2, 10);
        // The JS fallback heuristics only ever produce sane grids of 5; keep any 2-cell fits out of bingo
        if (out.cols < MIN_CELLS && out.rows < MIN_CELLS) {
            out.ok = false;
            out.cols = 5; out.rows = 5;
            out.x1 = 0.03; out.x2 = 0.97; out.y1 = aspect > 1.08 ? 0.16 : 0.03; out.y2 = 0.98;
            out.via = 'fallback';
            return out;
        }
        out.ok = fits > 0;
        if (!out.ok) {
            out.via = 'fallback';
            out.x1 = 0.03; out.x2 = 0.97; out.y1 = aspect > 1.08 ? 0.16 : 0.03; out.y2 = 0.98;
            out.cols = 5; out.rows = 5;
        }
        return out;
    }

    root.GridDetect = { detect: detect, VERSION: VERSION };
})(typeof window !== 'undefined' ? window : globalThis);
