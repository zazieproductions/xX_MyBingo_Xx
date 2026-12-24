<div align="center">

# xX_EmoBingo_2007_Xx

### *// A Place For Boards*

**A fully local, 2007-era MySpace-flavored bingo experience —**
**complete with the forum, the Top 8 drama, an AIM window, and your best friend Rippy.**

![MIT License](https://img.shields.io/badge/license-MIT-ff0066?style=flat-square&labelColor=000000)
![Live on GitHub Pages](https://img.shields.io/badge/live-GitHub_Pages-39ff14?style=flat-square&labelColor=000000)
![Tests](https://img.shields.io/badge/tests-node--test-00ffff?style=flat-square&labelColor=000000)
![CI](https://img.shields.io/github/actions/workflow/status/zazieproductions/xX_MyBingo_Xx/ci.yml?branch=main&label=CI&style=flat-square&color=9d00ff)
![Build step](https://img.shields.io/badge/build-none-ff6600?style=flat-square&labelColor=000000)
![Storage](https://img.shields.io/badge/data-this_browser_only-003399?style=flat-square&labelColor=000000)

<br/>

[![▶️ VIEW THE PROJECT ON GITHUB PAGES — PLAY NOW](https://img.shields.io/badge/VIEW_THE_PROJECT_ON_GITHUB_PAGES-PLAY_NOW-ff0066?style=for-the-badge)](https://zazieproductions.github.io/xX_MyBingo_Xx/)

**→ https://zazieproductions.github.io/xX_MyBingo_Xx/ ←** *(click to open the live site)*

</div>

---

## 📌 Contents

- [💗 About](#-about)
- [💚 Play & Instructions](#-play--instructions)
- [💙 Features](#-features)
- [📁 Project Structure](#-project-structure)
- [💜 Development](#-development)
- [🧡 Deployment](#-deployment)
- [🔒 Security & Privacy](#-security--privacy)
- [🧪 Testing](#-testing)
- [📜 Licensing](#-licensing)
- [🤝 Contributing](#-contributing)

> **Section colors** match the app palette:
> `#ff0066` 💗 · `#39ff14` 💚 · `#00ffff` 💙 · `#9d00ff` 💜 · `#ff6600` 🧡

---

## 💗 About

**xX_EmoBingo_2007_Xx** is a static, single-page web app that turns a 2007 MySpace profile
into a working bingo card. Upload any bingo card image (or load a built-in template), let the
grid auto-detect engine find the squares, stamp them with hearts, X's and glitter — then
explore an entire frozen-in-amber social network around it: a full forum, bulletins, an AIM-style
instant messenger, mail, Top 8 management, and a comment wall full of people who are absolutely
having a MySpace-era meltdown.

Everything runs **entirely in your browser**. There is no server, no account, no build step,
and not a single network request at runtime — it just works, offline, forever.

- **Live site:** [zazieproductions.github.io/xX_MyBingo_Xx](https://zazieproductions.github.io/xX_MyBingo_Xx/)
- **Stack:** vanilla HTML + CSS + JavaScript, Tailwind (vendored), `<canvas>`, Web Audio, `localStorage`, IndexedDB
- **License:** [MIT](LICENSE) · photo credits in [`assets/forum/CREDITS.md`](assets/forum/CREDITS.md)

---

## 💚 Play & Instructions

### ▶️ Option 1 — Play online (recommended)

**[Open the project on GitHub Pages →](https://zazieproductions.github.io/xX_MyBingo_Xx/)**

### 💻 Option 2 — Run locally

Requires only Python 3 (or any static file server). No `npm install`, no build.

```bash
git clone https://github.com/zazieproductions/xX_MyBingo_Xx.git
cd xX_MyBingo_Xx
npm run serve          # → http://localhost:8080
```

<details>
<summary>Other ways to serve the folder (any of these work)</summary>

```bash
python3 -m http.server 8080        # Python 3
npx serve .                        # Node (no install needed)
php -S localhost:8080              # PHP
```

> Opening `index.html` directly via `file://` mostly works, but clipboard access
> (Copy Image) requires `https://` or `localhost`, so a local server is recommended.

</details>

### 🕹️ How to play

1. **Load a bingo picture** — click the dropzone, drag an image in, or press **Ctrl+V** to paste
   one from the clipboard. Or skip it: load a built-in template (**🖤 2007 Emo**, **💻 Net Addict**,
   **🦖 Scene Kid**).
2. **Choose your stamp** — circle, highlighter, scene X, bleeding heart, or nautical star,
   with color, opacity, and optional perfect symmetry.
3. **Let the grid find itself** — the *Contrast Projection + Line Finder* (v3) auto-detects the rows
   and columns. If it slips, hit **📐 Adjust Grid Corners** and drag the handles.
4. **Stamp squares** — click or tap any square to mark it. Keyboard works too: **arrow keys**
   move, **Enter/Space** toggles (screen-reader live announcements included).
5. **Win** — fill a row, column, or (on square grids) a diagonal. The badge goes lime, the fanfare
   plays, and your wall gets a comment. **↩️ Undo** and **🗑️ Clear Marks** are always there.
6. **Share it** — **📋 Copy Image** puts the finished card on your clipboard, **💾 Download
   Completed Bingo** saves a PNG. Every card auto-saves to this browser.
7. **Come back later** — **🗂️ My Cards** keeps every card you uploaded or stamped in this browser.
   Download any of them with its marks, keep playing, or delete it.

### 📱 On a phone

Open the same link. Everything on the desktop site works on a phone:

- **Tabs at the bottom** — Bingo, My Cards, Chat, Mail, and a **Menu** with every other page.
- **Tap a square to stamp it.** Swiping scrolls and pinching zooms; neither one stamps.
- **Stamp / Picture / Grid** tabs sit under the card. **Picture** opens your photos or your camera.
  Big camera photos are shrunk to size on the way in, the dropzone admits when it's still scanning,
  and once the scanner finishes u get a toast saying what it found — and it scrolls u back up to the
  card, right on **Stamp**.
- **📐 Corners** turns on big drag handles for when the scanner misses.
- **📤 Share** sends the finished card to your other apps (on browsers that can share pictures).
- **Turn the phone sideways** and the card sits next to the tools.
- **The back button** closes whatever is open: a chat, a photo, or the menu.

### 🧭 Find your way around

The whole site is hash-routed — everything is one click from the home page:

| Where | What |
| --- | --- |
| `#/dash` | My Home — profile dashboard |
| `#/cards` | My Cards — every saved card, ready to download or keep playing |
| `#/edit` | Edit Profile, Top 8, mood, layout skins |
| `#/forum` | The full forum: boards, threads, polls, replies |
| `#/im` | Instant messenger with Rippy (100% scripted, 100% local) |
| `#/mail` | Inbox, sent, read/unread state |
| `#/friends`, `#/photos`, `#/blog`, `#/bulletins` | The 2007 social extras |
| `#/faq`, `#/terms`, `#/privacy`, `#/safety` | The fine print, written in-period |

---

## 💙 Features

- **Real bingo mechanics** — auto grid detection from any card image, calibration handles,
  undo/clear history, row/column/diagonal win detection, PNG export and clipboard copy.
- **A full retro social network** — forum with boards, threads, quotes, polls, pagination and
  ratings; bulletins; mail; friend requests; favorites; groups; events; classifieds; search.
- **Top 8 editor** — re-rank your Top 8, watch the drama unfold in the comment wall.
- **AIM-style instant messenger** — Rippy and the whole buddy list answer what you say, remember it,
  and gossip about it. 100% local, typing indicators and away status.
- **Six layout skins** — Emo, Scene Lime, Mall Cyan, Glitter Purple, Tom's Night Shift, Hot Topic.
- **8-bit soundtrack** — Web Audio synth melodies and stamp sound effects. Zero audio files.
- **🩸 Carving cursor** *(parody)* — an opt-in popup asks *"Would you like to enable carving cursor? 💔🥀"*;
  say yes and your mouse becomes a razor blade that gets a little bloody on click.
  remembered in `localStorage` only, off with one click.
- **Works on phones** — same page, same features, its own touch layout. See [On a phone](#-on-a-phone).
- **Accessible** — full keyboard grid control, `aria-live` win announcements,
  `prefers-reduced-motion` respected, text scaling friendly.
- **Offline-first** — works with the network unplugged once loaded. No CDNs, no telemetry.

---

## 📁 Project Structure

```
xX_MyBingo_Xx/
├── index.html                 # The entire app: markup + bingo engine + router + pages
├── assets/
│   ├── chat-lines.js          # Everything the buddies can say
│   ├── chat-engine.js         # How they decide what to say
│   ├── myspace-plus.js        # MSX world extension: skins, groups, dash, extra pages
│   ├── card-history.js        # My Cards storage (IndexedDB)
│   ├── mobile.js, mobile.css  # Phone layout: bottom tabs, menu, touch sizes
│   ├── tailwind.css           # Generated utility classes (npm run css)
│   ├── tailwind.js            # Vendored Tailwind, only used to generate the CSS
│   ├── fonts.css + fonts/     # Self-hosted Creepster / Special Elite / VT323 (woff2)
│   ├── glitter-bg.gif, …      # Original glitter assets
│   └── forum/                 # Forum avatars, sample card, CREDITS.md (photo licenses)
├── docs/                      # Technical documentation
│   ├── ARCHITECTURE.md        # Boot sequence, router, state, bingo engine, MSX API
│   ├── DEVELOPMENT.md         # Setup, conventions, adding pages/features
│   └── SECURITY.md            # Security & privacy deep dive
├── scripts/build-css.mjs      # Regenerates assets/tailwind.css
├── tests/                     # Zero-dependency Node test suite (node:test)
├── .github/                   # CI, Pages deploy, issue & PR templates
├── CONTRIBUTING.md            # How to contribute
├── SECURITY.md                # Vulnerability reporting policy
├── CODE_OF_CONDUCT.md         # Contributor Covenant
└── LICENSE                    # MIT
```

---

## 💜 Development

Full details live in **[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)** — the short version:

```bash
git clone https://github.com/zazieproductions/xX_MyBingo_Xx.git
cd xX_MyBingo_Xx
npm test            # run the test suite (Node ≥ 18, zero dependencies)
npm run serve       # serve the site at http://localhost:8080
```

- **No build step.** Edit `index.html` / `assets/`, refresh the browser. That's the loop.
  (Only a brand-new Tailwind class needs `npm run css`.)
- **Architecture:** see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the boot sequence,
  hash router, `localStorage` keys, canvas engine, and the `window.MSX` extension API.
- **Conventions:** vanilla JS with template literals, HTML-escape interpolated text with `esc()`,
  palette via CSS custom properties (`--emo-pink`, `--emo-lime`, `--emo-cyan`, `--emo-purple`),
  version every `localStorage` key (`*.v1`).
- **Adding a page?** Register it on `window.MSX.pages` (or add a `pageX()` + dispatch branch in
  `render()`), then add a `#/…` nav link. Step-by-step in the development guide.

---

## 🧡 Deployment

The site is static files only — any host that serves a folder works.

### GitHub Pages (what this repo uses)

1. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Push to `main`. The bundled [`.github/workflows/pages.yml`](.github/workflows/pages.yml)
   workflow builds nothing, uploads the repo root, and deploys.
3. The site appears at
   **https://zazieproductions.github.io/xX_MyBingo_Xx/** — the badge at the top of this
   README links there.

<details>
<summary>Alternative: deploy from a branch (no workflow)</summary>

**Settings → Pages → Source: Deploy from a branch → `main` / `(root)` → Save.**
GitHub serves `index.html` directly. Note the `gh-pages` branch is *not* required.

</details>

<details>
<summary>Any other static host</summary>

| Host | Setting |
| --- | --- |
| Netlify | Build command: *(empty)* · Publish directory: `.` |
| Cloudflare Pages | Framework preset: *None* · Output directory: `.` |
| Anything else | Upload the repository contents as-is |

CI (`ci.yml`) runs the test suite on every push and pull request, so `main` is always deployable.

</details>

---

## 🔒 Security & Privacy

This project treats privacy as a feature. Full details: **[docs/SECURITY.md](docs/SECURITY.md)**.

- **No network requests at runtime** — no APIs, no CDNs, no fonts phoning home, no analytics,
  no trackers, no cookies. A test in the suite fails the build if any external `src`/`href` or
  `fetch`/`XMLHttpRequest` call ever sneaks in.
- **No accounts, no server** — there is no backend to breach. Nothing you type ever leaves
  your device.
- **All data lives in `localStorage` and IndexedDB**, in this browser only:

  | Key | Holds |
  | --- | --- |
  | `mybingo.savedBoard.v1` | The card on the board now: image, grid, marks, stamp |
  | `mybingo.cards.v1` (IndexedDB) | My Cards: every card you uploaded or stamped, with its marks |
  | `mybingo.world.v1` | Profile edits, Top 8, bulletins, mail read-state, favorites |
  | `mybingo.rippyChat.v1` | The Rippy conversation (last 100 messages) |
  | `myspace.world.v1` | Full profile, all comments, AIM chats, forum posts and votes, mail, blogs, skins, groups, away message |

- **Wipe it anytime** — delete cards in **🗂️ My Cards**, clear the chat, or simply
  *Clear site data* in your browser for this origin. Delete everything in one click.
- **XSS-hardened rendering** — all interpolated text passes through `esc()`; stored JSON is
  schema-validated on load and corrupted data falls back safely.
- **Honest AI-free chat** — Rippy and the buddies are scripted local code, not a live person or a remote
  model.
- **Real people, free licenses** — profile photos are Wikimedia Commons images used under
  public domain / CC BY / CC BY-SA licenses with attribution in
  [`assets/forum/CREDITS.md`](assets/forum/CREDITS.md). All characters are fictional.
- **Found a vulnerability?** Please report it privately — see [SECURITY.md](SECURITY.md).

---

## 🧪 Testing

```bash
npm test        # Node ≥ 18 · zero dependencies · node:test built-in runner
```

The suite is pure static analysis (no browser automation needed) and asserts:

- ✅ **Structure** — required files, docs, templates and workflows all exist.
- ✅ **Offline guarantee** — no external `src`/`href`, no `fetch` / `XMLHttpRequest` /
  `WebSocket` / `sendBeacon` anywhere in app code.
- ✅ **Asset integrity** — every asset referenced by `index.html` and `assets/fonts.css`
  actually exists on disk (no broken red X's, this is 2007).
- ✅ **Persistence contract** — the versioned `localStorage` keys and card database are declared.
- ✅ **Routing** — hash router present, nav routes well-formed.
- ✅ **Docs & scaffolding** — README sections (including the GitHub Pages link), `LICENSE`,
  `CONTRIBUTING`, issue/PR templates and CI workflow stay in place.

CI runs the same command on every push and PR via
[`.github/workflows/ci.yml`](.github/workflows/ci.yml).
Want to add a test? Drop a `*.test.mjs` file in `tests/` — see
[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md#5-testing).

---

## 📜 Licensing

| What | License |
| --- | --- |
| Application code (HTML, CSS, JS) | [MIT](LICENSE) © 2026 zazieproductions |
| Tailwind CSS (`assets/tailwind.js`) | MIT |
| Fonts: Creepster, VT323 | SIL Open Font License 1.1 |
| Font: Special Elite | Apache License 2.0 |
| Profile photos | Public domain / CC BY 2.0 / CC BY 2.5 / CC BY-SA 2.0 / CC BY-SA 3.0 — full attribution in [`assets/forum/CREDITS.md`](assets/forum/CREDITS.md) |
| Glitter GIF/PNG assets | Bundled with the project |

You're free to fork it, theme it, and put it on your own profile. Credit is appreciated —
this is 2007, we have norms.

---

## 🤝 Contributing

Issues and PRs are welcome — bug reports, new stamps, layout skins, forum lore, docs.
Read [CONTRIBUTING.md](CONTRIBUTING.md) first (short version: run `npm test`, keep it
offline-safe, escape your interpolations, follow the [Code of Conduct](CODE_OF_CONDUCT.md)).

- 🐛 [File a bug](https://github.com/zazieproductions/xX_MyBingo_Xx/issues/new?template=bug_report.yml)
- ✨ [Request a feature](https://github.com/zazieproductions/xX_MyBingo_Xx/issues/new?template=feature_request.yml)
- 🔒 [Report a security issue](SECURITY.md)

---

<div align="center">

**[▶️ VIEW THE PROJECT ON GITHUB PAGES](https://zazieproductions.github.io/xX_MyBingo_Xx/)** ·
*rawr means i love u in dinosaur*

![footer](https://img.shields.io/badge/xX_EmoBingo_2007_Xx-2007_forever-ff0066?style=flat-square&labelColor=000000)

</div>
