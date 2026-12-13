# Pokémon GO command audit — 2026-12-12

122 catalog entries reviewed; 121 retained; mega-super removed. No client execution or user-account access.

## Corrections applied in 1.2.0

1. The corrected catalog is in `js/commands.js` (descriptions, queries, status); per-command evidence and source URLs are in `docs/commands-audit.json`.
2. Remove mega0/méga0 from cleanup; do not substitute negated Mega levels. Use positive preflight mega1-&!favorite and ask users to star/tag those copies.
3. Retain !maxmove1- and !candyxl: their exclusion semantics are supported; completed Hyper Training still requires manual protection.
4. Replace two tradeevolve&traded combinations with explicit trade-evolution species lists.
5. French Candy stock searches are countcandy and countcandyxl, unchanged from English.
6. Keep fonddelieu. Official French help says fondlieu, but extracted game data and the original translator agree on fonddelieu.
7. >ice ignores the second Charged Attack; the revised card states that limitation.
8. Remove mega4 because the original author explicitly marks it not personally confirmed.
9. Update `trade-ancient` from 2016–2018 to 2016–2020 to match 2026 old-catch Lucky trade eligibility (while keeping the disclaimer about account caps) and disambiguate the French titles of `background` (`fond`) and `bg-global` (`fondspécial`).

## Validation boundary

Documentation and Boolean/mathematical reasoning establish support, not proof of behavior in every client version. Never present the full catalog as live-tested. A zero-result search can correctly mean no Pokémon meet every condition.

## Per-command decisions

| ID | Action | Evidence status |
|---|---|---|
| dex-ready | correct | approximate |
| dex-all | correct | approximate |
| dex-strong | correct | approximate |
| dex-mega | keep | approximate |
| mega-ready | correct | official |
| mega-existing | keep | official |
| mega-zero | correct | community |
| dex-item | correct | approximate |
| dex-quest | keep | official |
| dex-quest-new | correct | approximate |
| dex-trade | correct | approximate |
| dex-traded | correct | approximate |
| dex-xp | correct | approximate |
| hundo | keep | official |
| nundo | keep | official |
| unprotected-extremes | keep | community |
| shiny | keep | official |
| shundo | keep | official |
| shnundo | keep | official |
| legend | keep | official |
| costume | keep | official |
| background | keep | official |
| sizes | keep | official |
| max | keep | official |
| max-all | keep | community |
| shadow | keep | official |
| purified | keep | official |
| lucky | keep | official |
| baby | keep | official |
| fusion | keep | official |
| stars-good | keep | official |
| stars-low | keep | official |
| iv90-review | keep | approximate |
| iv95-review | keep | approximate |
| iv91-exactsubset | keep | approximate |
| atk-perfect | keep | official |
| purify-hundo | correct | approximate |
| lucky-good | keep | approximate |
| today-good | correct | official |
| dupes | keep | community |
| many | keep | community |
| single | keep | community |
| today | keep | official |
| week | keep | official |
| untagged | keep | community |
| tagged | keep | community |
| favorite | keep | official |
| keep-tag | correct | community |
| old | keep | official |
| pvp-great | keep | approximate |
| pvp-ultra | keep | approximate |
| pvp-little | keep | approximate |
| pvp-tag | correct | community |
| raid-good | keep | approximate |
| raid-fire | keep | approximate |
| legacy | keep | official |
| frustration | keep | official |
| charged2 | keep | community |
| weather | keep | official |
| xl-invest | correct | community |
| hyper | correct | official |
| defender | keep | official |
| buddy-history | keep | official |
| trade-local | keep | approximate |
| trade-distance | keep | approximate |
| trade-older | correct | approximate |
| trade-not | keep | official |
| trade-done | keep | official |
| name | keep | official |
| family | keep | official |
| dex-number | keep | official |
| kanto | keep | official |
| type | keep | official |
| move-type | keep | official |
| fast-type | keep | official |
| cp | keep | official |
| hp | keep | official |
| year | keep | official |
| raid | keep | community |
| research | correct | community |
| hatched | keep | official |
| candy | correct | community |
| friend-interact | keep | community |
| friend-gift | keep | community |
| friend-lucky | keep | community |
| friend-best | correct | community |
| dex-ui-type | keep | community |
| dex-blocked | correct | approximate |
| dex-item-new | correct | approximate |
| dex-free-new | correct | approximate |
| dex-xp-known | keep | approximate |
| candy-farm | keep | community |
| rare-unstarred | keep | official |
| apex | keep | approximate |
| bg-local | correct | community |
| bg-global | keep | community |
| origin-photo | keep | community |
| origin-gbl | keep | community |
| origin-remote | keep | community |
| origin-wild | keep | approximate |
| iv-double-perfect | keep | community |
| iv-1515 | keep | community |
| pvp-zero | keep | approximate |
| iv-perfect-atk-shadow | keep | approximate |
| keep-unique | keep | community |
| dup-crowded | keep | community |
| locked-second | keep | community |
| adventure | keep | community |
| max-heal-missing | correct | community |
| max-shield-missing | correct | community |
| max-level3 | correct | community |
| counter-ice | correct | approximate |
| weak-ice | keep | official |
| same-type-water | correct | official |
| mega-rotation | keep | official |
| mega-super | remove | unconfirmed |
| trade-ancient | correct | approximate |
| trade-travel | keep | approximate |
| candy-xl | correct | community |
| buddy-km | keep | community |
| gender-evolution | keep | approximate |
| regional-forms | keep | community |
