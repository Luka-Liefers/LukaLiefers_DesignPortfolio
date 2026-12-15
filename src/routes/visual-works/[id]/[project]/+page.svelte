<script lang="ts">
	import Meta from '$lib/Meta.svelte';
	import FolderPage from '$lib/FolderPage.svelte';
	import { imagesOf } from '$lib/data/projects';

	let { data } = $props();
	const f = $derived(data.field);
	const p = $derived(data.project);
	const images = $derived(imagesOf(p));
</script>

<Meta title="{p.title} | Luka Liefers" description={p.hook} path="/visual-works/{f.id}/{p.id}/" />

<FolderPage back="/visual-works/{f.id}/" backLabel={f.title} tone={f.tone} tab={p.year} title={p.title} small model={f.model}>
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
</FolderPage>
