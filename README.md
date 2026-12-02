# DoorHQ Demo

Interactive simulation of the DoorHQ app for a DECA presentation. No hardware, GPS, backend, build step or API keys. It is plain HTML, CSS and JavaScript.

## Files (keep all of them in the same folder)

| File | What it does |
| --- | --- |
| `index.html` | Homepage: phone frame, Judge / Demo Controls panel, script tags |
| `styles.css` | All styling. Colors and fonts are tokens in the `:root` block at the top |
| `icons.js` | Item icons (inline SVG) and the `svg()` helper |
| `state.js` | In-memory state, default items, alert logic, lock screen banner |
| `screens.js` | Renders the Shelf, Alerts and Settings screens |
| `actions.js` | Judge panel rendering and actions (scenarios, layout, zones, snooze) |
| `main.js` | Event wiring, clock and startup |

`index.html` loads the scripts in the order above (`defer` keeps that order). They share globals, so do not reorder them.

## Deploying

Vercel, Netlify and GitHub Pages need no settings: upload the folder with `index.html` at the top level. Locally, double-click `index.html`.

If the page shows unstyled text, `styles.css` is not next to `index.html`. If the buttons do nothing, one of the `.js` files is missing or in a different folder.

## Quick edits

- Brand colors: `--blue` and `--walnut` in `styles.css`
- Default items and weights: `defaultItems()` in `state.js`
- Premium extra zones: `PREMIUM_EXTRAS` in `state.js`
- Alert wording: `lockShow()` in `state.js` and `renderAlert()` in `screens.js`
- Scenario presets: `scenario()` in `actions.js`
- Starting radius and shelf label: `initial()` in `state.js`

Fonts (Inter and Space Grotesk) load from Google Fonts. Offline, the page falls back to system fonts.
