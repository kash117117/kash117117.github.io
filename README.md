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
- Source: **Deploy from a branch → `main` → `/ (root)`**

Publishing is just a push:

```bash
git add -A
git commit -m "Update portfolio"
git push
```

GitHub Pages rebuilds the site on every push to `main`, usually within a minute.
There is no workflow, no build command, no output directory and no dependencies —
the `.nojekyll` file makes Pages serve the folder exactly as committed.

To confirm the deployment, open the repository's **Actions** tab and look at the
`pages build and deployment` run, or just reload the live URL.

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
