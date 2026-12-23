# Aerovise — static site (v7)

Plain HTML, one CSS file and one small JS file. No framework and no build step.

## Files
- `index.html` — all page content (work cards, services, FAQ, contact)
- `assets/css/site.css` — styles and type system
- `assets/js/site.js` — theme switch, 3D particle logo, animations, work filter, live-code demo, reel player and the brief form. Email, WhatsApp number and the form endpoint are at the top in `CONFIG`.
- `assets/media/` — the reel (`reel.mp4`, 720×1280) and its poster
- `assets/fonts/` — Mona Sans (variable, all text) and a Fraunces subset (the "Aerovise." wordmark only)
- `assets/works/<name>.jpg` — work screenshots, 1600 px wide
- `work/` — concept sites (Mile Zero, XGen). Both are `noindex` and carry a "concept by Aerovise" banner.

## Brief form
The form posts to FormSubmit (`https://formsubmit.co/ajax/aerovise9@gmail.com`), which emails each brief to aerovise9@gmail.com. The first submission sends an "Activate Form" email; click it once and every brief after that arrives in the inbox.

## Add a project
Copy one `<li class="work">` block in `index.html`, change the text, link and image, and set `data-kind="client"` or `data-kind="concept"`. The filter counts update automatically.

## Preview locally
```
npx serve .
```

## Deploy
GitHub Pages serves the `main` branch. Push to `main` (or upload files on github.com) and the site updates in about a minute. `CNAME` and `.nojekyll` are already in the repo.

Current works: Vidogi Salon, Accu Tech Limited (preview), Femmorah, Emorah, Alhayat Alsaeeda, S.R Enterprise, M/S Alamgir, King's Auto Complex, Sagarika Ship Breaking. Concepts: Mile Zero Motor Co., XGen Group.
