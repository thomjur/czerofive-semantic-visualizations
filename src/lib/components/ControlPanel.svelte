<script lang="ts">
	import { graphStore } from '#lib/graph/graphStore.svelte.ts';
	import FileDropzone from './FileDropzone.svelte';

	const bounds = $derived(graphStore.logDiceBounds);
</script>

<div class="flex flex-col gap-6">
	<section>
		<h2 class="mb-2 text-xs font-semibold tracking-wide text-slate-400 uppercase">File</h2>
		<dl class="space-y-1 text-sm">
			{#each Object.entries(graphStore.meta) as [key, value] (key)}
				<div class="flex gap-2">
					<dt class="shrink-0 text-slate-500">{key}:</dt>
					<dd class="break-all">{value}</dd>
				</div>
			{/each}
		</dl>
		<p class="mt-2 text-sm text-slate-400">
			{graphStore.graph.count} of {graphStore.rows.length} collocations visible
		</p>
	</section>

	<section>
		<h2 class="mb-2 text-xs font-semibold tracking-wide text-slate-400 uppercase">Filter</h2>
		<div class="space-y-4">
			<label class="block text-sm">
				<span class="mb-1 flex justify-between">
					<span>logDice ≥ {graphStore.minLogDice.toFixed(1)}</span>
				</span>
				<input
					type="range"
					class="w-full accent-amber-400"
					min={bounds.min}
					max={bounds.max}
					step="0.1"
					bind:value={graphStore.minLogDice}
				/>
			</label>
			<label class="block text-sm">
				<span class="mb-1 flex justify-between">
					<span>Top {graphStore.topN} collocations</span>
				</span>
				<input
					type="range"
					class="w-full accent-amber-400"
					min="1"
					max={graphStore.rows.length}
					step="1"
					bind:value={graphStore.topN}
				/>
			</label>
			<label class="flex items-center gap-2 text-sm">
				<input type="checkbox" class="accent-amber-400" bind:checked={graphStore.showLabels} />
				Show word labels
			</label>
		</div>
	</section>

	<section class="flex flex-col gap-2">
		<h2 class="mb-2 text-xs font-semibold tracking-wide text-slate-400 uppercase">Actions</h2>
		<FileDropzone variant="button" />
		<button
			type="button"
			onclick={() => void graphStore.loadSample()}
			class="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200 transition hover:bg-slate-800"
		>
			Load sample data
		</button>
		<button
			type="button"
			onclick={() => graphStore.clear()}
			class="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
		>
			Reset
		</button>
	</section>
</div>
