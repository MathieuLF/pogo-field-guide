# Changelog

## 1.2.0 — 2026-12-12

### Commands

- Audited all 122 previous entries; retained 121 and corrected 31 cards.
- Removed unconfirmed Mega level 4 recipe.
- Fixed French candy-stock keywords and already-traded evolution recipes.
- Removed the incorrect mega0 restriction from cleanup; added explicit Mega protection preflight.
- Updated old-catch trade review range to 2016–2020 and disambiguated encounter background vs. global special background titles.
- Shortened the 95% query with exhaustive equivalence checking.
- Added source/evidence records and more precise shortlist labels.

### Interface & Hosting

- Added MIT license, English-only README, `.gitignore`, and `CNAME` for `https://pogo.nethercore.dev`.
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
