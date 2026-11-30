# CSC / Observatory

A static research companion to **Compute-Sovereignty Capture: A Multi-Agent Threat Model for Civilian-Control Failure**, by Subramanyam Sahoo and Justin Shenk, NeurIPS 2026 Workshop on Trustworthy AI for Good.

The site contains an independent implementation of the paper's finite worked model (Section 3 and Appendix L) and reproduces every table derived from it. The paper itself reports hand derivations only; this engine is the mechanical reproduction that the paper's agenda asks for, by the same authors. Reproduction by people not told the expected answers remains open.

## Publish with GitHub Pages

1. Create a public repository (for example `compute-sovereignty-capture`).
2. Upload the **contents** of this folder to the repository root, including the hidden `.nojekyll` file and the `.github/` directory. `index.html`, `styles.css`, `model.js`, `verify.js`, `app.js` and `assets/` must stay together.
3. Commit to `main`.
4. Settings → Pages → Build and deployment: Source **Deploy from a branch**, branch `main`, folder `/(root)`. Save.
5. The site appears at `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`. No build step, package manager, API key or paid hosting is needed.

The included GitHub Actions workflow (`.github/workflows/test.yml`) runs both test files on every push and pull request.

From a local clone: copy the files into the root, then `git add -A`, `git commit -m "Publish CSC Observatory"`, `git push origin main`.

## Local preview

Open `index.html` directly in a browser (everything is local), or run `python -m http.server 8000` in this folder and visit `http://localhost:8000`.

## Files

- `index.html`: landing page, interactive laboratory, recovery section, threat atlas, research agenda and in-browser checks.
- `styles.css`: dark and light themes; CSS variables at the top control colour; honours reduced-motion settings.
- `model.js`: the engine. Exact finite reachability over the selected configuration, nested recovery queries, the 31-coalition audit, minimal coalitions, pivots, interdiction number, inclusion-minimal mitigations, the 127-subset permission-level audit (κ<sub>P</sub>), and lineage exposure (κ<sub>D</sub>). Pure JavaScript, usable in Node or the browser.
- `verify.js`: the checks against the paper's tables, in one file for Node and the browser.
- `app.js`: rendering, presets, certificates, matrices, permalinks, reconciler, scenario library, citation, JSON export.
- `test-model.cjs`: the original regression checks. `node test-model.cjs`.
- `test-tables.cjs`: runs `verify.js` under Node and exits non-zero on any mismatch. `node test-tables.cjs`.
- `assets/paper.pdf`: the camera-ready manuscript (build of 30 November 2026). Replace if a later version is approved by both authors.
- `assets/mark.svg`: project mark.
- `.nojekyll`: plain static hosting on GitHub Pages.

## Verification

`node test-model.cjs` checks the full-package baseline (36 states, 10/31 violating coalitions, κ<sub>A</sub> = 2, cont pivot), all 16 delegation packages (7 violating), the safeguard-ablation κ<sub>A</sub> values, the six admissible initial states with and without S4, and all 2,976 nonempty-coalition × initial-state × joint-failure combinations under S1 + S1c + S1l + S1p + S5.

`node test-tables.cjs` runs 117 further checks against values read from the manuscript: the headline numbers; κ<sub>P</sub> = 3 with its four minimal permission sets and the three minimal mitigations {restart}, {designate, classify}, {replicate, flag}; permission sets from every initial state; the ablation rows including the S2-alone access coalitions and the record-displays-voiding recovery rows; the minimal coalitions of all 16 sub-packages; the six initial states under no safeguard, S1 and S4; the full enforcement-failure grid (nine scenarios × five S1-family columns); the single-mechanism variants; and the three certificate traces of Table 4. The same checks run in the browser from the "Run checks" button in the Research section.

## Using the laboratory

- The address bar carries the configuration (`#c=…`), so any result can be linked or cited. "Copy link" copies it.
- Certificates: one per minimal coalition for the selected property, as (s₀, ω, P, C, π, I) with computed repairs. "Copy JSON" copies one.
- Matrices: enforcement failures × S1 family and initial states × safeguards; click a cell to load it.
- Export writes the full audit for the current configuration, including the permission-level audit and the permalink.

## Scope and assumptions

This is a defensive educational model of synthetic abstract services. It enumerates a finite untimed precursor of CSC, not CSC itself. It does not model learned agents, physical interventions, live systems, intent, political outcomes, probabilities or actual infrastructure. It implements the baseline execution interpretation and the atomic revocation option, not the alternative reading in which a flag invalidates execution. Safeguard combinations beyond the paper's tabulated cases are exploratory extensions of the same encoded semantics. The enforcement-failure switches affect S1; S1c, S1l and S1p are S1 refinements. The desired-state reconciler and the legitimate-restart trade-off reproduce the paper's synthetic examples only. JSON exports are structural audit data, not operational configurations.

The eight pathways and 28 scenario entries are a defensive index of Appendices I and J, not experimental findings. The site uses no external services, tracking or remote dependencies; the theme preference may be stored in browser local storage. Confirm licensing and attribution for the manuscript before public release.

## Design inspiration

- [From Cacophony to Hierarchy](https://ai-cognition.org/cacophony-tool/): scientific framework plus interactive model.
- [Distill](https://distill.pub/): explanatory visualizations and inspectable scientific ideas.
- [Linear](https://linear.app/): restrained product-like UI hierarchy and compact instrumentation.

All graphics and interface code are original; no third-party site assets are copied. The paper remains the source for scientific content.
