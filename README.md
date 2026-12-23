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
The form posts to Web3Forms (`https://api.web3forms.com/submit`) with the public access key in `CONFIG.formKey`. Each brief is emailed to aerovise9@gmail.com. Manage the form at app.web3forms.com (sign in with Google as aerovise9@gmail.com).

## Add a project
Copy one `<li class="work">` block in `index.html`, change the text, link and image, and set `data-kind="client"` or `data-kind="concept"`. The filter counts update automatically.

## Preview locally
```
npx serve .
```

## Deploy
GitHub Pages serves the `main` branch. Push to `main` (or upload files on github.com) and the site updates in about a minute. `CNAME` and `.nojekyll` are already in the repo.

Current works: Vidogi Salon, Accu Tech Limited (preview), Femmorah, Emorah, Alhayat Alsaeeda, S.R Enterprise, M/S Alamgir, King's Auto Complex, Sagarika Ship Breaking. Concepts: Mile Zero Motor Co., XGen Group.

## v7.5 (Dec 2026)
- New Video section (#video): four reels in phone frames. Muted autoplay when on screen, tap for sound (one at a time). Files in assets/media (reel*.mp4 720x1280, poster-*.jpg).
- Services now has three cards: Websites, AI automation, Video (reels, brand videos, SaaS launch promos, animated promos).
- Brief form has a "Video or reels" option; "Get a video quote" preselects it.
- S.R Enterprise screenshot replaced with the current light site.
