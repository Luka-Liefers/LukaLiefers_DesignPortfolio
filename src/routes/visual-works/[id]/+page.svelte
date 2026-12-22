<script lang="ts">
	import Meta from '$lib/Meta.svelte';
	import FolderPage from '$lib/FolderPage.svelte';
	import { imagesOf, yearOf } from '$lib/data/projects';

	let { data } = $props();
	const f = $derived(data.field);
</script>

<Meta
	title="{f.title} | Luka Liefers"
	description="{f.title} projects by Luka Liefers."
	path="/visual-works/{f.id}/"
/>

<!-- Every project of the field in full, one below the other. -->
<FolderPage tone={f.tone} tab={yearOf(f)} title={f.title} model={f.model}>
	{#each f.projects as p, n (p.id)}
		{@const images = imagesOf(p)}
		<section class="project" id={p.id}>
			<div class="project-intro">
				<div>
					<h2>{p.title}</h2>
					<p class="project-subtitle">{p.subtitle}</p>
					<p class="project-hook">{p.hook}</p>
					<div class="folder-tags">
						{#each p.tags as tag}<span class="tag">{tag}</span>{/each}
					</div>
				</div>
				<dl class="project-facts">
					{#each [['Year', p.year], ...p.facts] as [label, value]}<div><dt>{label}</dt><dd>{value}</dd></div>{/each}
				</dl>
			</div>
			<div class="gallery" class:single={images.length === 1}>
				{#each images as src, i}
					<img {src} alt="{p.title}, image {i + 1} of {images.length}" loading={n === 0 && i < 2 ? 'eager' : 'lazy'} decoding="async" />
				{/each}
			</div>
		</section>
	{/each}
</FolderPage>
