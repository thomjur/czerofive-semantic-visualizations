<script lang="ts">
	import { graphStore } from '#lib/graph/graphStore.svelte.ts';
	import { exportJson, exportPng, exportSvg } from '#lib/export/exporters.ts';
	import type cytoscape from 'cytoscape';

	const baseName = $derived(
		(graphStore.fileName ?? 'collocations')
			.replace(/\s*\(sample\)$/i, '')
			.replace(/\.(csv|xml)$/i, '')
	);
	const disabled = $derived(!graphStore.cy || graphStore.graph.count === 0);

	function run(fn: (cy: cytoscape.Core, base: string) => void): void {
		try {
			graphStore.error = null;
			const cy = graphStore.cy;
			if (cy) fn(cy, baseName);
		} catch (e) {
			graphStore.error = e instanceof Error ? e.message : String(e);
		}
	}

	const buttonClass =
		'rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40';
</script>

<div class="flex items-center gap-2">
	<span class="mr-1 text-xs tracking-wide text-slate-500 uppercase">Export</span>
	<button type="button" class={buttonClass} {disabled} onclick={() => run(exportPng)}>PNG</button>
	<button type="button" class={buttonClass} {disabled} onclick={() => run(exportSvg)}>SVG</button>
	<button type="button" class={buttonClass} {disabled} onclick={() => run(exportJson)}>JSON</button>
</div>
