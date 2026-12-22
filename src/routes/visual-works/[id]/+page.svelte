<script lang="ts">
	import { tick } from 'svelte';
	import { beforeNavigate } from '$app/navigation';
	import Meta from '$lib/Meta.svelte';
	import Model3D from '$lib/Model3D.svelte';
	import { columnsOf, fields, imagesOf, peekOf, printOf, smallOf, srcsetOf, type Project } from '$lib/data/projects';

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
	// The browser's Back button closes the large image first.
	beforeNavigate(({ type, cancel }) => {
		if (dialog.open && type === 'popstate') {
			cancel();
			shrink();
		} else dialog.close();
	});
</script>

<Meta
	title="{f.title} | Luka Liefers"
	description="{f.title} by Luka Liefers. {f.projects.map((p) => `${p.title}: ${p.subtitle}`).join('. ')}."
	path="/visual-works/{f.id}/"
/>

<!-- An open folder: its 3D object in a narrow side column, the way back on its tab, then every project in full, one below the other.
     It ends with an invitation to get in touch and the next folder. -->
<main class="folder-page">
	<div class="folder-side">
		<Model3D src={f.model} class="side-model" />
	</div>
	<article class="folder tone-{f.pageTone}">
		<header>
			<a href="/visual-works/" class="folder-tab back-link"><span>← All works</span></a>
			<div class="folder-band"><h1 class="folder-title font-akony"><span>{f.title.toUpperCase()}</span></h1></div>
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
						{#each columnsOf(p) as column}
							<div class="gallery-column">
								{#each column as i}
									<button type="button" aria-label="Enlarge: {p.alts[i]}" onclick={() => enlarge(p, i)}>
										<!-- The first ones are on screen at once: the small copy is there while the sharp one loads. -->
										<img
											src={images[i]} alt={p.alts[i]} style:aspect-ratio={p.ratios[i]}
											data-print={printOf(p, i)} style:background-image={n === 0 && i < 3 ? `url(${smallOf(images[i])})` : undefined}
											loading={n === 0 && i < 2 ? 'eager' : 'lazy'} decoding="async" />
									</button>
								{/each}
							</div>
						{/each}
					</div>
				</section>
			{/each}
			<div class="folder-contact">
				<h2>{f.invite}</h2>
				<p>Send me your idea, however rough, or just come say hi.</p>
				<p class="folder-links"><a href="mailto:lukaliefers@icloud.com">lukaliefers@icloud.com</a> <a href="https://www.instagram.com/lukaliefers/" target="_blank" rel="noopener">Instagram</a></p>
			</div>
		</div>
	</article>
	<a href="/visual-works/{next.id}/" class="folder next-folder tone-{next.tone}">
		<span class="folder-tab">Next folder</span>
		<span class="folder-body">
			<span class="folder-title font-akony"><span>{next.title.toUpperCase()}</span></span>
			<span class="next-peek">
				{#each peek as src}<img {src} srcset={srcsetOf(src)} sizes="{Math.round(100 / peek.length)}vw" alt="" loading="lazy" decoding="async" />{/each}
			</span>
		</span>
	</a>
	<!-- A click anywhere but on the bar with the arrows closes it; the arrow keys and buttons leaf through the project. -->
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
	<dialog
		class="lightbox" bind:this={dialog} aria-label="Enlarged image" onclick={(e) => (e.target as Element).closest('.lightbox-leaf') || shrink()} onkeydown={keys}
		oncancel={(e) => { e.preventDefault(); shrink(); }} onclose={() => (large = undefined)}
	>
		<button type="button" class="lightbox-close">Close</button>
		<img
			bind:this={big} src={large && imagesOf(large.p)[large.i]} alt={large?.p.alts[large.i] ?? ''} style:--ratio={large?.p.ratios[large.i]}
		/>
		{#if large && count > 1}
			<div class="lightbox-leaf">
				<button type="button" aria-label="Previous image" onclick={() => leaf(-1)}>←</button>
				<span aria-live="polite">{large.i + 1} / {count}</span>
				<button type="button" aria-label="Next image" onclick={() => leaf(1)}>→</button>
			</div>
		{/if}
	</dialog>
</main>
