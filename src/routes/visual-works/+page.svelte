<script lang="ts">
	import { onMount, tick } from 'svelte';
	import Meta from '$lib/Meta.svelte';
	import Carousel from '$lib/Carousel.svelte';
	import { projects, imagesOf } from '$lib/data/projects';

	// open: the expanded project (null when all are closed). shown: the last one opened, whose
	// slideshow stays in the viewer while its row closes.
	let open: string | null = $state(projects[0].id);
	let shown = $state(projects[0].id);
	// Desktop: the big viewer in the left column. Phones and tablets: inline under the project text.
	let wide = $state(true);

	function toggle(id: string) {
		open = open === id ? null : id;
		if (open) shown = open;
	}

	onMount(() => {
		const mq = matchMedia('(min-width: 901px)');
		const sync = () => (wide = mq.matches);
		sync();
		mq.addEventListener('change', sync);

		// Open the project named in the address (?project=photography), e.g. from a highlight card.
		const slug = new URLSearchParams(location.search).get('project');
		if (slug && slug !== projects[0].id && projects.some((p) => p.id === slug)) {
			open = shown = slug;
			tick().then(() =>
				document.querySelector(`[data-project="${slug}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
			);
		}
		return () => mq.removeEventListener('change', sync);
	});

	const current = $derived(projects.find((p) => p.id === shown)!);
</script>

<Meta
	title="Luka Liefers | Visual Works"
	description="Selected work from my Communication & Multimedia Design studies and beyond."
	path="/visual-works/"
/>

<main class="projects-page">
	<div class="left-section">
		<div class="title-area">
			<a href="/" class="back-link">← Back</a>
			<h1 class="font-akony">VISUAL <br />WORKS</h1>
			<p class="subtitle">Selected work from my Communication &amp; Multimedia Design studies and beyond.</p>
		</div>
		<div class="image-area">
			{#if wide}
				{#key shown}<Carousel images={imagesOf(current)} alt={current.title} />{/key}
			{/if}
		</div>
	</div>

	<div class="right-section">
		<div class="project-list">
			{#each projects as p (p.id)}
				<div class="project-bar" class:expanded={open === p.id} data-project={p.id}>
					<button class="project-bar-header" type="button" aria-expanded={open === p.id} onclick={() => toggle(p.id)}>
						<span class="project-title font-akony">{p.title.toUpperCase()}</span>
						<span class="project-year">{p.year}</span>
					</button>
					<div class="project-details-wrapper" class:open={open === p.id}>
						<div class="project-details">
							<div class="project-text">
								<p class="project-subtitle">{p.subtitle}</p>
								<p class="project-description">{p.hook}</p>
								<dl class="project-facts">
									{#each p.facts as [label, value]}<div><dt>{label}</dt><dd>{value}</dd></div>{/each}
								</dl>
								<div class="project-tags-expanded">
									{#each p.tags as tag}<span class="tag">{tag}</span>{/each}
								</div>
							</div>
							<div class="project-carousel">
								{#if !wide && shown === p.id}<Carousel images={imagesOf(p)} alt={p.title} />{/if}
							</div>
						</div>
					</div>
				</div>
			{/each}
		</div>
	</div>
</main>
