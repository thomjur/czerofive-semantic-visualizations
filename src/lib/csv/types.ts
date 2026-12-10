/**
 * Datentypen für den CSV-Export aus No Sketch Engine (Collocations-Ansicht).
 *
 * Aufbau der Datei (siehe static/samples/collocations.csv):
 *   1. Metadaten-Zeilen mit genau 2 Spalten, z. B. "corpus","czerofive.registry"
 *   2. Datenzeilen mit 6 Spalten:
 *      Wort, Frequenz, Korpus-Frequenz, rel. Frequenz, Hilfswert, logDice
 *      (die Datei ist in Sketch Engine standardmäßig nach logDice sortiert)
 */

export interface CollocationRow {
	/** Das Kollokat (Spalte 1) */
	word: string;
	/** Häufigkeit der Kollokation (Spalte 2) */
	freq: number;
	/** Häufigkeit des Wortes im Gesamtkorpus (Spalte 3) */
	corpusFreq: number;
	/** Relative Frequenz (Spalte 4) */
	relFreq: number;
	/** Weiterer Kennwert aus Sketch Engine (Spalte 5) */
	aux: number;
	/** logDice – Assoziationsmaß, Kernwert für die Visualisierung (Spalte 6) */
	logDice: number;
}

export interface CollocationsFile {
	/** Metadaten-Zeilen als Key-Value, z. B. { corpus: "czerofive.registry", query: "..." } */
	meta: Record<string, string>;
	rows: CollocationRow[];
}
