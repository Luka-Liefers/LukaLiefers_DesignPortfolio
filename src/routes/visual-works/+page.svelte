<script lang="ts">
	import Meta from '$lib/Meta.svelte';
	import { fields, imagesOf, yearOf } from '$lib/data/projects';

	// Every image of every project, the fields mixed evenly so nine photos don't pass in a row.
	const slides = fields
		.flatMap((f) => {
			const all = f.projects.flatMap((p, n) =>
				imagesOf(p).map((src, i) => ({ src, ratio: p.ratios[i], field: f.id, href: `/visual-works/${f.id}/${n ? '#' + p.id : ''}` }))
			);
			return all.map((s, i) => ({ ...s, at: (i + 0.5) / all.length }));
		})
		.sort((a, b) => a.at - b.at);

	// The field being pointed at, by its folder or by one of its images.
	let active: string | null = $state(null);
	// Mouse only: a finger scrolling past would make the images flicker.
	const point = (id: string | null) => (e: PointerEvent) => {
		if (e.pointerType === 'mouse') active = id;
	};
</script>

<Meta
	title="Luka Liefers | Visual Works"
	description="Selected work from my Communication & Multimedia Design studies and beyond."
	path="/visual-works/"
/>

<main class="works-page">
	<header class="works-head">
		<h1 class="font-akony">VISUAL WORKS</h1>
		<p class="subtitle">Selected work from my Communication &amp; Multimedia Design studies and beyond.</p>
	</header>

	<!-- The work drifts past, twice in a row so the loop has no seam. Screen readers and keyboards use the folders. -->
	<div class="carousel" aria-hidden="true">
		<div class="carousel-track">
			{#each [0, 1] as copy}
				{#each slides as s, i}
					<a
						href={s.href} tabindex="-1" class="slide" class:dim={active && active !== s.field} style:aspect-ratio={s.ratio}
						onpointerenter={point(s.field)} onpointerleave={point(null)}
					>
						<img src={s.src} alt="" loading={copy === 0 && i < 5 ? 'eager' : 'lazy'} decoding="async" draggable="false" />
					</a>
				{/each}
			{/each}
		</div>
	</div>

	<nav class="folders" aria-label="Fields">
		{#each fields as f (f.id)}
			<a
				href="/visual-works/{f.id}/" class="folder tone-{f.tone}" class:lifted={active === f.id}
				onpointerenter={point(f.id)} onpointerleave={point(null)}
			>
				<span class="folder-peek" aria-hidden="true">
					{#each f.projects.flatMap(imagesOf).slice(0, 3) as src}<img {src} alt="" loading="lazy" decoding="async" />{/each}
				</span>
				<span class="folder-tab">{yearOf(f)}</span>
				<span class="folder-body">
					<span class="folder-title font-akony">{f.title.toUpperCase()}</span>
					<span class="folder-projects">{f.projects.map((p) => p.title).join(', ')}</span>
				</span>
			</a>
		{/each}
	</nav>
</main>
