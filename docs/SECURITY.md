# Security & Privacy

How **xX_EmoBingo_2007_Xx** handles (and refuses to handle) your data.
Vulnerability reporting lives in the repository's [SECURITY.md](../SECURITY.md);
architecture details in [ARCHITECTURE.md](ARCHITECTURE.md).

**TL;DR:** there is no backend, no account, no cookie, no analytics, and — enforced by the
test suite — **zero network requests at runtime**. Everything you do stays in your browser's
`localStorage` and IndexedDB on your device.

---

## 1. Security posture

| Property | Status |
| --- | --- |
| Backend / API server | ❌ none — static files only |
| Accounts / passwords / tokens | ❌ none |
| Cookies | ❌ none |
| Analytics, trackers, ads, beacons | ❌ none |
| Runtime third-party requests (CDN, fonts, scripts) | ❌ none — Tailwind, fonts and images are all same-origin; `tests/static.test.mjs` **fails the build** if an external `src`/`href`, `fetch`, `XMLHttpRequest`, `WebSocket`, or `sendBeacon` ever appears in app code |
| Transport | Served over HTTPS by GitHub Pages; no secrets are transmitted either way |
| Supply chain at runtime | Empty — no `npm install` runs for the site itself |
| Server-side attack surface | Zero — there is nothing to attack server-side |

Because the app makes no requests, most classic web threats (session hijacking, CSRF,
SSRF, API abuse, third-party script injection) are structurally out of scope: there is no
session, no state-changing endpoint, and no remote script origin.

---

## 2. Data inventory — what is stored, and where

All persistence is browser `localStorage` and one IndexedDB database, scoped to the site's origin. Nothing else
(cookies, cache API, server) is used for app state.

| Key | Written by | Contents | How to clear |
| --- | --- | --- | --- |
| `mybingo.savedBoard.v1` | Bingo engine | Card image (data URL), normalized grid box, marks, stamp settings | Delete the card in **My Cards**, or site-data clear |
| `mybingo.cards.v1` (IndexedDB) | `assets/card-history.js` | Every uploaded or stamped card: image, preview, grid, marks, stamp settings, timestamps | **Delete** in **My Cards**, or site-data clear |
| `mybingo.world.v1` | App shell | Profile headline/about/mood, layout, Top 8, bulletins, wall comments, friend requests, mail read-state | Re-edit to defaults, or site-data clear |
| `mybingo.rippyChat.v1` | IM | Last 100 messages + display name + topic | **Clear chat** button in the IM window |
| `myspace.world.v1` | MSX extension | Full profile, wall/photo/blog comments, AIM chats, forum posts and votes, sent mail, blogs, skins, groups, away message, favorites, blocks | Site-data clear |

**Guarantees:**

- Data never leaves the device — no sync, no upload, no "anonymous usage" pipeline.
- Every read/write is wrapped in `try/catch`: storage disabled, quota exceeded, or
  corrupted JSON all degrade to a fresh state instead of crashing or leaking internals.
- Reads are schema-validated (`v === 1` + type checks on the board snapshot; role/type
  filtering and a 100-message cap on chat history), so tampered or ancient blobs can't
  inject unexpected structures into rendering.
- Clearing site data for this origin (browser settings → *Clear site data*) removes
  everything, instantly and completely.

**Limits (be realistic):** browser storage is plain text, unencrypted, and readable by any
script running on the same origin (i.e., this app, and any extension you've granted broad
access). Don't store secrets here — the app doesn't ask for any. On a shared computer,
use the clear buttons or your browser's per-site data deletion.

---

## 3. Injection & rendering (XSS)

- **Single escape funnel:** `esc()` escapes `& < > " '` for every value interpolated into
  an HTML string. This covers IM messages, profile edits, forum titles/bodies, mail,
  file names, query params, and search terms.
- **No `eval`, no `innerHTML` of raw user HTML by design:** user content is inserted as
  escaped text inside template literals, never as trusted markup.
