import type { ElementDefinition } from 'cytoscape';
import type { CollocationRow } from '#lib/csv/types.ts';

export interface GraphFilter {
	/** Lemma des Hub-Knotens (aus der Query gezogen) */
	lemma: string;
	/** Nur Kollokate mit logDice >= minLogDice */
	minLogDice: number;
	/** Nur die Top-N Kollokate (nach logDice sortiert) */
	topN: number;
}

export interface BuiltGraph {
	elements: ElementDefinition[];
	/** Anzahl sichtbarer Kollokate (Kanten) nach Filterung */
	count: number;
	minLogDice: number;
	maxLogDice: number;
}

/**
 * Baut das Hub-and-Spoke-Graphmodell (erste Ebene):
 * Ein zentraler Knoten für das Query-Lemma, je ein Knoten pro Kollokat,
 * Kanten gewichtet nach logDice.
 *
 * Die visuellen Werte (size, color, width) werden direkt als data-Felder
 * mitgegeben, damit das Cytoscape-Stylesheet nur noch data(...) abbilden muss.
 */
export function buildGraph(rows: CollocationRow[], filter: GraphFilter): BuiltGraph {
	const visible = rows
		.filter((r) => Number.isFinite(r.logDice) && r.logDice >= filter.minLogDice)
		.sort((a, b) => b.logDice - a.logDice)
		.slice(0, filter.topN);

	const min = visible.length ? Math.min(...visible.map((r) => r.logDice)) : 0;
	const max = visible.length ? Math.max(...visible.map((r) => r.logDice)) : 1;
	const maxFreq = Math.max(1, ...visible.map((r) => r.freq));

	const nodes: ElementDefinition[] = [
		{
			data: {
				id: 'hub',
				word: filter.lemma,
				label: filter.lemma,
				size: 72,
				color: '#fbbf24'
			},
			classes: 'hub'
		}
	];
	const edges: ElementDefinition[] = [];
	const usedIds = new Set<string>(['hub']);

	for (const row of visible) {
		let id = row.word;
		if (usedIds.has(id)) id = `${row.word}#${edges.length}`;
		usedIds.add(id);

		nodes.push({
			data: {
				id,
				word: row.word,
				label: row.word,
				size: nodeSize(row.freq, maxFreq),
				color: scoreColor(row.logDice, min, max)
			}
		});
		edges.push({
			data: {
				id: `edge-${id}`,
				source: 'hub',
				target: id,
				weight: row.logDice,
				width: edgeWidth(row.logDice, min, max),
				color: scoreColor(row.logDice, min, max),
				row
			}
		});
	}

	return {
		elements: [...nodes, ...edges],
		count: visible.length,
		minLogDice: min,
		maxLogDice: max
	};
}

/** Knotengröße: wurzel-skaliert nach Frequenz, 22–64 px. */
function nodeSize(freq: number, maxFreq: number): number {
	if (!Number.isFinite(freq) || freq <= 0) return 22;
	return Math.round(22 + 42 * Math.sqrt(freq / maxFreq));
}

/** Kantenbreite: 1.5–7 px nach logDice. */
function edgeWidth(logDice: number, min: number, max: number): number {
	const t = max > min ? (logDice - min) / (max - min) : 1;
	return Math.round((1.5 + 5.5 * t) * 10) / 10;
}

/** Farbe nach logDice: schwach = slate, stark = emerald. */
function scoreColor(value: number, min: number, max: number): string {
	const t = max > min ? (value - min) / (max - min) : 1;
	return lerpColor([148, 163, 184], [52, 211, 153], t);
}

function lerpColor(
	from: [number, number, number],
	to: [number, number, number],
	t: number
): string {
	const c = from.map((f, i) => Math.round(f + (to[i] - f) * Math.min(1, Math.max(0, t))));
	return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
