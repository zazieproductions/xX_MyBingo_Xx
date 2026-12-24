# Development Guide

How to work on **xX_EmoBingo_2007_Xx**. Architecture details live in
[ARCHITECTURE.md](ARCHITECTURE.md); security/privacy rules in [SECURITY.md](SECURITY.md).

---

## 1. Requirements

| Tool | Version | Needed for |
| --- | --- | --- |
| A modern browser | evergreen | running the app |
| Node.js | ≥ 18 (22 recommended) | running the test suite |
| Python 3 *or any static server* | — | serving locally |

**No build step, no bundler, no `npm install`.** The `package.json` exists only to provide
scripts and metadata — the dependency tree is empty on purpose.

One exception: if you use a **Tailwind class the app hasn't used before**, run `npm run css`
and commit `assets/tailwind.css`. `npm test` fails if you forget.

---

## 2. Getting started

```bash
git clone https://github.com/zazieproductions/xX_MyBingo_Xx.git
cd xX_MyBingo_Xx
npm test           # run the suite — should be green before you touch anything
npm run serve      # http://localhost:8080
```

The dev loop is: **edit → save → refresh the browser.** That's it.

> Prefer `npm run serve` over opening `index.html` via `file://`: the clipboard
> (Copy Image button) needs a secure context (`https://` or `localhost`).

---

## 3. Repository conventions

### Code

- **Vanilla JavaScript.** No framework, no modules at runtime — everything lives in the two
  inline scripts of `index.html` (plus `assets/myspace-plus.js`) as top-level functions.
- **Escape every interpolation.** Anything user- or data-derived that goes into an HTML
  string passes through `esc()`:
  ```js
  // ✅
  `<div class="im-bubble">${esc(message.text)}</div>`
  // ❌
  `<div class="im-bubble">${message.text}</div>`
  ```
- **Guard extension access.** The MSX layer may be absent:
  `window.MSX && window.MSX.someHook ? … : fallback`.
- **Persist defensively.** Wrap `localStorage` in `try/catch`, validate schemas on read,
  and **bump the key version** (`*.v1` → `*.v2`) when a stored shape changes incompatibly.
- **Keep it offline-safe.** No external `src`/`href`, no `fetch`/XHR, no CDNs, no telemetry.
  The test suite fails the build if any appear. Vendored copies belong in `assets/`.

### Style

- Palette comes from CSS custom properties in the inline `<style>` block:

  | Token | Hex | Vibe |
  | --- | --- | --- |
  | `--emo-pink` | `#ff0066` | primary / headers |
  | `--emo-lime` | `#39ff14` | success / online / wins |
  | `--emo-cyan` | `#00ffff` | info / canvas HUD |
  | `--emo-purple` | `#9d00ff` | accents |
  | `--myspace-blue` | `#003399` | classic chrome |
  | `--myspace-orange` | `#ff6600` | Tom-approved accents |

- Tailwind utility classes are fine for layout; component looks (`.myspace-btn`,
  `.im-window`, striped headers) live in the inline stylesheet.
- Fonts: `'Creepster'` (titles), `'Special Elite'` (typewriter), `'VT323'` (pixel/HUD),
  with Verdana/Tahoma system fallbacks.
- Copy voice: in-character 2007 internet — lowercase, chaotic, kind. The app is a parody
  that is nice to people. Chats are peak January 2008 emo: melodrama, bands, `xD`, `</3`. No
  slang or bands from later, no disclaimers.

### Content

- **Characters are fictional.** Real photos come from Wikimedia Commons under free
  licenses — if you add one, add its attribution row to
  [`assets/forum/CREDITS.md`](../assets/forum/CREDITS.md) in the same PR.
- Forum/bulletin seed content is deterministic: derive variation from `forumSeed(id)`
  rather than `Math.random()` so the world doesn't flicker between renders.

---

## 4. Common tasks

### Add a page / route

