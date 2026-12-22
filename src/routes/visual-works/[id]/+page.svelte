<script lang="ts">
	import { beforeNavigate } from '$app/navigation';
	import Meta from '$lib/Meta.svelte';
	import Model3D from '$lib/Model3D.svelte';
	import { fields, imagesOf, srcsetOf, yearOf } from '$lib/data/projects';

	let { data } = $props();
	const f = $derived(data.field);
	const next = $derived(fields[(fields.indexOf(f) + 1) % fields.length]);
	const peek = $derived(next.projects.flatMap(imagesOf).slice(0, 3));

	// The image shown large. The browser's own dialog handles Escape and keyboard focus.
	let dialog: HTMLDialogElement;
	let large = $state({ src: '', alt: '' });
	const enlarge = (src: string, alt: string) => {
		large = { src, alt };
		dialog.showModal();
	};
	beforeNavigate(() => dialog.close());
</script>

<Meta
	title="{f.title} | Luka Liefers"
	description="{f.title} by Luka Liefers. {f.projects.map((p) => `${p.title}: ${p.subtitle}`).join('. ')}."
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
				<section class="project" class:beside={images.length === 1 && p.ratios[0] < 1} id={p.id}>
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
							<button type="button" aria-label="Enlarge: {p.alts[i]}" onclick={() => enlarge(src, p.alts[i])}>
								<img {src} alt={p.alts[i]} style:aspect-ratio={p.ratios[i]} loading={n === 0 && i < 2 ? 'eager' : 'lazy'} decoding="async" />
							</button>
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
				{#each peek as src}<img {src} srcset={srcsetOf(src)} sizes="{Math.round(100 / peek.length)}vw" alt="" loading="lazy" decoding="async" />{/each}
			</span>
		</span>
	</a>
	<!-- A click anywhere closes it. -->
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
	<dialog class="lightbox" bind:this={dialog} onclick={() => dialog.close()} onclose={() => (large = { src: '', alt: '' })} aria-label="Enlarged image">
		<button type="button" class="lightbox-close">Close</button>
		<!-- On phones it is wider than the screen: start in the middle. -->
		<img src={large.src || undefined} alt={large.alt} onload={() => (dialog.scrollLeft = (dialog.scrollWidth - dialog.clientWidth) / 2)} />
	</dialog>
</main>
