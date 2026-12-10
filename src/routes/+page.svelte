<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import ControlPanel from '#lib/components/ControlPanel.svelte';
	import ExportBar from '#lib/components/ExportBar.svelte';
	import FileDropzone from '#lib/components/FileDropzone.svelte';
	import GraphCanvas from '#lib/components/GraphCanvas.svelte';
	import NodeInspector from '#lib/components/NodeInspector.svelte';
	import { graphStore } from '#lib/graph/graphStore.svelte.ts';

	// ?sample lädt direkt die Beispieldaten (nützlich für Tests & geteilte Links)
	onMount(() => {
		if (new URLSearchParams(window.location.search).has('sample')) {
			void graphStore.loadSample();
		}
	});
</script>

<div class="flex h-dvh flex-col bg-slate-950 text-slate-100">
	<header class="flex items-center justify-between gap-4 border-b border-slate-800 px-4 py-2">
		<div class="min-w-0">
			<h1 class="text-lg font-semibold text-main-400">C05 Collocation Visualizer</h1>
			<p class="truncate text-xs text-slate-400">{graphStore.fileName ?? 'no file loaded'}</p>
		</div>
		<ExportBar />
	</header>

	{#if graphStore.error}
		<div class="border-b border-red-900 bg-red-950 px-4 py-2 text-sm text-red-200">
			Error: {graphStore.error}
		</div>
	{/if}

	{#if graphStore.items.length === 0}
		<main class="flex flex-1 items-center justify-center overflow-y-auto p-6">
			<FileDropzone variant="full" />
		</main>
	{:else}
		<div class="flex min-h-0 flex-1">
			<aside class="w-72 shrink-0 overflow-y-auto border-r border-slate-800 p-4">
				<ControlPanel />
			</aside>
			<main class="relative min-w-0 flex-1">
				<GraphCanvas />
				{#if graphStore.graph.count === 0}
					<div
						class="pointer-events-none absolute inset-x-0 top-4 mx-auto w-fit rounded-md bg-slate-900/90 px-4 py-2 text-sm text-slate-300"
					>
						No collocations match these filters – lower the {graphStore.activeMetric} threshold or raise
						Top-N.
					</div>
				{/if}
			</main>
			<aside class="w-72 shrink-0 overflow-y-auto border-l border-slate-800 p-4">
				<NodeInspector />
			</aside>
		</div>
	{/if}

	<footer class="border-t border-slate-800 px-4 py-2 text-center text-xs text-slate-500">
		<a href={resolve('/imprint')} class="transition hover:text-slate-300">Imprint</a>
	</footer>
</div>
