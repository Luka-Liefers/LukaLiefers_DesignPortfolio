<script lang="ts">
	import type { Snippet } from 'svelte';
	import Model3D from '$lib/Model3D.svelte';

	// An open folder filling the page: its 3D object in a narrow side column, then the folder.
	let { tone, tab, title, model, children }: {
		tone: string;
		tab: string | undefined;
		title: string;
		model: string;
		children: Snippet;
	} = $props();
</script>

<main class="folder-page">
	<div class="folder-side"><Model3D src={model} class="side-model" /></div>
	<article class="folder tone-{tone}">
		<header class="folder-head">
			<span class="folder-tab">{tab}</span>
			<div class="folder-band"><h1 class="folder-title font-akony">{title.toUpperCase()}</h1></div>
		</header>
		<div class="folder-body">{@render children()}</div>
	</article>
</main>
