import type { CollocationRow, CollocationsFile } from './types';

/**
 * Parst den CSV-Export der Collocations-Ansicht aus No Sketch Engine.
 *
 * - Entfernt ein führendes BOM (\uFEFF), das Sketch Engine oft mitsendet.
 * - Erkennt das Trennzeichen (",", ";" oder Tab) automatisch.
 * - Zeilen mit genau 2 Spalten gelten als Metadaten (corpus, query, ...),
 *   Zeilen mit 3+ Spalten als Datenzeilen.
 */
export function parseSketchEngineCsv(text: string): CollocationsFile {
	const clean = text.replace(/^\uFEFF/, '');
	const delimiter = detectDelimiter(clean);

	const meta: Record<string, string> = {};
	const rows: CollocationRow[] = [];

	for (const line of clean.split(/\r?\n/)) {
		if (!line.trim()) continue;
		const fields = parseCsvLine(line, delimiter);

		if (fields.length === 2) {
			meta[fields[0].trim()] = fields[1].trim();
			continue;
		}

		if (fields.length >= 3) {
			const word = fields[0].trim();
			if (!word) continue;
			const nums = fields.slice(1).map(toNumber);
			rows.push({
				word,
				freq: nums[0] ?? Number.NaN,
				corpusFreq: nums[1] ?? Number.NaN,
				relFreq: nums[2] ?? Number.NaN,
				aux: nums[3] ?? Number.NaN,
				logDice: nums[4] ?? Number.NaN
			});
		}
	}

	return { meta, rows };
}

/**
 * Extrahiert das Lemma aus der Sketch-Engine-Query,
 * z. B. Query:[lemma=""(?i)dēn.*""]  ->  "dēn"
 */
export function extractLemma(query: string | undefined): string {
	if (!query) return 'query';
	const match = /lemma\s*=\s*"([^"]*)"/.exec(query);
	let raw = (match?.[1] ?? query).trim();
	raw = raw.replace(/\(\?[a-zA-Z]+\)/g, ''); // Inline-Flags wie (?i)
	raw = raw.replace(/[.*+?^()[\]{}|\\]/g, ''); // Regex-Wildcards entfernen
	return raw.trim() || 'query';
}

/** Erkennt das Trennzeichen anhand der Häufigkeit außerhalb von Anführungszeichen. */
function detectDelimiter(text: string): string {
	const candidates = [',', ';', '\t'] as const;
	const counts: Record<string, number> = { ',': 0, ';': 0, '\t': 0 };
	let inQuotes = false;
	for (const ch of text.split(/\r?\n/).slice(0, 50).join('\n')) {
		if (ch === '"') inQuotes = !inQuotes;
		else if (!inQuotes && ch in counts) counts[ch]++;
	}
	const best = candidates.reduce((a, b) => (counts[b] > counts[a] ? b : a));
	return counts[best] > 0 ? best : ',';
}

/** Zerlegt eine einzelne CSV-Zeile, berücksichtigt "quoted" Felder mit ""-Escapes. */
function parseCsvLine(line: string, delimiter: string): string[] {
	const fields: string[] = [];
	let current = '';
	let inQuotes = false;

	for (let i = 0; i < line.length; i++) {
		const ch = line[i];
		if (inQuotes) {
			if (ch === '"') {
				if (line[i + 1] === '"') {
					current += '"';
					i++;
				} else {
					inQuotes = false;
				}
			} else {
				current += ch;
			}
		} else if (ch === '"') {
			inQuotes = true;
		} else if (ch === delimiter) {
			fields.push(current);
			current = '';
		} else {
			current += ch;
		}
	}
	fields.push(current);
	return fields;
}

/** Parst eine Zahl, toleriert Dezimalkomma ("20,29" -> 20.29). */
function toNumber(field: string): number {
	const trimmed = field.trim();
	const direct = Number(trimmed);
	if (Number.isFinite(direct)) return direct;
	const withDot = Number(trimmed.replace(',', '.'));
	return Number.isFinite(withDot) ? withDot : Number.NaN;
}
