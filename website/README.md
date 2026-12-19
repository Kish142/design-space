# ResKit marketing website

Static, dependency-free site (HTML, CSS, JS). Fonts (Geist, Manrope) are self-hosted in `fonts/`.
Colors mirror `src/design-system/tokens.css`. Product copy follows `docs/product-scope.md`.

Preview locally: `cd website && python3 -m http.server 5190`, then open http://localhost:5190.

The waitlist form is front-end only. Set `WAITLIST_ENDPOINT` in `main.js` to POST `{ email }` to a backend.
