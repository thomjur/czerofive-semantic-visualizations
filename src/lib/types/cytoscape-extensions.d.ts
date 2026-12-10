// cytoscape-fcose und cytoscape-svg liefern keine eigenen TypeScript-Typen.
// Beide sind klassische Cytoscape-Extensions (Registrierung via cytoscape.use()).
declare module 'cytoscape-fcose' {
	import type { Ext } from 'cytoscape';
	const ext: Ext;
	export default ext;
}

declare module 'cytoscape-svg' {
	import type { Ext } from 'cytoscape';
	const ext: Ext;
	export default ext;
}
