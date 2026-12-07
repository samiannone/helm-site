# HELM website

Marketing site for HELM, the personal command center. Static HTML/CSS/JS, no build step.

| Path | What |
| --- | --- |
| `index.html` | Home |
| `how-it-works/`, `apps/`, `outdoors/`, `phone/`, `quiz/`, `trust/`, `join/` | One page each (`index.html` in each folder) |
| `assets/site.css` | Styles: a white, airy theme on HELM's own typefaces |
| `assets/liquid.js` | HELM's glass form (WebGL), ported from the app's `HelmLiquid` |
| `assets/site.js` | Videos that play while on screen, the trial quiz, waitlist submit |
| `assets/video/` | Clips recorded from the current HELM app on sample data (desktop, phone, and a tour reel), with posters |
| `assets/motion/` | The HELM motion pieces, `wide/` (16:9) and `tall/` (9:16, used at the top of pages on phones) |
| `assets/og.png` | Link preview image (1200×630) |
| `netlify.toml` | Publish settings and security headers |

## Preview locally

```bash
python3 -m http.server 8090
```

Then open http://localhost:8090. Pages use root paths (`/assets/...`), so serve from the repo root.

## Deploy

1. In Netlify, **Add new site > Import an existing project** and pick this repo. No build command; publish directory is the root.
2. **Domain management > Add a domain** to attach your domain.
3. Waitlist signups appear under **Forms > waitlist**.

The trial quiz on the page is a demo only: nothing picked there is saved or sent.

