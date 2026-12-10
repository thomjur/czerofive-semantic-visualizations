<script lang="ts">
	import { graphStore } from '#lib/graph/graphStore.svelte.ts';
	import { MAX_VISIBLE_COLLOCATES } from '#lib/graph/buildGraph.ts';
	import FileDropzone from './FileDropzone.svelte';

	const bounds = $derived(graphStore.metricBounds);
	const step = $derived(graphStore.sliderStep);
	const maxTopN = $derived(Math.min(MAX_VISIBLE_COLLOCATES, graphStore.items.length));

	const numberInputClass =
		'w-24 shrink-0 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-left text-sm text-slate-100';
</script>

<div class="flex flex-col gap-6">
	<section>
		<h2 class="mb-2 text-xs font-semibold tracking-wide text-slate-400 uppercase">Info</h2>
		<p class="mb-4 text-sm">
			The graph is rendered using <a
				href="https://js.cytoscape.org/"
				target="_blank"
				class="underline"
			>
				Cytoscape.js
			</a>
			and cytoscape's
			<a
				href="https://github.com/iVis-at-Bilkent/cytoscape.js-fcose"
				target="_blank"
				class="underline"
			>
				fcose
			</a>. The size of a node indicates the collocation frequency of the term (bigger means higher
			collocation frequency). The colors of the edge and the node represent the value of the metric
			(brighter means higher). The thickness of the edge also represents the value of the selected
			metric (higher value means thicker edge). Clicking on a node shows the exact numbers in the
			right sidebar.
		</p>
		<h2 class="mb-2 text-xs font-semibold tracking-wide text-slate-400 uppercase">Metadata</h2>
		<dl class="space-y-1 text-sm">
			{#if graphStore.query}
				<div class="flex gap-2">
					<dt class="shrink-0 text-slate-500">query:</dt>
					<dd class="break-all">{graphStore.query}</dd>
				</div>
			{/if}
			{#if graphStore.querySize}
				<div class="flex gap-2">
					<dt class="shrink-0 text-slate-500">concordance size:</dt>
					<dd>{graphStore.querySize}</dd>
				</div>
			{/if}
		</dl>
		<p class="mt-2 text-sm text-slate-400">
			{graphStore.graph.count} of {graphStore.items.length} collocations visible
		</p>
	</section>

	<section>
		<h2 class="mb-2 text-xs font-semibold tracking-wide text-slate-400 uppercase">Filter</h2>
		<div class="space-y-4">
			<label class="block text-sm">
				<span class="mb-1 block">Metric</span>
				<select
					class="w-full rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-sm text-slate-100"
					value={graphStore.activeMetric}
					onchange={(e) => graphStore.setMetric(e.currentTarget.value)}
				>
					{#each graphStore.metrics as metric (metric)}
						<option value={metric}>{metric}</option>
					{/each}
				</select>
			</label>
			<label class="block text-sm">
				<span class="mb-1 flex justify-between">
					<span>{graphStore.activeMetric} ≥ {graphStore.minScore.toFixed(2)}</span>
				</span>
				<span class="flex flex-col items-start gap-2">
					<input
						type="number"
						class={numberInputClass}
						min={bounds.min}
						max={bounds.max}
						{step}
						bind:value={graphStore.minScore}
					/>
					<input
						type="range"
						class="w-full accent-main-400"
						min={bounds.min}
						max={bounds.max}
						{step}
						bind:value={graphStore.minScore}
					/>
				</span>
			</label>
			<label class="block text-sm">
				<span class="mb-1 flex justify-between">
					<span>Top {graphStore.topN} collocations (max {maxTopN})</span>
				</span>
				<span class="flex flex-col items-start gap-2">
					<input
						type="number"
						class={numberInputClass}
						min="1"
						max={maxTopN}
						step="1"
						bind:value={graphStore.topN}
					/>
					<input
						type="range"
						class="w-full accent-main-400"
						min="1"
						max={maxTopN}
						step="1"
						bind:value={graphStore.topN}
					/>
				</span>
			</label>
			<label class="flex items-center gap-2 text-sm">
				<input
					type="checkbox"
					class="bg-main-400 accent-main-400"
					bind:checked={graphStore.showLabels}
				/>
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
