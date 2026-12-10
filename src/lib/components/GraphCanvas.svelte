<script lang="ts">
	import { onMount } from 'svelte';
	import cytoscape from 'cytoscape';
	import fcose from 'cytoscape-fcose';
	import cytoscapeSvg from 'cytoscape-svg';
	import { graphStore } from '#lib/graph/graphStore.svelte.ts';

	cytoscape.use(fcose);
	cytoscape.use(cytoscapeSvg);

	let container: HTMLDivElement;
	let cy = $state<cytoscape.Core>();

	const stylesheet: cytoscape.StylesheetJson = [
		{
			selector: 'node',
			style: {
				label: 'data(label)',
				'background-color': 'data(color)',
				width: 'data(size)',
				height: 'data(size)',
				color: '#e2e8f0',
				'font-size': 11,
				'text-valign': 'bottom',
				'text-margin-y': 5
			}
		},
		{
			selector: 'node.hub',
			style: {
				'background-color': 'data(color)',
				color: '#1e293b',
				'font-size': 14,
				'font-weight': 700,
				'text-valign': 'center',
				'text-halign': 'center',
				'text-margin-y': 0,
				width: 72,
				height: 72
			}
		},
		{
			selector: 'edge',
			style: {
				width: 'data(width)',
				'line-color': 'data(color)',
				opacity: 0.75,
				'curve-style': 'straight'
			}
		},
		{
			selector: ':selected',
			style: {
				'border-width': 3,
				'border-color': '#f8fafc',
				'line-color': '#f8fafc'
			}
		}
	];

	onMount(() => {
		cy = cytoscape({
			container,
			elements: [],
			style: stylesheet,
			wheelSensitivity: 1.2,
			minZoom: 0.1,
			maxZoom: 4
		});
		graphStore.cy = cy;

		cy.on('tap', 'node', (evt) => {
			const node = evt.target as cytoscape.NodeSingular;
			cy?.elements().unselect();
			node.select();
			// Selektion läuft über die eindeutige ID – ein Kollokat kann denselben Text wie das Lemma haben
			graphStore.selectedId = node.id();
			graphStore.selectedWord = (node.data('word') as string) ?? null;
		});
		cy.on('tap', (evt) => {
			if (evt.target === cy) {
				cy?.elements().unselect();
				graphStore.selectedId = null;
				graphStore.selectedWord = null;
			}
		});

		return () => {
			cy?.destroy();
			graphStore.cy = null;
			cy = undefined;
		};
	});

	// Graph neu aufbauen, sobald sich Daten oder Filter ändern
	$effect(() => {
		const c = cy;
		if (!c) return;
		const { elements } = graphStore.graph;
		c.elements().remove();
		c.add(elements);
		c.layout({
			name: 'fcose',
			animate: true,
			animationDuration: 600,
			randomize: true,
			idealEdgeLength: 140,
			nodeRepulsion: 5000,
			gravity: 0.4
		} as cytoscape.LayoutOptions).run();
		c.fit(undefined, 40);
		graphStore.selectedId = null;
		graphStore.selectedWord = null;
	});

	// Labels an/aus ohne Layout-Neuberechnung
	$effect(() => {
		const c = cy;
		if (!c) return;
		c.style()
			.selector('node')
			.style('label', graphStore.showLabels ? 'data(label)' : '')
			.update();
	});

	// Selektion aus dem Store (z. B. Klick im Inspector) übernehmen – über die Knoten-ID
	$effect(() => {
		const c = cy;
		if (!c) return;
		c.elements().unselect();
		const id = graphStore.selectedId;
		if (id) {
			c.elements()
				.filter((el) => el.id() === id)
				.select();
		}
	});
</script>

<div bind:this={container} class="h-full w-full"></div>
