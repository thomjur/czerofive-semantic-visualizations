import type { ElementDefinition } from 'cytoscape';
import type { CollocationItem } from '#lib/xml/types.ts';
import type { Rgb } from './theme';

export interface GraphPalette {
	/** Farbe für niedrige Metrik-Werte (Knoten + Kanten) */
	low: Rgb;
	/** Farbe für hohe Metrik-Werte (Knoten + Kanten) */
	high: Rgb;
	/** Farbe des Hub-Knotens (als CSS-Farbstring) */
	hubColor: string;
}

export interface GraphFilter {
	/** Lemma des Hub-Knotens (aus der Query gezogen) */
	lemma: string;
	/** Aktive Metrik (score type aus dem XML), z. B. "logDice" */
	metric: string;
	/** Nur Kollokate mit scores[metric] >= minScore */
	minScore: number;
	/** Nur die Top-N Kollokate (nach aktiver Metrik sortiert) */
	topN: number;
	/** Farbpalette aus dem Theme (layout.css) */
	palette: GraphPalette;
}

export interface BuiltGraph {
	elements: ElementDefinition[];
	/** Anzahl sichtbarer Kollokate (Kanten) nach Filterung */
	count: number;
	minScore: number;
	maxScore: number;
}

/** Obergrenze für angezeigte Kollokate (Performance-Schutz bei großen Exporten). */
export const MAX_VISIBLE_COLLOCATES = 200;

/**
 * Baut das Hub-and-Spoke-Graphmodell (erste Ebene):
 * Ein zentraler Knoten für das Query-Lemma, je ein Knoten pro Kollokat,
 * Kanten gewichtet nach der gewählten Metrik.
 *
 * Die visuellen Werte (size, color, width) werden direkt als data-Felder
 * mitgegeben, damit das Cytoscape-Stylesheet nur noch data(...) abbilden muss.
 */
export function buildGraph(items: CollocationItem[], filter: GraphFilter): BuiltGraph {
	const value = (item: CollocationItem): number => item.scores[filter.metric] ?? Number.NaN;

	const visible = items
		.filter((item) => Number.isFinite(value(item)) && value(item) >= filter.minScore)
		.sort((a, b) => value(b) - value(a))
		.slice(0, Math.min(filter.topN, MAX_VISIBLE_COLLOCATES));

	const min = visible.length ? Math.min(...visible.map(value)) : 0;
	const max = visible.length ? Math.max(...visible.map(value)) : 1;
	const maxFreq = Math.max(1, ...visible.map((item) => item.freq));

	const nodes: ElementDefinition[] = [
		{
			data: {
				id: 'hub',
				word: filter.lemma,
				label: filter.lemma,
				size: 72,
				color: filter.palette.hubColor
			},
			classes: 'hub'
		}
	];
	const edges: ElementDefinition[] = [];
	const usedIds = new Set<string>(['hub']);

	for (const item of visible) {
		let id = item.word;
		if (usedIds.has(id)) id = `${item.word}#${edges.length}`;
		usedIds.add(id);

		const score = value(item);
		nodes.push({
			data: {
				id,
				word: item.word,
				label: item.word,
				size: nodeSize(item.freq, maxFreq),
				color: scoreColor(score, min, max, filter.palette)
			}
		});
		edges.push({
			data: {
				id: `edge-${id}`,
				source: 'hub',
				target: id,
				weight: score,
				width: edgeWidth(score, min, max),
				color: scoreColor(score, min, max, filter.palette),
				item
			}
		});
	}

	return { elements: [...nodes, ...edges], count: visible.length, minScore: min, maxScore: max };
}

/** Knotengröße: wurzel-skaliert nach Frequenz, 22–64 px. */
function nodeSize(freq: number, maxFreq: number): number {
	if (!Number.isFinite(freq) || freq <= 0) return 22;
	return Math.round(22 + 42 * Math.sqrt(freq / maxFreq));
}

/** Kantenbreite: 1.5–7 px nach Metrik-Wert. */
function edgeWidth(score: number, min: number, max: number): number {
	const t = max > min ? (score - min) / (max - min) : 1;
	return Math.round((1.5 + 5.5 * t) * 10) / 10;
}

/** Farbe nach Metrik-Wert: Verlauf von palette.low (schwach) bis palette.high (stark). */
function scoreColor(value: number, min: number, max: number, palette: GraphPalette): string {
	const t = max > min ? (value - min) / (max - min) : 1;
	return lerpColor(palette.low, palette.high, t);
}

function lerpColor(
	from: [number, number, number],
	to: [number, number, number],
	t: number
): string {
	const c = from.map((f, i) => Math.round(f + (to[i] - f) * Math.min(1, Math.max(0, t))));
	return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
