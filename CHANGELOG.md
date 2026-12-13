# Changelog

## 1.3.0 — 2026-12-12

### Security

- Strict hash-based Content-Security-Policy generated at build time (`default-src 'none'`, no `unsafe-inline`; only the analytics origin is allowed for scripts and requests).

### Accessibility / interface

- Keyboard focus now cycles inside open dialogs (recent Chromium let Tab escape a native modal to the browser UI).
- Search field exposes `aria-keyshortcuts="/"`, a translated tooltip on the `/` hint and `enterkeyhint="search"`.
- Copy buttons in the cleanup builder reset cleanly when options change during the "Copied" feedback.
- Smallest mobile text raised (badges 9px, status line and mode hints 10px).
- Added `og:site_name` and `twitter:card` metadata.

### Maintenance

- Release version single-sourced from this changelog and injected by `build.py` (`@@VERSION@@`).
- Removed dead interface labels; consolidated duplicated Pride-strip CSS.
- `view_change` is only tracked when the view actually changes; pending search renders are cancelled on view change.
- New `tests/catalog.test.mjs`: label parity/coverage, routine order vs. `daily` flags, categories, statuses and version consistency.
- Static test verifies the CSP hashes against the built inline blocks.
- Browser test: fixed racy search assertions and added CSP-violation detection.
- New `tests/run_all.py`: rebuilds, runs every suite (Playwright when installed) and records `docs/verification.json`.
- `.gitattributes` enforces LF line endings to match the build output.

## 1.2.0 — 2026-12-12

### Commands

- Audited all 122 previous entries; retained 121 and corrected 31 cards.
- Removed unconfirmed Mega level 4 recipe.
- Fixed French candy-stock keywords and already-traded evolution recipes.
- Removed the incorrect mega0 restriction from cleanup; added explicit Mega protection preflight.
- Updated old-catch trade review range to 2016–2020 and disambiguated encounter background vs. global special background titles.
- Shortened the 95% query with exhaustive equivalence checking.
- Added source/evidence records and more precise shortlist labels.

### Interface

- Added MIT license, English-only README and `.gitignore`.
- Added canonical link, Open Graph metadata, and referrer policy in `src/template.html`.
- Hardened UTF-8/LF handling in `build.py` and `tests/static.test.py`, cancelled pending search animation frames on clear/reset, reset dialog backdrop tracking on close/cancel, and added `lang`/`dir` attributes to cleanup preflight and diagnostic clauses.
- Refined compact blue/yellow/teal design; code wraps on small screens.
- Global search, safer keyboard shortcuts and persistent local pins.
- Header title/ball reloads the page.
- Nethercore Studio footer link opens a new tab.
- Accessible Credits modal with original source acknowledgements and analytics information.
- Optional Pride Easter egg, short copy feedback and reduced-motion support.
- Clipboard failure opens a manual-copy dialog; concurrent clicks and stale controls handled.

### Analytics / maintenance

- Approved Umami tracker and fixed custom event schema; count successful copies.
- No search text or Pride state sent as custom events.
- Readable source files plus dependency-free standalone build.
- Exhaustive IV, static HTML and simulated clipboard/analytics tests.
- Real browser/mobile and live-game tests remain unperformed in this environment.
