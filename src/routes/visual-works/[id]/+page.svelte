<script lang="ts">
	import Meta from '$lib/Meta.svelte';
	import Model3D from '$lib/Model3D.svelte';
	import { fields, imagesOf, yearOf } from '$lib/data/projects';

	let { data } = $props();
	const f = $derived(data.field);
	const next = $derived(fields[(fields.indexOf(f) + 1) % fields.length]);
</script>

<Meta
	title="{f.title} | Luka Liefers"
	description="{f.title} projects by Luka Liefers."
	path="/visual-works/{f.id}/"
/>

<!-- An open folder: the way back and its 3D object in a narrow side column, then every project in full, one below the other.
     It ends with an email address and the next folder. -->
<main class="folder-page">
	<div class="folder-side">
		<a href="/visual-works/" class="back-link">← All works</a>
		<Model3D src={f.model} class="side-model" />
	</div>
	<article class="folder tone-{f.pageTone}">
		<header>
			<span class="folder-tab">{yearOf(f)}</span>
			<div class="folder-band"><h1 class="folder-title font-akony">{f.title.toUpperCase()}</h1></div>
		</header>
		<div class="folder-body">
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
							<img
								{src} alt="{p.title}, image {i + 1} of {images.length}" style:aspect-ratio={p.ratios[i]}
								loading={n === 0 && i < 2 ? 'eager' : 'lazy'} decoding="async"
							/>
						{/each}
					</div>
				</section>
			{/each}
			<p class="folder-contact">Questions about this work? <a href="mailto:lukaliefers@icloud.com">lukaliefers@icloud.com</a></p>
		</div>
	</article>
	<a href="/visual-works/{next.id}/" class="folder next-folder tone-{next.tone}">
		<span class="folder-tab">Next folder</span>
		<span class="folder-body">
			<span class="folder-title font-akony">{next.title.toUpperCase()}</span>
			<span class="next-peek">
				{#each next.projects.flatMap(imagesOf).slice(0, 3) as src}<img {src} alt="" loading="lazy" decoding="async" />{/each}
			</span>
		</span>
	</a>
</main>
