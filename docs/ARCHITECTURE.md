# Architecture

Technical reference for how **xX_EmoBingo_2007_Xx** is put together.
For local setup and coding conventions see [DEVELOPMENT.md](DEVELOPMENT.md);
for the security/privacy model see [SECURITY.md](SECURITY.md).

---

## 1. Big picture

The app is a **zero-build static single-page application**: one HTML document, two inline
scripts, one extension file, and a folder of same-origin assets. There is no bundler, no
framework, no package installed at runtime.

```
Browser
│
├── index.html ──────────────────────────────────────────────── single document
│   ├── <head>
│   │     ├── assets/fonts.css          self-hosted @font-face declarations
│   │     ├── inline <style>            palette vars, custom components, scrollbars, a11y
│   │     └── assets/tailwind.css       generated utility classes (npm run css)
│   │
│   ├── static markup                   3-column MySpace layout, bingo stage + toolboxes,
│   │                                   modals, lightbox, AIM dock, footer legal pages
│   │
│   ├── inline script #1  (~L1275–2993) BINGO ENGINE
│   │                                   canvas, grid detection, stamps, win checking,
│   │                                   export, Web Audio, save/restore
│   │
│   ├── assets/chat-lines.js            Everything the buddies can say
│   ├── assets/chat-engine.js           How they decide what to say
│   ├── assets/grid-detect.js           Grid detector, pure & Node-testable (loaded by script #1)
│   ├── assets/myspace-plus.js          MSX WORLD EXTENSION (loads between the scripts)
│   │                                   skins, groups, dash/events/classifieds pages,
│   │                                   world persistence, monkey-patches
│   │
│   └── inline script #2  (~L2996–5946) APP SHELL
│                                       seed data, esc(), page builders, forum, mail, IM,
│                                       hash router, MSX.init(), first render()
│
└── assets/                             images, glitter, forum avatars, woff2 fonts
                                        — every reference is same-origin (enforced by tests)
```

---

## 2. File map

| File | Role |
| --- | --- |
| `index.html` | The entire application: markup, design system, bingo engine, router, page templates, forum/mail/IM logic (~5.8k lines) |
| `assets/myspace-plus.js` | `window.MSX` extension: layout skins, world state (`myspace.world.v1`), extra pages (dash, events, classifieds, videos, schools, FAQ/terms/privacy/safety), comment moderation hooks |
| `assets/mobile.js`, `assets/mobile.css` | Phone and touch layout: bottom tabs, menu sheet, tool tabs, back button, keyboard tracking (§13) |
| `assets/card-history.js` | Every card played in this browser (IndexedDB), behind `#/cards` |
| `assets/grid-detect.js` | `window.GridDetect` — the bingo-grid CV: channel-delta edge projection, adaptive peak fitting (3–9 cells), per-line continuity gate. Pure, no DOM; exercised by `tests/grid-detect.test.mjs` |
| `assets/tailwind.css` | Generated utility classes, committed. Regenerate with `npm run css`; the tests fail if it is stale |
| `assets/tailwind.js` | Vendored Tailwind build, used only by `scripts/build-css.mjs`. Never loaded by the page |
| `scripts/build-css.mjs` | Scans `index.html` and `myspace-plus.js` for class names and writes `tailwind.css` |
| `assets/fonts.css` + `assets/fonts/*.woff2` | Creepster, Special Elite, VT323 — bundled subsets, `font-display: swap` |
| `assets/glitter-bg.gif`, `glitter-still.png` | Original glitter assets |
| `assets/forum/*` | Forum/character avatars, sample bingo card, `CREDITS.md` (photo licenses) |
| `docs/*` | This documentation set |
| `tests/*` | Zero-dependency `node:test` suite (static analysis of the app) |
| `.github/*` | CI, Pages deployment, issue forms, PR template |

---

## 3. Boot sequence

Scripts execute strictly in this order (`assets/mobile.js` runs before all of them, to put
`phone` / `touch` on `<html>` before the first paint; see §13):

1. **`assets/fonts.css`** — registers the three self-hosted woff2 families.
2. **Inline `<style>`** — the design system: palette custom properties
   (`--emo-pink: #ff0066`, `--emo-lime: #39ff14`, `--emo-cyan: #00ffff`,
   `--emo-purple: #9d00ff`, `--myspace-blue`, `--myspace-orange`), component classes
   (`.im-window`, `.bg-emo-stripes`, `.myspace-btn`…), striped scrollbars, and
   `prefers-reduced-motion` guards.
