# czerofive-semantic-visualizations

Pure frontend web app (SvelteKit + Svelte 5 + Tailwind CSS 4 + Cytoscape.js) for
visualizing collocations exported from No Sketch Engine. There is **no server code**:
the CSV is parsed locally in the browser, the graph is rendered client-side, and the
exports (PNG / SVG / JSON) are also generated locally.

## Usage

```sh
npm install
npm run dev      # dev server
npm run build    # static build into build/ (adapter-static)
npm run check    # svelte-check (types)
npm run lint     # prettier + eslint
```

Drop a CSV (or use the sample data from `static/samples/collocations.csv`, also
auto-loaded via `?sample`). The left panel filters by logDice threshold and Top-N,
the right panel shows details of the selected node. Export as PNG, SVG or JSON in
the top right.

## Deployment (GitHub Pages)

The app is a fully static SPA (`adapter-static`, `ssr = false`), so `npm run build`
produces a deployable site in `build/`. The base path is configured in
`vite.config.ts` (`paths.base: '/czerofive-semantic-visualizations'`) for Project
Pages. `.github/workflows/deploy.yml` builds on every push to `main` and deploys
via GitHub Actions. After pushing, enable **Settings → Pages → Source: GitHub
Actions** in the repo. The site is then live at
`https://thomjur.github.io/czerofive-semantic-visualizations/`.

Note: Pages sites of private repos are still publicly reachable at their URL —
the repo being private only protects the code. Since the app is 100 % client-side,
no uploaded CSV data ever leaves the user's browser.

## Structure

```
src/
├── routes/
│   └── +page.svelte                  # composition: header + panels + canvas
└── lib/
    ├── csv/
    │   ├── types.ts                  # CollocationRow, CollocationsFile
    │   └── parseSketchEngineCsv.ts   # parser (BOM, delimiter, metadata, query lemma)
    ├── graph/
    │   ├── buildGraph.ts             # rows -> Cytoscape elements (hub-and-spoke, logDice)
    │   └── graphStore.svelte.ts      # central runes store ($state/$derived)
    ├── export/
    │   └── exporters.ts              # PNG / SVG / JSON downloads
    ├── types/
    │   └── cytoscape-extensions.d.ts # types for cytoscape-fcose / cytoscape-svg
    └── components/
        ├── FileDropzone.svelte       # upload (drag & drop + file dialog)
        ├── ControlPanel.svelte       # filters (logDice, Top-N, labels) + file info
        ├── GraphCanvas.svelte        # Cytoscape + fcose layout, interaction
        ├── NodeInspector.svelte      # details of the selected node
        └── ExportBar.svelte          # PNG / SVG / JSON
```

## CSV format (Sketch Engine Collocations)

Metadata lines with 2 columns (`corpus`, `subcorpus`, `concordance size`, `query`),
followed by data rows with 6 columns: `word, frequency, corpus frequency, rel. frequency,
auxiliary value, logDice`. The last column (logDice) drives edge color/width and the
sort order; frequency drives node size.
