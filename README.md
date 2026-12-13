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

All 121 catalog entries were audited against official Pokémon GO help (EN/FR), community research (Leidwesen SearchPhrases / PhraseTranslator), and extracted game localization data. Full per-command provenance is recorded in [docs/commands-audit.json](docs/commands-audit.json) (summary in [docs/commands-audit.md](docs/commands-audit.md)).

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

## Run locally

Plain static site, no build step: open `index.html` in a browser, or serve the folder with any static web server.

- `index.html` — page structure
- `css/style.css` — styles
- `js/commands.js` — command catalog (EN/FR)
- `js/labels.js` — interface strings (EN/FR)
- `js/engine.js` — cleanup query generator
- `js/app.js` — interface logic; the version number is set at the top

## Credits & Sources

Sources verified on December 12, 2026:

- [Pokémon GO Official Help (English)](https://scopelyexplore.helpshift.com/hc/en/5-pokemon-go/faq/1126-searching-filtering-your-pokemon-inventory/)
- [Pokémon GO Official Help (French)](https://scopelyexplore.helpshift.com/hc/fr/5-pokemon-go/faq/1126-searching-filtering-your-pokemon-inventory/)
- [Leidwesen — Search Phrases](https://leidwesen.github.io/SearchPhrases/)
- [Leidwesen — Phrase Translator](https://github.com/Leidwesen/PhraseTranslator)
- [PokeMiners — Extracted Game Assets](https://github.com/PokeMiners/pogo_assets)
- [Pokémon GO Hub — Search Strings](https://db.pokemongohub.net/tools/search-strings)

Built by [Nethercore Studio](https://nethercore.dev/).

## License & Disclaimer

Released under the [MIT License](LICENSE).

This is an independent fan project. Pokémon and Pokémon GO are trademarks of their respective owners. This project is not affiliated with, endorsed, or sponsored by Scopely, Niantic, Nintendo, or The Pokémon Company. All graphics are original CSS/SVG with no official game artwork included.
