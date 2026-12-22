<script lang="ts">
	import Meta from '$lib/Meta.svelte';
	import { fields, imagesOf, smallOf, srcsetOf, yearOf } from '$lib/data/projects';

	// One slide per project: its main image (1.webp) in the upper row, its second one in the lower.
	// Projects with a single image are in the upper row only.
	const slidesOf = (i: number) =>
		fields.flatMap((f) =>
			f.projects
				.map((p, n) => ({ src: imagesOf(p)[i], ratio: p.ratios[i], field: f.id, href: `/visual-works/${f.id}/${n ? '#' + p.id : ''}` }))
				.filter((s) => s.src)
		);
	const rows = [slidesOf(0), slidesOf(1).reverse()];
	// One round takes longer the wider its images are, so both rows drift at the same speed.
	const roundOf = (slides: { ratio: number }[]) => slides.reduce((sum, s) => sum + s.ratio, 0) * 9.5;

	// The field being pointed at, by its folder or by one of its images.
	let active: string | null = $state(null);
	// Mouse only: a finger scrolling past would make the images flicker.
	const point = (id: string | null) => (e: PointerEvent) => {
		if (e.pointerType === 'mouse') active = id;
	};
	// Under the mouse the rows slow down. Done on the running animation: a new CSS duration would make them jump.
	const speed = (rate: number) => (e: PointerEvent & { currentTarget: HTMLElement }) => {
		if (e.pointerType !== 'mouse') return;
		for (const track of e.currentTarget.querySelectorAll('.carousel-track'))
			for (const a of track.getAnimations()) a.updatePlaybackRate(rate);
	};
</script>

<Meta
	title="Visual Works | Luka Liefers"
	description="Selected work by Luka Liefers: illustration, photography, 3D modeling and branding, from Communication & Multimedia Design studies and beyond."
	path="/visual-works/"
/>

<main class="works-page">
	<header class="works-head">
		<h1 class="font-akony">VISUAL WORKS</h1>
		<p class="subtitle">Selected work from my Communication &amp; Multimedia Design studies and beyond.</p>
	</header>

	<!-- The work drifts past in two rows; four rounds each, so the loops have no seam and fill wide screens.
	     Screen readers and keyboards use the folders. -->
	<div class="carousels" aria-hidden="true" onpointerenter={speed(0.2)} onpointerleave={speed(1)}>
		{#each rows as slides}
			<div class="carousel" tabindex="-1">
				<div class="carousel-track" style:animation-duration="{roundOf(slides)}s">
					{#each { length: 4 }}
						{#each slides as s}
							<a
								href={s.href} tabindex="-1" class="slide" class:dim={active && active !== s.field} style:aspect-ratio={s.ratio}
								onpointerenter={point(s.field)} onpointerleave={point(null)}
							>
								<!-- A slide is at most a quarter of the window high (see .carousel), on phones just under half its width. -->
								<img
									src={s.src} srcset={srcsetOf(s.src)} sizes="(max-width: 900px) {Math.round(45 * s.ratio)}vw, {Math.round(25 * s.ratio)}vw"
									alt="" decoding="async" draggable="false"
								/>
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
					{#each f.projects.flatMap(imagesOf).slice(0, 3) as src}<img src={smallOf(src)} alt="" loading="lazy" decoding="async" />{/each}
				</span>
				<span class="folder-tab">{yearOf(f)}</span>
				<span class="folder-body"><span class="folder-title font-akony">{f.title.toUpperCase()}</span></span>
			</a>
		{/each}
	</nav>
</main>