- **Stored JSON is untrusted input:** everything from `localStorage` is parsed inside
  `try/catch` and validated field-by-field before use (see §2).
- **Inline handlers are static:** `onclick="fn(this)"` attributes reference fixed global
  functions — user data is passed as arguments, never concatenated into the handler string.
- **URL routing:** hash routes are matched against known keys/ids before use; unknown
  routes render the friendly `pageSoon()` page with the label HTML-escaped.

---

## 4. Canvas & image handling

- Uploaded card images are read with `FileReader` into data URLs and drawn locally —
  **never uploaded**.
- Only same-origin images are drawn to the canvas, so it is never "tainted"; PNG export
  (`toDataURL` / `toBlob`) cannot silently fail for security reasons and any failure is
  caught with a user-facing message.
- Clipboard image copy uses `navigator.clipboard.write` with a `ClipboardItem`, requires a
  secure context, and degrades gracefully to the download path.
- The file input accepts `image/*` only; drag-and-drop and paste handlers check
  `file.type.startsWith('image/')` before reading.

---

## 5. Content safety

- **Rippy is local code.** The IM explicitly states in-UI that Rippy is a *fictional BFF
  with locally scripted replies — not a live person or AI* — and that chat stays in this
  browser. There is no model call, no message leaves the device.
- **Crisis-message handling:** the reply chain checks crisis patterns **first**
  (self-harm/suicide phrasing) and responds with a serious, supportive message pointing to
  real help (988 in the US/Canada, local crisis lines elsewhere, emergency services if in
  immediate danger) instead of the joke table. If you extend `imReply()`, keep this branch
  first and keep it sincere.
- **Fictional characters, real photos:** profile photos are real people's Wikimedia
  Commons images used under licenses that permit reuse — each with author + license
  attribution in [`assets/forum/CREDITS.md`](../assets/forum/CREDITS.md). Characters and
  written content are fictional; nothing posted in the forum/threads pretends to be a real
  person's actual life.
- **Block/report affordances** exist in-period (`Block User` on profiles) — they work
  locally against the seeded world.

---

## 6. Privacy (GDPR-style summary, honestly)

- **No personal data is collected.** There is no controller on the other end — the
  operator of the website receives nothing about you beyond what any static host sees in
  standard web-server logs (GitHub Pages: IP, user agent, requested URL — governed by
  GitHub's own policies).
- **No cross-site tracking,** no cookies, no fingerprinting, no embedded third-party
  widgets (no YouTube embeds, no share buttons, no comment widgets).
- **Your content** (profile edits, marks, chat) exists only in your browser storage and
  is deleted when you clear site data.
- **Lawful basis n/a** — since no data is processed off-device, there is nothing to
  access, rectify, or port; the export paths that do exist (PNG download, clipboard copy)
  are user-initiated and local.

---

## 7. Third-party components (runtime)

| Component | Origin | License | Network at runtime |
| --- | --- | --- | --- |
| Tailwind browser build (`assets/tailwind.js`) | vendored in repo | MIT | none |
| Fonts: Creepster, VT323 / Special Elite | vendored woff2 in `assets/fonts/` | SIL OFL 1.1 / Apache-2.0 | none |
| Avatars & sample card | vendored in `assets/forum/` | see `CREDITS.md` (PD / CC BY / CC BY-SA) | none |
| Glitter GIF/PNG | vendored in `assets/` | bundled with project | none |

Nothing is fetched from a CDN, font host, or API. Offline after first load: the whole
app works with the network unplugged.

---

## 8. Reporting a vulnerability

See [SECURITY.md](../SECURITY.md). Short version: report privately via
**GitHub → Security tab → Report a vulnerability** (private advisory) — never a public
issue. We aim to acknowledge reports within a few days.

**In scope:** anything in this repository — XSS, unsafe handling of `localStorage` data,
leaked external requests, supply-chain changes to vendored files, unsafe defaults.
**Out of scope:** the security of GitHub Pages itself, browser extensions with host
permissions, and social-engineering of the fictional characters (they are very gullible,
but they don't exist).
