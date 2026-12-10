import type { CollocationItem, CollocationsXmlFile } from './types.ts';

/**
 * Parst den XML-Export der Collocations-Ansicht aus No Sketch Engine.
 * Nutzt den nativen DOMParser – komplett clientseitig, keine Dependency.
 *
 * Die Metriken werden dynamisch aus den <score type="...">-Attributen gelesen,
 * dadurch funktioniert der Parser mit jeder beliebigen Metrik-Kombination des Exports.
 */
export function parseSketchEngineXml(text: string): CollocationsXmlFile {
	const doc = new DOMParser().parseFromString(text, 'text/xml');

	const parseError = doc.querySelector('parsererror');
	if (parseError) {
		throw new Error(
			`Invalid XML file: ${parseError.textContent?.trim().slice(0, 200) ?? 'parse error'}`
		);
	}

	const root = doc.documentElement;
	if (root?.tagName !== 'export') {
		throw new Error('Not a Sketch Engine collocations export (missing <export> root element)');
	}

	// --- Header ---
	const meta: Record<string, string> = {};
	const header = root.querySelector(':scope > header');
	for (const el of Array.from(header?.children ?? [])) {
		if (el.tagName === 'query') continue;
		meta[el.tagName] = el.textContent?.trim() ?? '';
	}
	const subquery = root.querySelector(':scope > header > query > subquery');
	const query = subquery?.textContent?.trim() ?? '';
	const querySize = subquery?.getAttribute('size') ?? null;

	// --- Collocations ---
	const items: CollocationItem[] = [];
	const metrics: string[] = [];
	const seenMetrics = new Set<string>();

	for (const item of Array.from(root.querySelectorAll(':scope > collocations > item'))) {
		const word = item.querySelector(':scope > str')?.textContent?.trim() ?? '';
		if (!word) continue;

		const freq = Number(item.querySelector(':scope > freq')?.textContent ?? Number.NaN);
		const corpusFreq = Number(item.querySelector(':scope > collfreq')?.textContent ?? Number.NaN);

		const scores: Record<string, number> = {};
		for (const score of Array.from(item.querySelectorAll(':scope > score'))) {
			const type = score.getAttribute('type');
			if (!type) continue;
			scores[type] = Number(score.textContent ?? Number.NaN);
			if (!seenMetrics.has(type)) {
				seenMetrics.add(type);
				metrics.push(type);
			}
		}

		items.push({ word, freq, corpusFreq, scores });
	}

	if (items.length === 0) {
		throw new Error(
			'No <item> entries found – is this a collocations XML export from Sketch Engine?'
		);
	}

	return { meta, query, querySize, items, metrics };
}

/**
 * Extrahiert das Lemma aus dem Query-Text,
 * z. B. [word="ohrmazd" | lemma="ohrmazd"]  ->  "ohrmazd"
 * oder lemma="(?i)dēn.*"                   ->  "dēn"
 */
export function extractLemma(query: string): string {
	if (!query) return 'query';
	const match = /lemma\s*=\s*"([^"]*)"/.exec(query);
	let raw = (match?.[1] ?? query).trim();
	raw = raw.replace(/\(\?[a-zA-Z]+\)/g, ''); // Inline-Flags wie (?i)
	raw = raw.replace(/[.*+?^()[\]{}|\\]/g, ''); // Regex-Wildcards entfernen
	return raw.trim() || 'query';
}