1. Write a `pageMyThing()` builder that returns `pageWrap('Title', bodyHtml)`.
2. Register it:
   - **Core page:** add a `kind === 'mything'` branch in `render()` (script #2).
   - **Extension page** (preferred for anything optional): add
     `pages.mything = pageMyThing;` inside `MSX.init()` in `assets/myspace-plus.js`.
3. Add a nav link: `<a href="#/mything">`. Hash routes need no server config.
4. Add a test assertion in `tests/` if the route should stay reachable.
5. Link it in the phone menu (`#m-menu` in `index.html`) and check it at 320px and 390px wide.

### Add a stamp / bingo feature

The engine is all in inline script #1 of `index.html`:

- New stamp shape → extend `setStampType()` button list + draw it in `drawEmoStamp()`.
- Win rules → `checkBingoWins()` (rows/columns/diagonals today).
- Anything that changes the saved board → update the `saveState()` schema **and**
  `restoreState()` validation together, then bump `v` if old saves would break.

### Add a forum thread / bulletin / friend

Seed data lives in script #2 (`FRIENDS`, `MAIL`, `BULLETINS`, `FORUM_*`, blog posts).
Follow the existing object shapes, give ids that don't collide, and keep dates in-period
(Jan 2008). Reaction variety comes from `forumSeed()`.

### Change layout skins

`SKINS` in `assets/myspace-plus.js` — `{ name, bg, head }` hex pairs. The picker and
persistence already handle new entries.

---

## 5. Testing

```bash
npm test                  # whole suite
node --test tests/static.test.mjs   # one file
```

The suite uses Node's built-in [`node:test`](https://nodejs.org/api/test.html) runner with
**zero dependencies**. Tests are static analysis — they read the source files and assert
invariants; no browser is launched.

| File | Guards |
| --- | --- |
| `tests/static.test.mjs` | Required files exist; **no external requests** in app code; every asset referenced by `index.html` / `fonts.css` exists on disk; the versioned `localStorage` keys and card database are declared; hash router + nav routes present; accessibility hooks (canvas label, live region) present |
| `tests/mobile.test.mjs` | Every desktop nav link is also on phones; phone styles never reach desktop; pinch zoom stays on; mobile files stay offline |
| `tests/docs.test.mjs` | README keeps its required sections **and the GitHub Pages link**; `LICENSE`/`CONTRIBUTING`/`SECURITY`/`CODE_OF_CONDUCT` present; issue forms + PR template present; CI & Pages workflows present and wired to `npm test` / artifact upload |
| `tests/grid-detect.test.mjs` | The CV detector against rasterized synthetic cards: white/faint/neon/pastel/text-heavy/ruled-only/landscape/4×4 layouts, the no-grid fallback, determinism |
| `tests/upload.test.mjs` | The upload paths: keyboard-operable dropzone, validate-before-decode, object-URL downscale on ingest, wall comment only on success, phone jump to the Stamp tab |

**Adding a test:** drop `tests/<name>.test.mjs`:

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('my new invariant', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /something that must stay true/);
});
```

Rules of thumb: assert **invariants, not line numbers**; a test that breaks on a
legitimate feature change should be updated in the same PR — a test that catches a real
regression (broken asset, leaked external URL, dropped docs section) should fail loudly.

CI ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml)) runs `npm test` on every
push to `main` and on every pull request.

---

## 6. Pull requests

1. Branch from `main` (`git checkout -b fix/short-description`).
2. Make the change; keep PRs focused.
3. `npm test` locally — CI runs the same command.
4. UI change? Attach a screenshot to the PR.
5. Open a PR with the template; fill in the checklist (offline-safe, escaped, docs updated).
6. A maintainer reviews; squash-merge is fine.

Bug reports and ideas go through the
[issue forms](https://github.com/zazieproductions/xX_MyBingo_Xx/issues/new/choose).
Security issues go through [SECURITY.md](../SECURITY.md) — **not** public issues.

---

## 7. Releasing / deploying

Pushing to `main` runs CI; if green, the Pages workflow
([`.github/workflows/pages.yml`](../.github/workflows/pages.yml)) deploys the repo root to
https://zazieproductions.github.io/xX_MyBingo_Xx/ automatically
(Pages source must be set to *GitHub Actions* — see the README's Deployment section).
There is nothing to build and nothing to version — the site **is** the branch.
