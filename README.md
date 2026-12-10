# czerofive-semantic-visualizations

Pure frontend web app (SvelteKit + Svelte 5 + Tailwind CSS 4 + Cytoscape.js) for
visualizing collocations exported from No Sketch Engine (XML). There is **no server
code**: the XML is parsed locally in the browser, the graph is rendered client-side,
and the exports (PNG / SVG / JSON) are also generated locally.

## Usage

```sh
npm install
npm run dev      # dev server
npm run build    # static build into build/ (adapter-static)
npm run check    # svelte-check (types)
npm run lint     # prettier + eslint
```

Drop an XML file (or use the sample data from `static/samples/collocations.xml`, also
auto-loaded via `?sample`). The left panel picks the metric (dropdown with all score
types found in the XML), filters by its threshold and Top-N; the right panel shows all
metrics of the selected node. Export as PNG, SVG or JSON in the top right.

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
│   ├── +page.svelte                  # app: header + panels + canvas + imprint link
│   └── imprint/+page.svelte          # legal imprint (§ 5 DDG, § 18(2) MStV)
└── lib/
    ├── xml/
    │   ├── types.ts                  # CollocationItem, CollocationsXmlFile
    │   └── parseSketchEngineXml.ts   # DOMParser-based parser (header, items, dynamic score types)
    ├── graph/
    │   ├── buildGraph.ts             # items -> Cytoscape elements (hub-and-spoke, active metric)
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

## XML format (Sketch Engine Collocations)

```xml
<export>
  <header><corpus/><subcorpus/><query><subquery size="3582">[word="ohrmazd" | lemma="ohrmazd"]</subquery></query></header>
  <collocations>
    <item>
      <str>guft</str><freq>500</freq><collfreq>3240</collfreq>
      <score type="MI">5.15502</score><score type="logDice">11.22981</score> ...
    </item>
  </collocations>
</export>
```

The `<score type="...">` elements carry the association metrics — the parser reads them
dynamically, so any metric combination of the export works. The metric chosen in the
dropdown drives edge color/width and the Top-N sort order; `<freq>` drives node size.
