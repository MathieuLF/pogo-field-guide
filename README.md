# PoGO / commands

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

An offline-first Pokémon GO search-command reference and storage cleanup query builder, supporting **English** and **French** game clients.

**Live site:** [https://pogo.nethercore.dev](https://pogo.nethercore.dev)

## Overview

Select **Game language** (`English` or `Français`) to generate copyable search strings matching your Pokémon GO app's localization. The **Interface** language is independent, so you can browse the guide in French while copying English game keywords (or vice versa).

Click **Copy** on any command and paste it into the corresponding in-game search bar (Pokémon storage, Friends list, or Pokédex tab).

## Features

- **Routine:** recommended daily checklist to protect important catches, check evolutions, and review storage.
- **Secret commands:** lesser-known keywords, internal move-slot workarounds, and advanced combinations.
- **All commands:** 121 audited bilingual commands with category navigation and instant global search (diacritic-insensitive across both languages).
- **Pinned:** browser-local bookmarks stored in `localStorage` (independent from in-game Pokémon favorites).
- **Cleanup builder:** configurable IV protection thresholds (`0–2★`, `91.1%+`, `95.6%+`), optional restrictions (duplicates, PvP bulk spreads, catch age), a positive Mega-level protection preflight (`mega1-&!favorite` / `méga1-&!favoris`), and expandable per-clause diagnostic queries.
- **Keyboard & accessibility:** `/` focuses search, `Escape` clears it, native `<dialog>` modals with contained focus and focus restoration, and full `prefers-reduced-motion` support. Clicking the header brand reloads the page.
- **Optional rainbow Easter egg:** click the small footer star (`✦`) or type `pride` in the search bar and press Enter. Repeat to disable. State is never stored or tracked.

## Command Audit & Limitations

All 121 catalog entries were audited against official Pokémon GO help (EN/FR), community research (Leidwesen SearchPhrases / PhraseTranslator), and extracted game localization data. Full per-command provenance is recorded in [src/commands.json](src/commands.json) and [docs/commands-audit.json](docs/commands-audit.json) (summary in [docs/commands-audit.md](docs/commands-audit.md)).

Key audit notes:

- `mega0` / `méga0` only matches Mega-eligible species and is **not** a universal "never Mega Evolved" filter. Negated Mega-level queries also have documented scope limitations. The cleanup builder therefore omits negated Mega clauses and provides a positive `mega1-&!favorite` / `méga1-&!favoris` preflight instead.
- Already-traded 0-candy evolution queries use explicit Pokédex numbers (`64,67,75,93,525,533,588,616,708,710&traded`) because `tradeevolve&traded` can return empty results due to a documented game bug.
- French Candy stock searches remain `countcandy` and `countcandyxl` (unlocalized in the French client).
- French location backgrounds use `fonddelieu`, matching extracted game data rather than the conflicting spelling in the official French help article.
- `>ice` / `>glace` ignores the second Charged Attack due to a documented game bug; the card notes this limitation.
- `hypertraining` / `entraînementultime` only matches active Hyper Training, not completed investments.
- Old-catch trade review uses `year2016-2020` / `année2016-2020` while noting that account caps and current rules govern guaranteed Lucky eligibility.

Badges indicate evidence level: **documented** (supported keywords), **community** (community-verified findings), and **shortlist** (candidates requiring manual inspection). **Commands have not been executed against a live Pokémon GO account.** Game updates, custom tags, and client bugs can change behavior.

### Cleanup Builder IV Limits

| Keep target | Maximum IV total in generated shortlist |
| --- | --- |
| Keep 3–4 stars (`0–2★`) | 36/45 (80.0%) |
| Keep 91.1%+ (`90%+`) | 40/45 (88.9%) |
| Keep 95.6%+ (`95%+`) | 42/45 (93.3%) |

Exact hundos (`15/15/15`) and nundos (`0/0/0`) are excluded in every mode. Appraisal bands conservatively protect some spreads below the threshold. The generated query is a **review shortlist**, not a safe automatic transfer list — favorite/tag important Pokémon first, inspect forms and PvP candidates individually, and remember that `count` / `total` groups by Pokédex number rather than form. Transfers cannot be undone.

## Project Structure

```text
.
├── index.html                   # Standalone generated build (zero runtime dependencies)
├── build.py                     # Generates index.html from src/ (version + CSP hashes)
├── CHANGELOG.md                 # Release notes; first heading = release version
├── src/
│   ├── template.html            # Base HTML shell & modal dialogs
│   ├── style.css                # Responsive CSS (dark theme, print, reduced motion)
│   ├── engine.js                # Cleanup query & IV band generator (EN/FR)
│   ├── app.js                   # UI state, search, clipboard, pins, dialogs
│   ├── analytics.js             # Privacy-restricted Umami wrapper
│   ├── commands.json            # Command catalog + audit provenance
│   └── labels.json              # Bilingual UI strings (EN/FR)
├── tests/
│   ├── run_all.py               # Rebuild + run every suite + record verification.json
│   ├── catalog.test.mjs         # Labels, routine, categories & version consistency
│   ├── iv.test.mjs              # Exhaustive 24,576-case IV & recipe test suite
│   ├── iv-independent.test.mjs  # Independent semantic IV evaluator
│   ├── static.test.py           # HTML, ARIA, CSP hashes, JS syntax & catalog checks
│   ├── copy-analytics.test.mjs  # Mocked clipboard & analytics privacy tests
│   └── browser.test.py          # Optional Playwright Chromium E2E test suite
└── docs/
    ├── ANALYTICS.md             # Umami event schema & privacy boundaries
    ├── commands-audit.md        # Human-readable command audit summary
    ├── commands-audit.json      # Machine-readable per-command audit log
    ├── commands-keywords.json   # Extracted EN/FR keyword reference table
    └── verification.json        # Recorded automated verification output
```

## Verification & Tests

One command rebuilds `index.html`, runs every suite (including the Playwright suite when installed) and, if all pass, records the output in `docs/verification.json`:

```bash
python tests/run_all.py            # --no-browser to skip Playwright, --no-record to leave docs untouched
```

Individual suites (Python 3 + Node.js, no dependencies):

```bash
python build.py
node tests/catalog.test.mjs
node tests/iv.test.mjs
node tests/iv-independent.test.mjs
python tests/static.test.py index.html
node tests/copy-analytics.test.mjs
```

The release version comes from the first `## [x.y.z]` heading of `CHANGELOG.md`; never hard-code it in `src/` (use `@@VERSION@@`).

Coverage includes:

- 24,576 exhaustive IV / mode / language combinations checked by two independent evaluators.
- Mathematical verification of hundos/nundos, PvP complement logic, and advanced IV recipes.
- Static checks on HTML structure, unique IDs, ARIA targets, CSP hashes, JS syntax, and bilingual catalog integrity.
- Source consistency: EN/FR label parity with no dead keys, routine order vs. `daily` flags, categories and single-sourced version.
- 12 simulated clipboard/analytics cases plus 5 modal/keyboard regression checks.

### Optional Browser Regression Suite

If Playwright and Chromium are installed, you can run the real-browser suite (isolated local server, all external requests blocked, real Clipboard API readback, modal focus containment, CSP-violation detection, and responsive checks across widths 320–1440 px):

```bash
python -m pip install playwright
python -m playwright install chromium
python tests/browser.test.py index.html --screenshots screenshots
```

## Security

`build.py` emits a strict `Content-Security-Policy` `<meta>` built from SHA-256 hashes of the final inline `<style>` and `<script>` blocks: `default-src 'none'`, no `unsafe-inline`, and only `https://stats.nethercore.dev` allowed for external scripts and requests. Any edit to `src/` therefore requires a rebuild (the static test fails on stale hashes).

When serving behind a CDN, disable features that rewrite or inject inline scripts (e.g. Cloudflare Rocket Loader or injected beacons), or they will be blocked by the policy. Response-header-only protections such as `frame-ancestors` cannot be set from a `<meta>` tag; add them on the server if needed.

## Privacy & Analytics

The hosted site includes a single [Umami](https://umami.is/) script pointing to `https://stats.nethercore.dev/script.js` with URL query strings and hashes excluded. Custom events (`command_copy`, `cleanup_copy`, `diagnostic_copy`, `language_change`, `command_pin`, `credits_open`, `studio_click`, `view_change`) use a strict allowlist of fixed IDs and option flags.

- Search input text, raw query strings, custom tag names, and Easter egg state are **never** sent.
- No Pokémon GO account or login is accessed.
- Custom events are disabled on `file:`, `localhost`, and `127.0.0.1`, and respect `localStorage.getItem('umami.disabled') === 'true'`.
- The app works identically when Umami is blocked or offline.

See [docs/ANALYTICS.md](docs/ANALYTICS.md) for full event specifications.

## Credits & Sources

Sources verified on December 12, 2026:

- [Pokémon GO Official Help (English)](https://scopelyexplore.helpshift.com/hc/en/5-pokemon-go/faq/1126-searching-filtering-your-pokemon-inventory/)
- [Pokémon GO Official Help (French)](https://scopelyexplore.helpshift.com/hc/fr/5-pokemon-go/faq/1126-searching-filtering-your-pokemon-inventory/)
- [Leidwesen — Search Phrases](https://leidwesen.github.io/SearchPhrases/)
- [Leidwesen — Phrase Translator](https://github.com/Leidwesen/PhraseTranslator)
- [PokeMiners — Extracted Game Assets](https://github.com/PokeMiners/pogo_assets)
- [Pokémon GO Hub — Search Strings](https://db.pokemongohub.net/tools/search-strings)
- [Umami — Tracker Functions](https://docs.umami.is/docs/tracker-functions)

Built by [Nethercore Studio](https://nethercore.dev/).

## License & Disclaimer

Released under the [MIT License](LICENSE).

This is an independent fan project. Pokémon and Pokémon GO are trademarks of their respective owners. This project is not affiliated with, endorsed, or sponsored by Scopely, Niantic, Nintendo, or The Pokémon Company. All graphics are original CSS/SVG with no official game artwork included.
