# DoorHQ Demo

Interactive simulation of the DoorHQ app for a DECA presentation. No hardware, GPS, backend or API keys needed. Open `index.html` in a browser.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Homepage: phone frame, Judge / Demo Controls panel, script tags |
| `css/styles.css` | All styling. Colors and fonts are tokens in the `:root` block at the top |
| `js/icons.js` | Item icons (inline SVG) and the `svg()` helper |
| `js/state.js` | In-memory state, default items, alert logic, lock screen banner |
| `js/screens.js` | Renders the Shelf, Alerts and Settings screens |
| `js/actions.js` | Judge panel rendering and actions (scenarios, layout, zones, snooze) |
| `js/main.js` | Event wiring, clock and startup |

Scripts share globals, so keep the load order in `index.html`.

## Quick edits

- Brand colors: `--blue` and `--walnut` in `css/styles.css`
- Default items and weights: `defaultItems()` in `js/state.js`
- Premium extra zones: `PREMIUM_EXTRAS` in `js/state.js`
- Alert wording: `lockShow()` in `js/state.js` and `renderAlert()` in `js/screens.js`
- Scenario presets: `scenario()` in `js/actions.js`
- Starting radius and shelf label: `initial()` in `js/state.js`

Fonts (Inter and Space Grotesk) load from Google Fonts. Offline, the page falls back to system fonts.
