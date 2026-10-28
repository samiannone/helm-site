# HELM website

Marketing site for HELM, the personal command center. Static HTML/CSS/JS, no build step.

| Path | What |
| --- | --- |
| `index.html` | The page: hero, how it works, trial quiz, tour, agents, trust, waitlist, FAQ |
| `assets/site.css` | Styles, built on HELM's dark design tokens |
| `assets/site.js` | 3D hero (three.js), scroll and tilt motion, trial quiz, tour tabs, waitlist submit |
| `assets/shots/` | Real HELM screenshots (glass mode, sample data for a fictional user) |
| `assets/vendor/` | three.js r128 (MIT), self-hosted |
| `assets/icons/` | App icons from Simple Icons (CC0) |
| `assets/og.png` | Link preview image (1200×630) |
| `design/night-watch.md` | The design philosophy behind the page and preview image |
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

Glass-mode scene in the screenshots: "PRISMA Frankfurt – Atrium" by Lars Gruber, CC BY-SA 4.0.
