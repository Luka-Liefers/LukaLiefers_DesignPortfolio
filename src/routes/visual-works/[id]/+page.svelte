<script lang="ts">
	import { tick } from 'svelte';
	import { beforeNavigate } from '$app/navigation';
	import Meta from '$lib/Meta.svelte';
	import Model3D from '$lib/Model3D.svelte';
	import { fields, imagesOf, peekOf, printOf, smallOf, srcsetOf, yearOf, type Project } from '$lib/data/projects';

	let { data } = $props();
	const f = $derived(data.field);
	const next = $derived(fields[(fields.indexOf(f) + 1) % fields.length]);
	const peek = $derived(peekOf(next));

	// The image shown large. The browser's own dialog handles Escape and keyboard focus.
	let dialog: HTMLDialogElement;
	let big: HTMLImageElement;
	let large: { p: Project; i: number } | undefined = $state();
	const count = $derived(large?.p.ratios.length ?? 0);
	const thumb = () => (large ? document.querySelectorAll<HTMLElement>(`#${CSS.escape(large.p.id)} .gallery img`)[large.i] : undefined);

	// The small image grows into the large one, and shrinks back into its place on closing.
	const zoom = async (change: () => void, from?: HTMLElement, to?: () => HTMLElement | undefined) => {
		if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return change();
		from?.classList.add('zoomed');
		await document.startViewTransition(async () => {
			from?.classList.remove('zoomed');
			change();
			await tick();
			to?.()?.classList.add('zoomed');
			await big.decode().catch(() => {});
		}).finished;
		document.querySelectorAll('.zoomed').forEach((e) => e.classList.remove('zoomed'));
	};
	// On phones it is wider than the screen: start in the middle.
	const centre = () => (dialog.scrollLeft = (dialog.scrollWidth - dialog.clientWidth) / 2);
	const enlarge = async (p: Project, i: number) => {
		large = { p, i };
		await tick();
		zoom(() => { dialog.showModal(); centre(); }, thumb(), () => big);
	};
	const shrink = () => {
		const t = thumb();
		t?.scrollIntoView({ block: 'nearest' }); // after leafing through, its place may be off screen
		zoom(() => dialog.close(), big, () => t);
	};
	const leaf = async (by: number) => {
		if (large) large.i = (large.i + by + count) % count;
		await tick();
		centre();
	};
	const keys = (e: KeyboardEvent) => {
		if (e.key === 'ArrowRight') leaf(1);
		else if (e.key === 'ArrowLeft') leaf(-1);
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
	<article class="folder tone-{f.pageTone}" style:--go="folder-{f.id}">
		<header>
			<span class="folder-tab">{yearOf(f)}</span>
			<div class="folder-band"><h1 class="folder-title font-akony"><span style:--go="title-{f.id}">{f.title.toUpperCase()}</span></h1></div>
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
							<button type="button" aria-label="Enlarge: {p.alts[i]}" onclick={() => enlarge(p, i)}>
								<!-- The first ones travel here from the last page: its small copy is there while the sharp one loads. -->
								<img
									{src} alt={p.alts[i]} style:aspect-ratio={p.ratios[i]}
									class:print={n === 0 && i < 3} style:--go={printOf(p, i)} style:background-image={n === 0 && i < 3 ? `url(${smallOf(src)})` : undefined}
								 loading={n === 0 && i < 2 ? 'eager' : 'lazy'} decoding="async" />
							</button>
						{/each}
					</div>
				</section>
			{/each}
			<p class="folder-contact">Questions about this work? <a href="mailto:lukaliefers@icloud.com">lukaliefers@icloud.com</a></p>
		</div>
	</article>
	<a href="/visual-works/{next.id}/" class="folder next-folder tone-{next.tone}" style:--go="folder-{next.id}">
		<span class="folder-tab">Next folder</span>
		<span class="folder-body">
			<span class="folder-title font-akony"><span style:--go="title-{next.id}">{next.title.toUpperCase()}</span></span>
			<span class="next-peek">
				{#each peek as { src, print }}<img {src} style:--go={print} srcset={srcsetOf(src)} sizes="{Math.round(100 / peek.length)}vw" alt="" loading="lazy" decoding="async" />{/each}
			</span>
		</span>
	</a>
	<!-- A click anywhere closes it; the arrow keys and buttons leaf through the project. -->
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
	<dialog
		class="lightbox" bind:this={dialog} aria-label="Enlarged image" onclick={shrink} onkeydown={keys}
		oncancel={(e) => { e.preventDefault(); shrink(); }} onclose={() => (large = undefined)}
	>
		<button type="button" class="lightbox-close">Close</button>
		<img
			bind:this={big} src={large && imagesOf(large.p)[large.i]} alt={large?.p.alts[large.i] ?? ''} style:--ratio={large?.p.ratios[large.i]}
		/>
		{#if large && count > 1}
			<div class="lightbox-leaf">
				<button type="button" aria-label="Previous image" onclick={(e) => { e.stopPropagation(); leaf(-1); }}>←</button>
				<span aria-live="polite">{large.i + 1} / {count}</span>
				<button type="button" aria-label="Next image" onclick={(e) => { e.stopPropagation(); leaf(1); }}>→</button>
			</div>
		{/if}
	</dialog>
</main>
