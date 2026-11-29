# HELM website

Marketing site for HELM, the personal command center. Static HTML/CSS/JS, no build step.

| Path | What |
| --- | --- |
| `index.html` | The page: the walkthrough, a day with HELM, outdoors, phone, trial quiz, trust, waitlist, FAQ |
| `assets/site.css` | Styles: a white, airy theme on HELM's own typefaces |
| `assets/liquid.js` | HELM's glass form (WebGL), ported from the app's `HelmLiquid` |
| `assets/site.js` | Clips that play on screen, the walkthrough player, the trial quiz, waitlist submit |
| `assets/video/` | Clips cut from the HELM walkthrough videos, their posters, and the full walkthrough |
| `assets/og.png` | Link preview image (1200×630) |
| `netlify.toml` | Publish settings and security headers |

## Preview locally

```bash
python3 -m http.server 8090
```

Then open http://localhost:8090.

## Deploy

1. In Netlify, **Add new site > Import an existing project** and pick this repo. No build command; publish directory is the root.
2. **Domain management > Add a domain** to attach your domain.
3. Waitlist signups appear under **Forms > waitlist**.

The trial quiz on the page is a demo only: nothing picked there is saved or sent.

