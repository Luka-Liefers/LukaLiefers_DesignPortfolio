<script lang="ts">
	import type { Snippet } from 'svelte';
	import Model3D from '$lib/Model3D.svelte';

	// An open folder filling the page: a narrow side column with the back link, then the folder.
	let {
		back,
		backLabel,
		tone,
		tab,
		title,
		small = false,
		model,
		head,
		children
	}: {
		back: string;
		backLabel: string;
		tone: string;
		tab: string | undefined;
		title: string;
		small?: boolean;
		model?: string;
		head?: Snippet;
		children: Snippet;
	} = $props();
</script>

<main class="folder-page">
	<div class="folder-side">
		<a href={back} class="back-link">← {backLabel}</a>
		{#if model}<Model3D src={model} class="side-model" />{/if}
	</div>
	<article class="folder tone-{tone}">
		<header class="folder-head">
			<span class="folder-tab">{tab}</span>
			<div class="folder-band">
				<h1 class="folder-title font-akony" class:small>{title.toUpperCase()}</h1>
				{@render head?.()}
			</div>
		</header>
		<div class="folder-body">{@render children()}</div>
	</article>
</main>
