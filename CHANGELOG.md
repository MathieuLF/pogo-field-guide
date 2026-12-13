# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.4.0] — 2026-12-12

Interface redesign. The command catalog and the cleanup query are unchanged (121 entries, identical queries).

### Changed

- Navigation: four sections, Essentials, Explore, Cleanup and Guide, replace the five tabs and the separate category bar. On phones they move to a bottom tab bar.
- "Secret commands" and "Pinned" are now filters in Explore. Essentials shows your pins first, then the daily routine, then six lesser-known commands with a link to all 34.
- Labels renamed so they explain themselves: *documented* → **Official**, *community* → **Community**, *shortlist* / *review first* → **Double-check**. Friends list and Pokédex tab labels now say where to paste the command. Every label opens an explanation, and the Guide lists them all.
- The whole command box is the copy button. Commands are colour-coded (`&`, `,`, `!`, numbers) and wrap between keywords instead of mid-word.
- Language selects replaced by a Languages panel with two segmented controls and a live example. The header shows both languages at a glance.
- Daily routine is a numbered timeline with Protect / Evolve / Sort / Friends steps.
- Cleanup builder laid out in three steps (protect Megas, tune, copy) with a threshold selector, switches instead of checkboxes and a coloured query.
- Syntax, IV bands and in-game save tips moved to the Guide section.
- New visual style: animated background, glass header, card spotlight on hover, copy burst, custom scrollbars. Animations are off with `prefers-reduced-motion`.

### Added

- Explore category chips show live counts. On phones the filter bar stays at the top while you scroll.
- Search highlights matching words in titles and descriptions.
- Back-to-top button. Dialogs open as bottom sheets on phones.

## [1.3.0] — 2026-12-12

The command catalog is unchanged (121 entries, identical queries).

### Fixed

- Keyboard focus could leave the open Credits or manual-copy dialog: recent Chromium lets Tab move from a native modal `<dialog>` to the browser UI. Focus now cycles inside the dialog in both directions.
- Cleanup builder: changing an option or language during the "Copied!" feedback left the Copy and Mega-preflight buttons half in the copied state.
- Switching view (tabs, empty-state "clear filters") now cancels a pending search render. In 1.2.0 this was only done on clear, Escape and the Easter egg.
- `view_change` analytics event was sent when clicking the tab that was already active.

### Added

- Search field: `aria-keyshortcuts="/"`, translated tooltip on the `/` hint, `enterkeyhint="search"` for mobile keyboards.
- `og:site_name` and `twitter:card` metadata.

### Changed

- Mobile text (≤480 px): badges 8 → 9 px, status line and threshold hints 9 → 10 px.

## [1.2.0] — 2026-12-12

First release tracked in this repository. Earlier versions, up to 1.1.0, were not version-controlled; the 1.2.0 command audit used v1.1.0 as its input.

### Commands

- Audited all 122 v1.1.0 entries against official Pokémon GO help (EN/FR), first-hand community research (Leidwesen SearchPhrases / PhraseTranslator) and extracted game localization data: 90 kept, 31 corrected, 1 removed. Result: 121 commands, of which 49 documented, 38 community and 34 shortlist.
- Removed `mega-super` (Mega level 4): its original author marks it as not personally confirmed.
- Cleanup builder: removed the `mega0` restriction, which only matches Mega-capable species. Negated Mega levels are not used either (restricted-scope bug); a positive preflight `mega1-&!favorite` / `méga1-&!favoris` asks users to protect Mega investments first.
- Already-traded 0-candy evolutions use explicit Pokédex numbers (`64,67,75,93,525,533,588,616,708,710&traded`) instead of `tradeevolve&traded`, which can return nothing because of a game bug.
- French Candy stock searches corrected to `countcandy` / `countcandyxl`, which are not localized in the French client.
- Kept `fonddelieu` for French location backgrounds: extracted game data and the original translator agree, while the official French help says `fondlieu`.
- `>ice` / `>glace` card now states that the second Charged Attack is ignored (game bug).
- Old-catch trade review widened from 2016–2018 to 2016–2020, with a note on account caps; French titles of `background` (`fond`) and `bg-global` (`fondspécial`) disambiguated.
- Shortened the 95% cleanup query; equivalence with the previous query checked exhaustively.

### Interface

- Independent interface language and game language (English / Français); copied commands always match the game client's language.
- Views: daily Routine, Secret commands, All commands with category navigation, Pinned (saved in the browser), and the Cleanup builder.
- Cleanup builder: IV thresholds (`0–2★`, `90%+`, `95%+`), duplicate / PvP / catch-age options, length counter and per-clause diagnostic copies. Hundos and nundos are excluded in every mode.
- Global search across both languages, diacritic-insensitive, never hidden by the selected tab or category; `/` focuses it and Escape clears it.
- Copy feedback; if automatic copy fails, a manual-copy dialog opens with the text selected.
- Credits modal with sources, privacy and legal notes.
- Header brand reloads the page; Nethercore Studio footer link opens in a new tab.
- Optional Pride Easter egg (footer ✦, or `pride` + Enter in the search), never stored or tracked.
- Compact dark design responsive from 320 px, wrapping code on small screens, print stylesheet and `prefers-reduced-motion` support.

### Analytics

- Umami tracker (`stats.nethercore.dev`) with query strings and hashes excluded.
- Custom events `command_copy`, `cleanup_copy`, `diagnostic_copy`, `language_change`, `command_pin`, `credits_open`, `studio_click` and `view_change`, limited to an allowlist of fields; copies are counted only when they succeed.
- Search text, raw queries, custom tag names and Pride state are never sent. Events are disabled on `file:`, `localhost`, `127.0.0.1` and when `umami.disabled` is set; the page works the same with the tracker blocked.

[Unreleased]: https://github.com/MathieuLF/pogo-field-guide/compare/v1.4.0...HEAD
[1.4.0]: https://github.com/MathieuLF/pogo-field-guide/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/MathieuLF/pogo-field-guide/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/MathieuLF/pogo-field-guide/releases/tag/v1.2.0
