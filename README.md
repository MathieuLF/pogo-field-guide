# PoGO / commands

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

An offline-first Pokémon GO search-command reference and storage cleanup query builder, supporting **English** and **French** game clients.

**Live site:** [https://pogo.nethercore.dev](https://pogo.nethercore.dev)

## Overview

Pick your **Pokémon GO language** (`English` or `Français`) in the Languages panel: copied search strings use that game's keywords. The **site language** is independent, so you can read the guide in French while copying English keywords (or vice versa).

Tap any command to copy it, then paste it into the in-game search bar (Pokémon storage by default, or the Friends list / Pokédex tab when the card says so).

## Features

- **Essentials:** your pinned commands, a daily routine (protect → evolve → sort) and a selection of lesser-known commands.
- **Explore:** all 121 bilingual commands grouped by category, with filters for lesser-known and pinned commands, and instant global search (accent-insensitive, both languages, matches highlighted).
- **Cleanup:** a three-step storage cleanup builder with IV thresholds (`0–2★`, `91.1%+`, `95.6%+`), optional restrictions (duplicates, PvP bulk spreads, catch age), a Mega-level preflight (`mega1-&!favorite` / `méga1-&!favoris`) and per-condition troubleshooting searches.
- **Guide:** what each label means, search syntax, common traps, IV bands and how to save a search in the game.
- **Pins:** stored in this browser only (independent from in-game favorites).
- **Mobile first:** bottom tab bar, sticky filters, bottom-sheet dialogs.
- **Keyboard & accessibility:** `/` focuses search, `Escape` clears it, native `<dialog>` modals with contained focus, full `prefers-reduced-motion` support.
- **Optional rainbow Easter egg:** click the small footer star (`✦`) or type `pride` in the search bar and press Enter.

## Command Audit & Limitations

All 121 catalog entries were audited against official Pokémon GO help (EN/FR), community research (Leidwesen SearchPhrases / PhraseTranslator), and extracted game localization data.

Key audit notes:

- `mega0` / `méga0` only matches Mega-eligible species and is **not** a universal "never Mega Evolved" filter. Negated Mega-level queries also have documented scope limitations. The cleanup builder therefore omits negated Mega clauses and provides a positive `mega1-&!favorite` / `méga1-&!favoris` preflight instead.
- Already-traded 0-candy evolution queries use explicit Pokédex numbers (`64,67,75,93,525,533,588,616,708,710&traded`) because `tradeevolve&traded` can return empty results due to a documented game bug.
- French Candy stock searches remain `countcandy` and `countcandyxl` (unlocalized in the French client).
- French location backgrounds use `fonddelieu`, matching extracted game data rather than the conflicting spelling in the official French help article.
- `>ice` / `>glace` ignores the second Charged Attack due to a documented game bug; the card notes this limitation.
- `hypertraining` / `entraînementultime` only matches active Hyper Training, not completed investments.
- Old-catch trade review uses `year2016-2020` / `année2016-2020` while noting that account caps and current rules govern guaranteed Lucky eligibility.

Each command carries a reliability label: **Official** (keyword in the official help), **Community** (found and tested by players) or **Double-check** (returns candidates that need manual inspection). **Commands have not been executed against a live Pokémon GO account.** Game updates, custom tags, and client bugs can change behavior.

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