3. **`assets/tailwind.css`** — static utility classes. Must stay after the inline `<style>`,
   because utilities are expected to override component classes.
4. **`assets/card-history.js`**, then **`assets/grid-detect.js`** — the IndexedDB card store and
   the pure grid detector. `grid-detect.js` loads immediately before the engine because
   `autoDetectGrid()` calls `GridDetect.detect()`.
5. **Inline script #1 — bingo engine.** Grabs `#bingo-canvas` (700×820) and defines
   `gridConfig` (normalized bbox, default 5×5), stamp rendering, `autoDetectGrid()`,
   `renderCanvas()`, `checkBingoWins()`, undo/clear, PNG export, Web Audio SFX, and
   `saveState()`/`restoreState()`. It ends with:
   `restoreState() || loadPreset('emo')` — the page always opens on the procedurally
   drawn **2007 Emo** template card. `restoreState()` only resurrects a saved board
   when it is itself the emo template (`emo_bingo_2007.png`); a saved Net Addict,
   Scene Kid, or uploaded card falls through to `loadPreset('emo')`.
6. **`assets/myspace-plus.js`** — IIFE that defines `window.MSX` (page registry + `init`)
   *before* the app shell boots, so the shell can call into it. Persists its own world blob
   under `myspace.world.v1`.
7. **Inline script #2 — app shell.** Defines `esc()`, the seed data (`ME`, `FRIENDS`,
   `MAIL`, `BULLETINS`, `FORUM_*`, blog…), all `pageX()` builders, the forum, the IM, then:
   - builds `window.MSAPI` (the API surface handed to the extension),
   - calls `window.MSX.init(window.MSAPI)`,
   - binds `hashchange → render()`,
   - runs the initial `render()`.

---

## 4. Routing

Routing is hash-based (`#/…`) — no History API, so it works on every static host and even
`file://`.

```js
function parseHash() {
  // '#/forum/t/42?page=2'  →  { path: ['forum','t','42'], params: URLSearchParams(page=2) }
}
```

`render(opts)` is the **single dispatcher**. It:

1. parses the hash and reads `kind = path[0] || 'home'`;
2. hides all three views (`#own-view`, `#friend-view`, `#page-view`) and clears the sidebars;
3. dispatches:

| `kind` | Result |
| --- | --- |
| `home` / `profile` | Own profile — bingo stage, left/right MySpace columns, music slot |
| `friend/:id` | A friend's profile (validated against `BY_ID`) |
| `dash`, `edit`, `forum`, `im`, `mail`, `friends`, `photos`, `music`, `blog`, `bulletins`, `groups` | Built page via `pageWrap(title, body)` injected into `#page-view` |
| anything registered by the extension | `window.MSX.pages[kind](route)` (dash, events, classifieds, videos, requests, favorites, schools, faq, terms, privacy, safety) |
| `forum/b/:board`, `forum/t/:thread`, `forum/new/:board` | Forum sub-routes with pagination via `?page=` |
| `search`, `soon/:name` | Search results / the "under construction" page |
| anything else | `pageSoon()` — no route ever 404s |

`window.addEventListener('hashchange', …)` re-renders (and closes an open mail item).
Navigation itself is plain `<a href="#/…">` anchors collected from the markup.

---

## 5. Rendering & templating

- Pages are **HTML template literals** injected with `innerHTML`. No virtual DOM;
  each navigation is a full re-render of the target view. The canvas redraws separately
  via `renderCanvas()` so grid interaction never re-renders the DOM.
