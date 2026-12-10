/**
 * Datentypen für den XML-Export aus No Sketch Engine (Collocations-Ansicht).
 *
 * Aufbau (siehe static/samples/collocations.xml):
 *   <export>
 *     <header><corpus/> <subcorpus/> <query><subquery size="...">...</subquery></query></header>
 *     <collocations>
 *       <item>
 *         <str/> <freq/> <collfreq/>
 *         <score type="MI"/> <score type="logDice"/> ...   <!-- variable Anzahl Metriken -->
 *       </item>
 *     </collocations>
 *   </export>
 */

export interface CollocationItem {
	/** Das Kollokat (<str>) */
	word: string;
	/** Häufigkeit der Kollokation (<freq>) */
	freq: number;
	/** Häufigkeit des Wortes im Gesamtkorpus (<collfreq>) */
	corpusFreq: number;
	/** Alle Assoziationsmetriken, Key = type-Attribut von <score>, z. B. { logDice: 11.23, MI: 5.15 } */
	scores: Record<string, number>;
}

export interface CollocationsXmlFile {
	/** Header-Felder als Key-Value (corpus, subcorpus, ...) */
	meta: Record<string, string>;
	/** Text des (ersten) Subquery, z. B. [word="ohrmazd" | lemma="ohrmazd"] */
	query: string;
	/** size-Attribut des Subquery (Concordance-Größe) */
	querySize: string | null;
	items: CollocationItem[];
	/** Alle gefundenen Metrik-Namen (score type), in Reihenfolge des Auftretens */
	metrics: string[];
}
