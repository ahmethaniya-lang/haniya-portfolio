# Portfolio — scroll-driven frame sequence

Static site (no build step). Scroll drives the video frames; the wheel on the right switches sections.

## Publish on GitHub Pages
1. Create a repo, upload **all files in this folder** (keep the folder structure).
2. Settings → Pages → Deploy from branch → `main` / root.

## Edit
- All text, links, sections and projects: top of `js/main.js` (`CONFIG`).
- Project images: put them in `assets/work/` and set `img: "assets/work/name.jpg"`.
- Timing of each logo in the video: `centers` in `CONFIG`.
- Colors: `:root` in `css/style.css`.
- Local preview: `python3 -m http.server` then open http://localhost:8000