- **The escaping rule:** any value interpolated into markup must pass through
  `esc()` (script #2, ~L3005), which escapes `& < > " '`. User-controlled strings
  (IM text, profile edits, forum input, file names) all flow through it.
- Event wiring is a mix of inline `onclick="…"` handlers (calling globals) and delegated
  listeners. Top-level `function` declarations in the inline scripts are the global API.
- Dynamic chrome (mail badge, bingo counter, friend count) is updated in place by
  `updateScoreUI()` / `syncChrome()` rather than by re-render.

---

## 6. Bingo engine (inline script #1)

**Input paths — getting a card onto the canvas:**

| Path | Function |
| --- | --- |
| File picker / drag-and-drop anywhere | `handleFileUpload` → `readImageFile` — validates type and size, decodes an object URL (FileReader fallback), downscales anything over 2048 px on the way in |
| Ctrl+V paste | global `paste` listener → same reader path |
| Built-in templates | `loadPreset('emo' \| 'internet' \| 'y2k')` → `generatePresetBingoImage()` draws the card procedurally on a 750×880 offscreen canvas and sets an **exact** known grid box (no detection needed) |
| Saved visit | `restoreState()` at boot (validated: `snap.v === 1`, image is a non-empty string, and the saved card is the emo template — anything else defaults to `loadPreset('emo')`) |

**Grid detection — "Contrast Projection + Line Finder v3.00"** (`assets/grid-detect.js`,
a pure DOM-free script also exercised by the test suite):
`autoDetectGrid()` draws the image into an offscreen scan canvas (up to 900 px wide) and
hands the raw RGBA buffer to `GridDetect.detect()`. The detector computes per-row/per-column
**edge energy** from adjacent-pixel **channel deltas** (max of |ΔR|, |ΔG|, |ΔB| — faint
colored lines luma misses still register), masks out long flat title banners, finds peaks
adaptively (edge sensitivity steps 12 → 9 → 6 for gray-on-white cards), and fits the best set
of N+1 evenly spaced lines (3–9 cells per axis). Any surviving candidate must then pass a
**continuity gate**: every fitted line is sampled along the other axis and must be present in
at least ~30% of scanlines — this rejects fits latched onto text columns, which the older
v2 detector believed. One axis found = usable fit with a synthesized square-cell axis and a
weaker confidence (phone surfaces the corner handles automatically); zero axes = the 5×5
full-picture fallback. The result lands in `gridConfig` as normalized coordinates (`0.0–1.0`)
so it survives window resizes.

**Calibration:** `toggleCalibrationHandles()` shows draggable corner handles
(📐 Adjust Grid Corners). Dragging writes back the same normalized bbox — the engine never
stores pixels, only ratios.

**Marking:**
- `marks: Set<"c,r">` + `markHistory: []` (undo pops until it removes something).
- `currentStamp = { type, color, opacity, symmetric }` — types: circle, highlight, x,
  heart, star, skull, scribble; `drawEmoStamp()` renders each with optional perfect
  symmetry. Every stamp is **clipped to its own square** (1 px inset), so nothing bleeds
  onto a neighbouring word — even on a slightly off grid. The highlighter streaks the
  whole square at a readable alpha (never a blackout).
- Click/tap toggles a cell; keyboard mode uses arrows + Enter/Space (see §9).
- `checkBingoWins(silent)` scans rows, columns, and — when `cols === rows` — both
  diagonals. A *new* win triggers `playBingoWinFanfare()`, a lime badge, an aria-live
  announcement, and a scripted comment on your own wall. `silent` mode is used on restore
  so reloading never replays the fanfare.

**Export:**
- `downloadBingo()` → clean render (`isExporting` strips calibration overlays) →
  `canvas.toDataURL('image/png')` → temporary `<a download>`.
- `copyBingoToClipboard()` → `toBlob` → `ClipboardItem` (requires a secure context:
  `https://` or `localhost`; falls back to an alert pointing at Download).
- The canvas only ever draws same-origin images, so it is never tainted and export
  can't throw a security error.

**Persistence:** `saveState()` runs after every meaningful change and writes
`mybingo.savedBoard.v1`:

```jsonc
{
  "v": 1,
  "cardId": "card-…",                   // this card's entry in mybingo.cards.v1
  "source": "upload",                   // or "template"
  "updatedAt": 1200000000000,           // last real change, not last write
  "fileName": "my_card_FINAL_v2.jpg",
  "image": "data:image/png;base64,…",   // the full card, data URL
  "grid": { "x1": 0.04, "y1": 0.18, "x2": 0.96, "y2": 0.96, "cols": 5, "rows": 5 },
  "marks": ["0,0", "1,1", …],
  "stamp": { "type": "circle", "color": "#ff0066", "opacity": 0.8 },
  "symmetric": false
}
```

---

## 7. Persistence

Four versioned `localStorage` keys and one IndexedDB database, all written and read with `try/catch` (storage disabled, quota full,
or corrupted JSON ⇒ fall back to a safe fresh state):

| Key | Owner | Contents | Reset |
| --- | --- | --- | --- |
| `mybingo.savedBoard.v1` | script #1 | Saved card image, grid box, marks, stamp (schema above) | Deleting that card in My Cards |
| `mybingo.cards.v1` (IndexedDB) | `assets/card-history.js` | `cards` store (marks, grid, stamp, 320px preview, timestamps) and `images` store (`id → data URL`) | **Delete** on `#/cards` |
| `mybingo.world.v1` | script #2 (`saveWorld`) | Headline, about-me, mood, layout skin, Top 8, bulletins, extra wall comments, friend requests, sent/accepted, mail read/unread/deleted state | Re-save with defaults; browser site-data clear |
| `mybingo.rippyChat.v1` | IM | `{ messages: [...≤100], name, topic }` | **Clear chat** button (`clearIM()`) |
| `myspace.world.v1` | `myspace-plus.js` | Full profile, wall/photo/blog comments, AIM chats, forum posts and votes, sent mail, blogs, skins, groups, away text, favorites, blocked ids. Writes are debounced 180 ms and flushed on `pagehide` / tab hide | Extension-level defaults on parse failure |

`writeState()` writes both the single `savedBoard` slot (synchronous, so it survives `pagehide`) and
the card's history entry. On the next boot the slot is written back to history
(`archiveSnapshot()` for cards other than the emo template, which are not reopened), which repairs an
IndexedDB write cut off by closing the tab and imports boards saved before My Cards existed.
Templates are only added to history once a square is stamped; uploads are added immediately.

Validation on load is explicit (e.g. `restoreState()` checks `v === 1` and types;
IM messages are filtered to `role ∈ {user, bff}` and capped at the last 100).

---

## 8. The MSX extension API

`assets/myspace-plus.js` is the extension layer. It cannot rely on load order beyond the
guarantee that it executes **before script #2 finishes**, so the shell guards every access
with `window.MSX && window.MSX.x`.

**Registration** (inside `MSX.init(api)`):

```js
pages.dash = pageDash;   pages.events = pageEvents;   pages.classifieds = …;
pages.videos = …;        pages.edit = pageEdit;       pages.requests = …;
pages.favorites = …;     pages.schools = …;           pages.faq / terms / privacy / safety = …;
```

**Hooks the shell calls into:** `onVisit`, `syncChrome`, `hideComment`, `commentActions`,
`contactAddButton`, `friendBanner`, `searchExtra`, `groupPage`, `blogComposer`,
`extraBlogPosts`, `bulletinComposer`, `mailUnread` / `markMailRead`, `isFave`, `isBlocked`,
`viewCount`, `friendDelta`, `photoThread`, `photoRatingText`, `awayText`, `soon` …

**What it receives** — `window.MSAPI` is built at the end of script #2:

```js
window.MSAPI = {
  $, esc, mod, emoAvatar, emoPhoto, pageWrap,
  ME, FRIENDS, BY_ID, BANDS, BLOG, MAIL, BULLETINS, GROUPS,
  state, render,
  commentRow, wallComments, friendTile, attachProfilePhoto,
  FORUM_BOARDS, FORUM_POST_COUNTS,
  board  // () => ({ bingos, marks })
};
```

That is the whole contract: **shell → extension** through `MSAPI`, **extension → shell**
through registered pages/hooks. The extension also monkey-patches a few globals
(`wrapGlobals()`) to replay its own forum posts and extras on top of the seed data.

---

## 9. Instant messenger

Rippy (`#/im`, in `index.html`) and the buddy-list chats (`myspace-plus.js`) share one local
engine. There is no model and no network: it is regexes, word lists and a small memory.

- `assets/chat-lines.js` (`window.MSChatLines`): the shared lines, each buddy's habits
  (`PERSONA`), what everyone says about everyone (`ABOUT`), opinions on things (`THINGS`), and
  the full-sentence versions for Tom and Marcus (`PLAIN`). **New lines go here.**
- `assets/chat-engine.js` (`window.MSChat`): `reply(o)` returns one line and updates `o.mem`;
  `followUp(o)` picks the last subject back up. In order it tries: serious stuff → greetings →
  short answers to whatever they just asked → questions → your page (Top 8, bingos, song) →
  statements ("i failed math") → topics → a word you used.
- `mem` per buddy: name, band, song, crush, pet, the current subject, what they last asked, and
  the lines already used. Serious news makes them drop the jokes for a few messages.
- `gossip` is shared: tell one buddy something and up to two others may bring it up.
- `BRAIN` (per buddy) and `GENERIC` (everyone) in `myspace-plus.js`, and `RIPPY_BANK` in
  `index.html`, hold topic lines keyed by the names in `TOPICS`. `AWAY` holds auto-replies and
  `CHAT_LOGS` last night's conversation.
- Persistence: `chats`, `chatMem` and `gossip` in the world save; Rippy's last 100 messages and
  memory in `mybingo.rippyChat.v1`. **Clear chat** wipes Rippy's. All text is escaped on render.

---

## 10. Audio

All sound is synthesized with the **Web Audio API** — zero audio files:

- `ensureAudioCtx()` creates/resumes the `AudioContext` on first user gesture (autoplay policy).
- `playRetroBeep(freq, duration, type)` — stamp clicks, undo, UI blips.
- `playBingoWinFanfare()` — the win arpeggio.
- The extension's `MELODIES`/`SONGBOOK` render the profile music player as oscillator
  sequences (8-bit covers, obviously).

---

## 11. Accessibility

- The bingo canvas is `role="application"` with a descriptive `aria-label` and
  `aria-describedby`, plus a hidden keyboard-help paragraph.
- **Keyboard grid:** arrows move the focused cell, Enter/Space toggles the stamp; every
  change is announced through `#bingo-live` (`role="status" aria-live="polite"`) via
  `announce()` — including marked count and bingo totals.
- IM log and typing indicator are polite live regions; the mail badge updates in place.
- `@media (prefers-reduced-motion: reduce)` disables blinking/animated decorations.
- Status is never color-only: the bingo badge changes color *and* text ("0 BINGOS" →
  "3 BINGOS"), and announcements are textual.

---

## 12. Resilience

| Failure | Behavior |
| --- | --- |
| `localStorage` unavailable/full | Every read/write wrapped in `try/catch`; app runs session-only, toast explains |
| Corrupted saved JSON | Schema-checked; invalid data discarded, defaults applied |
| Clipboard API blocked (insecure context) | `copyBingoToClipboard` catches and points at Download |
| Canvas export failure | Caught, toast suggests the file-picker path |
| Missing extension | Shell guards all `window.MSX` access; app runs with core pages only |
| Unknown route | `pageSoon()` — always a graceful page, never a blank screen |

---

## 13. Phone layout

There is one page and one set of data. Phones get a different arrangement of the same
markup, not a second site, so a new page or feature shows up on both.

**Two classes on `<html>`**, kept current by `assets/mobile.js` (also on rotation):

| Class | When | Effect |
| --- | --- | --- |
| `phone` | up to 767px wide, or a touch screen up to 500px tall and 1023px wide (a phone held sideways) | bottom tabs, menu, one bingo tool at a time, full-screen chat |
| `touch` | `(pointer: coarse)`, so tablets too | bigger targets; 16px inputs, which stops iOS zooming in on focus |

`assets/mobile.css` is linked last and scopes its rules to those classes, so desktop is
untouched. Helper classes: `.m-only`, `.d-only`, and `.share-only` (the browser can share files).
Script #1 asks `isPhoneLayout()` / `isTouchScreen()`, and a `mobile:layout` event fires on change.

- **Navigation:** the header links are hidden; `#m-tabbar` and `#m-menu` replace them. **A new
  page needs a link in `#m-menu` too.** `MSX.syncChrome()` calls `Mobile.sync()`, which copies the
  badges (`data-badge="<source id>"`) and marks the current tab.
- **Back button:** while a chat, pop-up, photo, or the menu is open there is one extra history
  entry. Going back closes the top one. Add new overlays to `OVERLAYS` in `mobile.js`.
- **Canvas:** `touch-action: manipulation` leaves scrolling and pinching to the browser.
  Corner handles start off on phones and are finger-sized. When the scanner is only
  partially confident (one axis fitted, one synthesized), the handles switch themselves
  on automatically so the user can nudge the missed axis into place.
- **Templates:** `PRESET_LAYOUTS` has a phone version with less margin and larger text.
- **Adding a card:** the **Picture** tab is the dropzone plus a 📷 camera trigger
  (`capture="environment"`) and 📋 paste. Picks are validated (MIME type or image extension,
  40 MB cap), decoded from an **object URL** rather than base64, and downscaled to 2048 px on
  the way in — a 12 MP camera photo never sits in memory at full size. The dropzone shows a
  "Scanning ur picture…" busy state while the decode runs, and once the scanner finishes,
  phones get a toast saying what it found and jump straight to the **Stamp** tab. The picker
  "Picture" button is `role="button"` with Enter/Space support, so it is keyboard-operable too.
- **Keyboard:** `--view-h` / `--view-top` follow `visualViewport`, so chats and pop-ups stay
  above the on-screen keyboard.
