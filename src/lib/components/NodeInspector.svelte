<script lang="ts">
	import { graphStore } from '#lib/graph/graphStore.svelte.ts';

	const selectedRow = $derived(graphStore.rows.find((r) => r.word === graphStore.selectedWord));
	const isHub = $derived(
		graphStore.selectedWord !== null && graphStore.selectedWord === graphStore.lemma
	);

	function fmt(value: number, digits = 5): string {
		return Number.isFinite(value)
			? value.toLocaleString('en-US', { maximumFractionDigits: digits })
			: '–';
	}
</script>

<div class="flex flex-col gap-4">
	<h2 class="text-xs font-semibold tracking-wide text-slate-400 uppercase">Inspector</h2>

	{#if isHub}
		<div class="rounded-lg border border-amber-400/40 bg-amber-400/10 p-3">
			<p class="text-lg font-bold text-amber-300">{graphStore.lemma}</p>
			<p class="mt-1 text-xs text-slate-400">Hub node (query lemma)</p>
		</div>
		<dl class="space-y-1 text-sm">
			<div class="flex gap-2">
				<dt class="shrink-0 text-slate-500">Query:</dt>
				<dd class="break-all">{graphStore.meta['query'] ?? '–'}</dd>
			</div>
			<div class="flex gap-2">
				<dt class="shrink-0 text-slate-500">Concordance size:</dt>
				<dd>{graphStore.meta['concordance size'] ?? '–'}</dd>
			</div>
		</dl>
	{:else if selectedRow}
		<div class="rounded-lg border border-slate-700 bg-slate-900 p-3">
			<p class="text-lg font-bold text-slate-100">{selectedRow.word}</p>
			<p class="mt-1 text-xs text-slate-400">Collocate</p>
		</div>
		<dl class="space-y-1 text-sm">
			<div class="flex justify-between gap-2">
				<dt class="text-slate-500">logDice</dt>
				<dd class="font-mono">{fmt(selectedRow.logDice)}</dd>
			</div>
			<div class="flex justify-between gap-2">
				<dt class="text-slate-500">Frequency</dt>
				<dd class="font-mono">{fmt(selectedRow.freq, 0)}</dd>
			</div>
			<div class="flex justify-between gap-2">
				<dt class="text-slate-500">Corpus frequency</dt>
				<dd class="font-mono">{fmt(selectedRow.corpusFreq, 0)}</dd>
			</div>
			<div class="flex justify-between gap-2">
				<dt class="text-slate-500">rel. frequency</dt>
				<dd class="font-mono">{fmt(selectedRow.relFreq)}</dd>
			</div>
			<div class="flex justify-between gap-2">
				<dt class="text-slate-500">Column 5</dt>
				<dd class="font-mono">{fmt(selectedRow.aux)}</dd>
			</div>
		</dl>
	{:else}
		<p class="text-sm text-slate-500">
			Click a node to see its details. The yellow hub node in the center is the query lemma.
		</p>
	{/if}
</div>
