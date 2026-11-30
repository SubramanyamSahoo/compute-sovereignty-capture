# CSC / Observatory

Interactive research companion to **Compute-Sovereignty Capture**, by Subramanyam Sahoo and Justin Shenk (2026). Two views: **Research** (the finite model, an exact coalition audit, certificates, matrices, the threat atlas and reproducible checks) and **Explainer** (a plain-language account for readers without a technical background). The write-up itself is not linked here yet; the arXiv link will be added when it is public.

## Publish with GitHub Pages

Upload the **contents** of this folder to the repository root, including the hidden `.nojekyll` file and the `.github/` directory, commit to `main`, then Settings → Pages → Deploy from a branch, `main`, `/ (root)`. No build step. The included workflow runs both test files on every push.

## Local preview

Open `index.html` in a browser, or `python -m http.server 8000` in this folder.

## Files

- `index.html`: both views. The explainer text is plain HTML inside `<div id="view-explainer">`; edit it there.
- `styles.css`: dark and light themes; colours are CSS variables at the top.
- `model.js`: the engine. Exact finite reachability, nested recovery queries, the 31-coalition audit, minimal coalitions, pivots, interdiction, inclusion-minimal mitigations, permission-level audit (κP) and lineage exposure (κD). Usable in Node or the browser.
- `verify.js`: 117 checks against the hand-derived results; runs in the browser ("Run checks") and in Node.
- `app.js`: rendering, presets, index of concepts, certificates, matrices, permalinks, reconciler, tabs, BibTeX.
- `test-model.cjs`, `test-tables.cjs`: Node test runners. `node test-model.cjs && node test-tables.cjs`.
- `assets/mark.svg`: project mark. `.nojekyll`: plain static hosting.

## Editing

- Site URL for the BibTeX block: the `SITE` constant near the end of `app.js`.
- Index definitions: the `index` array in `app.js`.
- Scenario library and pathways: the `families` and `pathways` arrays in `app.js`.
- Presets: the `presets` object in `app.js`.

## Scope

A defensive educational model of synthetic abstract services. It enumerates a finite untimed precursor of CSC, not CSC itself, and models no learned agents, physical interventions, live systems, intent, political outcomes, probabilities or real infrastructure. No external services, tracking or remote dependencies; the theme preference may be stored in browser local storage.
