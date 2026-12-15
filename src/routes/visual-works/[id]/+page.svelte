<script lang="ts">
	import Meta from '$lib/Meta.svelte';
	import { imagesOf } from '$lib/data/projects';

	let { data } = $props();
	const p = $derived(data.project);
	const images = $derived(imagesOf(p));
</script>

<Meta title="{p.title} | Luka Liefers" description={p.hook} path="/visual-works/{p.id}/" />

<main class="folder-page">
	<a href="/visual-works/" class="back-link">← See all works</a>

	<article class="folder tone-{p.tone}">
		<span class="folder-tab">{p.year}</span>
		<div class="folder-body">
			<h1 class="folder-title font-akony">{p.title.toUpperCase()}</h1>
			<div class="folder-intro">
				<p class="folder-subtitle">{p.subtitle}</p>
				<p class="folder-hook">{p.hook}</p>
				<dl class="project-facts">
					{#each p.facts as [label, value]}<div><dt>{label}</dt><dd>{value}</dd></div>{/each}
				</dl>
				<div class="folder-tags">
					{#each p.tags as tag}<span class="tag">{tag}</span>{/each}
				</div>
			</div>
			<div class="gallery" class:single={images.length === 1}>
				{#each images as src, i}
					<img {src} alt="{p.title}, image {i + 1} of {images.length}" loading={i < 2 ? 'eager' : 'lazy'} decoding="async" />
				{/each}
			</div>
		</div>
	</article>
</main>
