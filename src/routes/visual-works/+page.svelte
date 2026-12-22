<script lang="ts">
	import Meta from '$lib/Meta.svelte';
	import { fields, imagesOf, yearOf } from '$lib/data/projects';

	// One slide per project: its main image (1.webp) in the upper row, its second one, if it has one, in the lower.
	const slidesOf = (image: number) =>
		fields.flatMap((f) =>
			f.projects.map((p, n) => {
				const i = Math.min(image, p.ratios.length - 1);
				return { src: imagesOf(p)[i], ratio: p.ratios[i], field: f.id, href: `/visual-works/${f.id}/${n ? '#' + p.id : ''}` };
			})
		);
	const rows = [slidesOf(0), slidesOf(1).reverse()];

	// The field being pointed at, by its folder or by one of its images.
	let active: string | null = $state(null);
	let paused = $state(false);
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
		<button type="button" class="pause" aria-label="{paused ? 'Play' : 'Pause'} the moving images" onclick={() => (paused = !paused)}>
			<svg viewBox="0 0 12 12" aria-hidden="true"><path d={paused ? 'M2 0v12l9-6z' : 'M1 0h3.5v12H1zM7.5 0H11v12H7.5z'} /></svg>
			{paused ? 'Play' : 'Pause'}
		</button>
	</header>

	<!-- The work drifts past in two rows; four rounds each, so the loops have no seam and fill wide screens.
	     Screen readers and keyboards use the folders. -->
	<div class="carousels" class:paused aria-hidden="true">
		{#each rows as slides}
			<div class="carousel" tabindex="-1">
				<div class="carousel-track">
					{#each { length: 4 }}
						{#each slides as s}
							<a
								href={s.href} tabindex="-1" class="slide" class:dim={active && active !== s.field} style:aspect-ratio={s.ratio}
								onpointerenter={point(s.field)} onpointerleave={point(null)}
							>
								<img src={s.src} alt="" decoding="async" draggable="false" />
							</a>
						{/each}
					{/each}
				</div>
			</div>
		{/each}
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
				<span class="folder-body"><span class="folder-title font-akony">{f.title.toUpperCase()}</span></span>
			</a>
		{/each}
	</nav>
</main>
