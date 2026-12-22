# Contributing to xX_EmoBingo_2007_Xx

Thanks for wanting to make the 2007 internet a better place. This project is a
labor of love (and eyeliner), and contributions of all sizes are welcome — bug
fixes, new stamps, layout skins, forum lore, docs, accessibility improvements.

Please also read our [Code of Conduct](CODE_OF_CONDUCT.md).

## Getting started

```bash
git clone https://github.com/zazieproductions/xX_MyBingo_Xx.git
cd xX_MyBingo_Xx
npm test          # zero-dependency test suite (Node ≥ 18)
npm run serve     # http://localhost:8080
```

There is **no build step** — edit, save, refresh. Full setup details:
[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).

## Ground rules for PRs

1. **Run `npm test`** before pushing. CI runs the same command on every PR.
2. **Keep it offline-safe.** No external `src`/`href`, no `fetch`/XHR, no CDNs,
   no analytics — ever. A test enforces this.
3. **Escape your interpolations** with `esc()` whenever a value is put into an
   HTML string. User data is never trusted markup.
4. **Persist defensively.** Wrap `localStorage` access in `try/catch`, validate
   schemas on read, and bump key versions (`*.v1` → `*.v2`) on breaking shape
   changes.
5. **Update docs** when behavior changes — README sections and `docs/` should
   not drift from reality.
6. **Credit real photos.** If you add an image of a real person, it must be
   freely licensed (public domain / CC BY / CC BY-SA) and get an attribution
   row in [assets/forum/CREDITS.md](assets/forum/CREDITS.md) in the same PR.
7. **Keep the voice.** Copy is in-character 2007 internet: chaotic and lowercase,
   but always kind. Rippy's crisis-reply branch stays first in `imReply()` and
   stays sincere.
8. **One change per PR**; fill in the PR template checklist.

## Where to start

- 🐛 Something broken? [Open a bug report](https://github.com/zazieproductions/xX_MyBingo_Xx/issues/new?template=bug_report.yml)
- ✨ Idea for a feature? [Request it](https://github.com/zazieproductions/xX_MyBingo_Xx/issues/new?template=feature_request.yml)
  first if it's large — a quick conversation saves duplicated work.
- 🧪 Good first contributions: new tests in `tests/`, docs polish, accessibility
  passes, additional stamp shapes or skins (see
  [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md#4-common-tasks)).

## Licensing

By contributing, you agree that your contributions are licensed under the
[MIT License](LICENSE) that covers this repository, and that you have the right
to submit them under those terms. Third-party assets keep their own licenses
(see the note in `LICENSE` and the README licensing table).
