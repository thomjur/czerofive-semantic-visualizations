import type cytoscape from 'cytoscape';

/**
 * Alle Exporte laufen komplett im Browser – die Cytoscape-Instanz liefert
 * PNG (eingebaut), SVG (über cytoscape-svg) und JSON (eingebaut).
 */

export function exportPng(cy: cytoscape.Core, baseName: string): void {
	const blob = cy.png({ output: 'blob', full: true, scale: 2, bg: 'transparent' });
	download(blob, `${baseName}.png`);
}

export function exportSvg(cy: cytoscape.Core, baseName: string): void {
	// cy.svg() kommt von der cytoscape-svg-Extension (hat keine eigenen Typen)
	const svg = cy as unknown as { svg: (opts: Record<string, unknown>) => string };
	// Label-Farbe fürs SVG vorübergehend schwarz – das Dark-Theme-Label (#e2e8f0)
	// wäre auf hellem/transparentem Hintergrund nicht lesbar. Danach wiederherstellen.
	cy.style().selector('node').style('color', '#000000').update();
	let text: string;
	try {
		text = svg.svg({ full: true, scale: 2, bg: 'transparent' });
	} finally {
		cy.style().selector('node').style('color', '#e2e8f0').update();
	}
	download(new Blob([text], { type: 'image/svg+xml;charset=utf-8' }), `${baseName}.svg`);
}

export function exportJson(cy: cytoscape.Core, baseName: string): void {
	const data = { exportedAt: new Date().toISOString(), ...cy.json() };
	download(
		new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
		`${baseName}.json`
	);
}

function download(blob: Blob, filename: string): void {
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}
