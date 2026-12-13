# Analytics (Umami)

- **Script:** `https://stats.nethercore.dev/script.js`
- **Website ID:** `c9ad7d86-5f91-4569-9956-03dc759113f1`
- **Host:** `https://pogo.nethercore.dev`

Standard page views are recorded by the Umami script with query strings (`data-exclude-search="true"`) and URL hashes (`data-exclude-hash="true"`) excluded. Custom interaction events are sent via `window.umami.track(name, properties)`.

## Event Schema

| Event | Trigger | Specific properties |
| --- | --- | --- |
| `command_copy` | A command is successfully copied (including Mega preflight) | `command_id`, `category`, `scope`, `view` |
| `cleanup_copy` | Full cleanup query is successfully copied | `threshold`, `duplicates`, `pvp`, `old`, `today` |
| `diagnostic_copy` | An individual cleanup clause is successfully copied | `threshold`, `clause_index` (0-indexed) |
| `language_change` | User changes interface or game language | `kind` (`interface` / `game`), `value` (`en` / `fr`) |
| `command_pin` | User pins or unpins a command | `command_id`, `pinned` |
| `credits_open` | Credits modal opened | — |
| `studio_click` | Footer link to Nethercore Studio clicked | — |
| `view_change` | Main navigation tab selected | `view` |

Every custom event also includes `ui_language`, `game_language`, and `version` where applicable. Copy events capture language state at click time so asynchronous clipboard operations cannot skew payloads if the user switches languages mid-copy.

## Reading Copy Metrics

In Umami, open the site dashboard and go to **Events**. The sum of `command_copy`, `cleanup_copy`, and `diagnostic_copy` represents successful clipboard copies. Filter `command_copy` by `command_id` to see the most copied commands, or break down by `game_language` to compare English vs. French usage.

Failed clipboard writes (including fallbacks to the manual-copy dialog) are **not** counted. Content blockers, offline usage, and `umami.disabled` reduce reported counts. Events measure observed copies, not actual in-game execution.

## Privacy Boundaries

- Never transmits search input text, Pokémon names, player accounts, user-defined tag names, raw command strings, or Pride Easter egg state.
- Never calls `umami.identify()`.
- Strict allowlists restrict both event names and property keys to primitive values (`string`, `number`, `boolean`).
- In-memory queue while the tracker loads is capped at 30 events and cleared if the script fails to load.
- Disabled automatically on `file:`, `localhost`, `127.0.0.1`, and `[::1]`, and whenever `localStorage.getItem('umami.disabled') === 'true'`.
- Blocked or offline Umami never affects search, clipboard copy, or UI functionality.

The `data-website-id` value in `index.html` is a public client identifier, not an admin secret. Never store Umami admin tokens in this repository.

## Testing

`node tests/copy-analytics.test.mjs` verifies clipboard success/fallback/failure branches and analytics allowlist/opt-out behavior using mocked interfaces with zero network access. `tests/browser.test.py` blocks all external hosts (including Umami) during Playwright tests.

References: [Tracker functions](https://docs.umami.is/docs/tracker-functions), [Track events](https://docs.umami.is/docs/track-events), [Tracker configuration](https://docs.umami.is/docs/tracker-configuration).
