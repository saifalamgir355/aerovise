# Aerovise — static site (v6)

Plain HTML, one CSS file and one small JS file. No framework and no build step.

## Files
- `index.html` — all page content (work cards, services, FAQ, contact)
- `assets/css/site.css` — styles and type system
- `assets/js/site.js` — menu, work filter, brief form, WhatsApp links. Email and WhatsApp number are at the top in `CONFIG`.
- `assets/fonts/` — Mona Sans (variable, all text) and a Fraunces subset (the "Aerovise." wordmark only)
- `assets/works/<name>.jpg` — work screenshots, 1600 px wide
- `work/` — concept sites (Mile Zero, XGen). Both are `noindex` and carry a "concept by Aerovise" banner.

## Add a project
Copy one `<li class="work">` block in `index.html`, change the text, link and image, and set `data-kind="client"` or `data-kind="concept"`. The filter counts update automatically.

## Preview locally
```
npx serve .
```

## Deploy
GitHub Pages serves the `main` branch. Push to `main` (or upload files on github.com) and the site updates in about a minute. `CNAME` and `.nojekyll` are already in the repo.

Current works: Vidogi Salon, Accu Tech Limited (preview), Femmorah, Emorah, Alhayat Alsaeeda, S.R Enterprise, M/S Alamgir, King's Auto Complex, Sagarika Ship Breaking. Concepts: Mile Zero Motor Co., XGen Group.
