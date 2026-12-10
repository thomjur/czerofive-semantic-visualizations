import { asset } from '$app/paths';
import { extractLemma, parseSketchEngineXml } from '#lib/xml/parseSketchEngineXml.ts';
import type { CollocationItem } from '#lib/xml/types.ts';
import { buildGraph, type GraphPalette } from './buildGraph';
import { readThemeColor, rgbToHex, type Rgb } from './theme';
import type cytoscape from 'cytoscape';

/**
 * Zentraler State der App (Svelte 5 Runes).
 * Alle Komponenten lesen/schreiben hierüber – es gibt keine weitere State-Logik.
 */
class GraphStore {
	// --- Rohdaten ---
	fileName = $state<string | null>(null);
	meta = $state<Record<string, string>>({});
	query = $state('');
	querySize = $state<string | null>(null);
	items = $state<CollocationItem[]>([]);
	/** Alle im XML vorhandenen Metriken (score type) */
	metrics = $state<string[]>([]);
	error = $state<string | null>(null);

	// --- Filter & Anzeige ---
	lemma = $state('collocations');
	/** Aktive Metrik, auf der der Graph gerendert wird */
	activeMetric = $state('logDice');
	minScore = $state(0);
	topN = $state(50);
	showLabels = $state(true);
	/** Eindeutige Knoten-ID der Selektion ('hub' oder Kollokat-ID) – nicht mit dem Wort verwechseln! */
	selectedId = $state<string | null>(null);
	selectedWord = $state<string | null>(null);

	// --- Cytoscape-Instanz (wird von GraphCanvas gesetzt) ---
	// $state.raw: nur die Referenz (null -> Instanz) soll reaktiv sein; die Instanz selbst darf
	// nicht in einen Proxy gewickelt werden (Cytoscape-Klasse) und wird nie feldweise mutiert.
	cy = $state.raw<cytoscape.Core | null>(null);

	/** Min/Max der aktiven Metrik über alle Items – begrenzt den Schwellenwert-Slider. */
	metricBounds = $derived.by(() => {
		if (!this.items.length) return { min: 0, max: 10 };
		let min = Infinity;
		let max = -Infinity;
		for (const item of this.items) {
			const v = item.scores[this.activeMetric];
			if (Number.isFinite(v)) {
				min = Math.min(min, v);
				max = Math.max(max, v);
			}
		}
		if (!Number.isFinite(min)) return { min: 0, max: 10 };
		return { min: Math.floor(min * 10) / 10, max: Math.ceil(max * 10) / 10 };
	});

	/** Slider-Schrittweite passend zur Skala der aktiven Metrik. */
	sliderStep = $derived(Math.max(0.01, (this.metricBounds.max - this.metricBounds.min) / 100));

	private paletteCache: GraphPalette | null = null;

	/**
	 * Farbpalette aus dem Theme (layout.css) – Canvas versteht keine CSS-Variablen, daher als RGB/Hex.
	 * Lazy, damit das CSS bereits geladen ist, wenn zum ersten Mal gelesen wird.
	 */
	get palette(): GraphPalette {
		const low = readThemeColor('--color-graph-low');
		const high = readThemeColor('--color-graph-high');
		const main = readThemeColor('--color-main-400');
		if (low && high && main) {
			this.paletteCache ??= { low, high, hubColor: rgbToHex(main) };
			return this.paletteCache;
		}
		// Fallback (z. B. vor dem Laden des CSS): alte hartkodierte Farben
		return {
			low: low ?? ([148, 163, 184] as Rgb),
			high: high ?? ([52, 211, 153] as Rgb),
			hubColor: main ? rgbToHex(main) : '#fbbf24'
		};
	}

	/** Das aktuell sichtbare Graphmodell (reagiert auf items + Filter + Metrik). */
	graph = $derived(
		buildGraph(this.items, {
			lemma: this.lemma,
			metric: this.activeMetric,
			minScore: this.minScore,
			topN: this.topN,
			palette: this.palette
		})
	);

	/** Wechselt die aktive Metrik und setzt den Schwellenwert auf den sinnvollen Default zurück. */
	setMetric(metric: string): void {
		this.activeMetric = metric;
		const values = this.items.map((item) => item.scores[metric]).filter((v) => Number.isFinite(v));
		this.minScore = values.some((v) => v >= 0) ? 0 : Math.min(...values);
	}

	loadText(text: string, name: string): void {
		try {
			const parsed = parseSketchEngineXml(text);
			this.items = parsed.items;
			this.meta = parsed.meta;
			this.query = parsed.query;
			this.querySize = parsed.querySize;
			this.metrics = parsed.metrics;
			this.lemma = extractLemma(parsed.query);
			this.fileName = name;
			this.activeMetric = parsed.metrics.includes('logDice') ? 'logDice' : parsed.metrics[0];
			this.setMetric(this.activeMetric);
			this.topN = Math.min(50, parsed.items.length);
			this.selectedId = null;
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
			const res = await fetch(asset('samples/collocations.xml'));
			this.loadText(await res.text(), 'collocations.xml (sample)');
		} catch (e) {
			this.error = e instanceof Error ? e.message : String(e);
		}
	}

	clear(): void {
		this.items = [];
		this.meta = {};
		this.query = '';
		this.querySize = null;
		this.metrics = [];
		this.fileName = null;
		this.error = null;
		this.selectedId = null;
		this.selectedWord = null;
	}
}

export const graphStore = new GraphStore();

// Im Dev-Mode zum Debuggen in der Konsole erreichbar (window.graphStore)
if (import.meta.env.DEV) {
	(window as unknown as { graphStore: GraphStore }).graphStore = graphStore;
}
