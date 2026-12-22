## Summary

<!-- What does this PR change, and why? One or two sentences. -->

## Type of change

- [ ] 🐛 Bug fix
- [ ] ✨ New feature (stamp, skin, page, lore)
- [ ] 📝 Documentation
- [ ] 🧪 Tests / CI / tooling
- [ ] 🎨 Style / accessibility polish

## How to test

<!-- Steps a reviewer can follow, e.g. `npm run serve` → open #/forum → ... -->

1.
2.

## Screenshots (UI changes)

<!-- Drag screenshots here if the look changed. -->

## Checklist

- [ ] `npm test` passes locally
- [ ] No external `src`/`href` or `fetch`/XHR added — the app stays fully offline
- [ ] Any interpolated user/data text goes through `esc()`
- [ ] `localStorage` changes are schema-validated, `try/catch`-wrapped, and key versions bumped if the shape broke
- [ ] README / `docs/` updated if behavior changed
- [ ] New real-person photos (if any) are freely licensed and credited in `assets/forum/CREDITS.md`
