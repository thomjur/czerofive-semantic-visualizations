<script lang="ts">
	import { graphStore } from '#lib/graph/graphStore.svelte.ts';

	const selectedItem = $derived(graphStore.items.find((i) => i.word === graphStore.selectedWord));
	// Hub-Prüfung über die ID, nicht über das Wort – das Lemma kann auch als Kollokat vorkommen
	const isHub = $derived(graphStore.selectedId === 'hub');

	function fmt(value: number | undefined, digits = 5): string {
		return value !== undefined && Number.isFinite(value)
			? value.toLocaleString('en-US', { maximumFractionDigits: digits })
			: '–';
	}
</script>

<div class="flex flex-col gap-4">
	<h2 class="text-xs font-semibold tracking-wide text-slate-400 uppercase">Inspector</h2>

	{#if isHub}
		<div class="rounded-lg border border-main-400/40 bg-main-200/10 p-3">
			<p class="text-lg font-bold text-main-400">{graphStore.lemma}</p>
			<p class="mt-1 text-xs text-slate-400">Hub node (query lemma)</p>
		</div>
		<dl class="space-y-1 text-sm">
			<div class="flex gap-2">
				<dt class="shrink-0 text-slate-500">Query:</dt>
				<dd class="break-all">{graphStore.query || '–'}</dd>
			</div>
			<div class="flex gap-2">
				<dt class="shrink-0 text-slate-500">Concordance size:</dt>
				<dd>{graphStore.querySize ?? '–'}</dd>
			</div>
		</dl>
	{:else if selectedItem}
		<div class="rounded-lg border border-slate-700 bg-slate-900 p-3">
			<p class="text-lg font-bold text-slate-100">{selectedItem.word}</p>
			<p class="mt-1 text-xs text-slate-400">Collocate</p>
		</div>
		<dl class="space-y-1 text-sm">
			<div class="flex justify-between gap-2">
				<dt class="text-slate-500">Frequency</dt>
				<dd class="font-mono">{fmt(selectedItem.freq, 0)}</dd>
			</div>
			<div class="flex justify-between gap-2">
				<dt class="text-slate-500">Corpus frequency</dt>
				<dd class="font-mono">{fmt(selectedItem.corpusFreq, 0)}</dd>
			</div>
			{#each graphStore.metrics as metric (metric)}
				{@const active = metric === graphStore.activeMetric}
				<div class="flex justify-between gap-2">
					<dt class={active ? 'font-semibold text-main-400' : 'text-slate-500'}>
						{metric}{active ? ' ●' : ''}
					</dt>
					<dd class="font-mono {active ? 'text-main-400' : ''}">
						{fmt(selectedItem.scores[metric])}
					</dd>
				</div>
			{/each}
		</dl>
	{:else}
		<p class="text-sm text-slate-500">
			Click a node to see its details. The yellow hub node in the center is the query lemma.
		</p>
	{/if}
</div>
