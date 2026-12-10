<script lang="ts">
	import { graphStore } from '#lib/graph/graphStore.svelte.ts';

	let { variant = 'full' }: { variant?: 'full' | 'button' } = $props();

	let input: HTMLInputElement;
	let dragging = $state(false);

	function onFiles(files: FileList | null): void {
		const file = files?.[0];
		if (file) void graphStore.loadFile(file);
	}
</script>

<input
	bind:this={input}
	type="file"
	accept=".xml,text/xml,application/xml"
	class="hidden"
	onchange={(e) => onFiles(e.currentTarget.files)}
/>

{#if variant === 'button'}
	<button
		type="button"
		onclick={() => input.click()}
		class="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
	>
		Load another XML …
	</button>
{:else}
	<div
		role="button"
		tabindex="0"
		class="flex w-full max-w-xl cursor-pointer flex-col items-center gap-4 rounded-xl border-2 border-dashed px-8 py-16 text-center transition {dragging
			? 'border-amber-400 bg-slate-900'
			: 'border-slate-700 bg-slate-900/50 hover:border-slate-500'}"
		ondragover={(e) => {
			e.preventDefault();
			dragging = true;
		}}
		ondragleave={() => (dragging = false)}
		ondrop={(e) => {
			e.preventDefault();
			dragging = false;
			onFiles(e.dataTransfer?.files ?? null);
		}}
		onclick={() => input.click()}
		onkeydown={(e) => {
			if (e.key === 'Enter' || e.key === ' ') input.click();
		}}
	>
		<p class="text-2xl">📄</p>
		<p class="text-lg font-semibold">Drop a collocations XML here</p>
		<p class="text-sm text-slate-400">
			or click to pick a file – a collocations export (XML) from No Sketch Engine. Everything stays
			local in your browser.
		</p>
		<button
			type="button"
			onclick={(e) => {
				e.stopPropagation();
				void graphStore.loadSample();
			}}
			class="mt-2 rounded-md bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
		>
			Load sample data (ohrmazd)
		</button>
	</div>
{/if}
