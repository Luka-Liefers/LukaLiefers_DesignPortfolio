<script lang="ts">
	import Meta from '$lib/Meta.svelte';
	import { fields, imagesOf } from '$lib/data/projects';
</script>

<Meta
	title="Luka Liefers | Visual Works"
	description="Selected work from my Communication & Multimedia Design studies and beyond."
	path="/visual-works/"
/>

<main class="works-page">
	<header class="works-head">
		<a href="/" class="back-link">← Back</a>
		<h1 class="font-akony">VISUAL <br />WORKS</h1>
		<p class="subtitle">Selected work from my Communication &amp; Multimedia Design studies and beyond.</p>
	</header>

	<nav class="folders" aria-label="Fields">
		{#each fields as p (p.id)}
			<a href="/visual-works/{p.id}/" class="folder tone-{p.tone}">
				<span class="folder-peek" aria-hidden="true">
					{#each p.projects.flatMap(imagesOf).slice(0, 3) as src}<img {src} alt="" loading="lazy" decoding="async" />{/each}
				</span>
				<span class="folder-tab">{p.projects.length} {p.projects.length === 1 ? 'project' : 'projects'}</span>
				<span class="folder-body"><span class="folder-title font-akony">{p.title.toUpperCase()}</span></span>
			</a>
		{/each}
	</nav>
</main>
