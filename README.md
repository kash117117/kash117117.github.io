# Kashan Nazim — Engineering Portfolio

A static, single-page engineering portfolio built from Muhammad Kashan Nazim's CV,
research code, and project files. No build step and no dependencies — open
`index.html` directly or serve the folder.

## Structure

```
portfolio/
├── index.html                  # all content and inline SVG project diagrams
├── assets/
│   ├── styles.css              # blueprint-inspired responsive design
│   ├── script.js               # navigation, scroll reveal, project filters
│   ├── favicon.svg             # KN monogram
│   └── Kashan-Nazim-CV.pdf     # downloadable CV (copy; original untouched)
└── README.md
```

## Run locally

Open `index.html` in a browser, or serve it:

```bash
# Python
python -m http.server 8080

# Node
npx serve .
```

Then visit `http://localhost:8080`.

## Deploy

The repository is already initialised for GitHub Pages:

- Repo: `kash117117/kash117117.github.io`
- Live URL: `https://kash117117.github.io/`
- Workflow: `.github/workflows/pages.yml` deploys `index.html` + `assets/` on every
  push to `main`.

First push:

```bash
git push -u origin main
```

If Pages was not enabled automatically by the workflow, open the repository's
**Settings → Pages** and set **Source** to **GitHub Actions**, then re-run the
workflow. If you would rather use the simpler branch deployment, set **Source**
to **Deploy from a branch → main → / (root)** and delete the workflow.

No build command, no output directory, no dependencies.

## Editing content

All copy lives in `index.html`. Project categories are controlled by the
`data-tags` attribute on each `<article class="project">`; the filter buttons use
`data-filter`. Add a new project by copying a card and matching the structure.

Metrics and claims were taken from:

- `CV/CV- Kashan Nazim - Engr.docx` and `CV/CV- Kashan Nazim - Tech.docx`
- `NCAI_Internship/` — depth-map/raycasting code, SimJEB, PartABC preparation,
  rack annotation guide and keypoint notebook
- `Nust Thesis/` — NSL-KDD loader and CNN-BiLSTM training/evaluation harness
- `Assignment2-New/` — NumPy facial-recognition implementation and training log
- `Course_work/Tiny_ML/` — TinyML project and literature synthesis matrix
- GitHub repositories: `hang_man`, `Student_Management_System`

Unverified or in-progress work (the MSc thesis) is labeled explicitly; no results
are claimed for it.

## Notes

- Fonts load from Google Fonts; offline use falls back to system fonts.
- The CV PDF is a copy of the technology-focused CV. The original files in
  `Documents/CV/` were not modified.
- Respects `prefers-reduced-motion`; includes print styles.
