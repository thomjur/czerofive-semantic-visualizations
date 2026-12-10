import { asset } from '$app/paths';
import { parseSketchEngineCsv, extractLemma } from '#lib/csv/parseSketchEngineCsv.ts';
import type { CollocationRow } from '#lib/csv/types.ts';
import { buildGraph } from './buildGraph';
import type cytoscape from 'cytoscape';

/**
 * Zentraler State der App (Svelte 5 Runes).
 * Alle Komponenten lesen/schreiben hierüber – es gibt keine weitere State-Logik.
 */
class GraphStore {
	// --- Rohdaten ---
	fileName = $state<string | null>(null);
	meta = $state<Record<string, string>>({});
	rows = $state<CollocationRow[]>([]);
	error = $state<string | null>(null);

	// --- Filter & Anzeige ---
	lemma = $state('collocations');
	minLogDice = $state(0);
	topN = $state(50);
	showLabels = $state(true);
	selectedWord = $state<string | null>(null);

	// --- Cytoscape-Instanz (nicht reaktiv, wird von GraphCanvas gesetzt) ---
	cy: cytoscape.Core | null = null;

	/** Min/Max von logDice über alle Zeilen – begrenzt den Schwellenwert-Slider. */
	logDiceBounds = $derived.by(() => {
		if (!this.rows.length) return { min: 0, max: 10 };
		let min = Infinity;
		let max = -Infinity;
		for (const r of this.rows) {
			if (Number.isFinite(r.logDice)) {
				min = Math.min(min, r.logDice);
				max = Math.max(max, r.logDice);
			}
		}
		return { min: Math.floor(min), max: Math.ceil(max) };
	});

	/** Das aktuell sichtbare Graphmodell (reagiert auf rows + Filter). */
	graph = $derived(
		buildGraph(this.rows, { lemma: this.lemma, minLogDice: this.minLogDice, topN: this.topN })
	);

	loadText(text: string, name: string): void {
		try {
			const parsed = parseSketchEngineCsv(text);
			if (parsed.rows.length === 0) {
				throw new Error('No data rows found – is this a collocations export from Sketch Engine?');
			}
			this.rows = parsed.rows;
			this.meta = parsed.meta;
			this.fileName = name;
			this.lemma = extractLemma(parsed.meta['query']);
			this.minLogDice = parsed.rows.some((r) => r.logDice >= 0)
				? 0
				: Math.floor(Math.min(...parsed.rows.map((r) => r.logDice)));
			this.topN = Math.min(50, parsed.rows.length);
			this.selectedWord = null;
			this.error = null;
		} catch (e) {
			this.error = e instanceof Error ? e.message : String(e);
		}
	}

	async loadFile(file: File): Promise<void> {
		this.loadText(await file.text(), file.name);
	}

	async loadSample(): Promise<void> {
		try {
			const res = await fetch(asset('samples/collocations.csv'));
			this.loadText(await res.text(), 'collocations.csv (sample)');
		} catch (e) {
			this.error = e instanceof Error ? e.message : String(e);
		}
	}

	clear(): void {
		this.rows = [];
		this.meta = {};
		this.fileName = null;
		this.error = null;
		this.selectedWord = null;
	}
}

export const graphStore = new GraphStore();

// Im Dev-Mode zum Debuggen in der Konsole erreichbar (window.graphStore)
if (import.meta.env.DEV) {
	(window as unknown as { graphStore: GraphStore }).graphStore = graphStore;
}
