# Raj Dwivedi — Portfolio

A single-page portfolio site with a scroll-driven 3D flight sequence: a jet
taxis, takes off, cruises through a blue sky, and lands again as you scroll
through the page — timed to the site's own sections (About → Stack → Log →
Work → Credentials → Contact).

**Live preview:** open `index.html` directly in a browser, or deploy with
GitHub Pages (see below).

## Tech stack

- **HTML / CSS / vanilla JavaScript** — no framework, no build step, no
  dependencies. Everything runs directly in the browser.
- **Fonts:** [Fraunces](https://fonts.google.com/specimen/Fraunces),
  [IBM Plex Sans](https://fonts.google.com/specimen/IBM+Plex+Sans), and
  [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono), loaded
  from Google Fonts.
- **Graphics:** all illustrations (the jet, the ATC tower, clouds, contour
  lines) are hand-coded inline SVG — no image assets except the profile
  photo.
- **Animation:** `requestAnimationFrame` + `scrollY` drive the flight
  sequence; `IntersectionObserver` drives the section fade-ins;
  `ResizeObserver` keeps the flight timing in sync if the layout reflows.

## Project structure

```
.
├── index.html          # Page structure/content
├── css/
│   └── style.css        # All styling + animation keyframes
├── js/
│   └── script.js         # Scroll-driven flight logic, reveal animations, nav
├── assets/
│   └── raj.jpg             # Profile photo
└── README.md
```

## Running locally

No build step needed — just open the file:

```bash
open index.html          # macOS
start index.html         # Windows
xdg-open index.html      # Linux
```

Or serve it locally (recommended, avoids any `file://` quirks with some
browsers):

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploying with GitHub Pages

1. Push this repo to GitHub (see commands below).
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to `Deploy from a branch`,
   branch `main`, folder `/ (root)`.
4. Save — your site will be live at
   `https://<your-username>.github.io/<repo-name>/` within a minute or two.

## Pushing this to GitHub for the first time

```bash
cd portfolio                     # this folder
git init
git add .
git commit -m "Initial portfolio site"
git branch -M main
git remote add origin https://github.com/Raj-Dwivedi2005/<repo-name>.git
git push -u origin main
```

(Replace `<repo-name>` with whatever you name the repository on GitHub.)

## Editing content

All the text content (name, experience, projects, skills, links) lives
directly in `index.html` — search for the relevant section and edit the
markup. Colors, fonts, and animation timing are in `css/style.css`; the
flight sequence and scroll logic are in `js/script.js`.
