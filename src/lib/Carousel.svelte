<script lang="ts">
	// Slideshow: cycles every 5 s, pauses while hovered or while the tab is in the background.
	import { onMount } from 'svelte';

	let { images, alt }: { images: string[]; alt: string } = $props();

	let idx = $state(0);
	let hovered = $state(false);
	let hidden = $state(false);
	let controls: HTMLDivElement | undefined = $state();
	let timer: ReturnType<typeof setInterval> | undefined;

	const pad = (n: number) => String(n).padStart(2, '0');
	const multi = $derived(images.length > 1);

	function show(i: number) {
		idx = (i + images.length) % images.length;
		// Warm the cache with the next image so the following slide appears instantly.
		if (multi) new Image().src = images[(idx + 1) % images.length];
	}
	function step(d: number) {
		show(idx + d);
		restart();
	}
	function restart() {
		clearInterval(timer);
		timer = undefined;
		if (multi && !hovered && !hidden) timer = setInterval(() => show(idx + 1), 5000);
	}

	onMount(() => {
		show(0);
		restart();
		// The hover area is the whole viewer (the column or the open project), as before.
		const area = controls?.parentElement;
		const enter = () => ((hovered = true), restart());
		const leave = () => ((hovered = false), restart());
		const vis = () => ((hidden = document.hidden), restart());
		area?.addEventListener('mouseenter', enter);
		area?.addEventListener('mouseleave', leave);
		document.addEventListener('visibilitychange', vis);
		return () => {
			clearInterval(timer);
			area?.removeEventListener('mouseenter', enter);
			area?.removeEventListener('mouseleave', leave);
			document.removeEventListener('visibilitychange', vis);
		};
	});
</script>

{#if multi}
	<!-- Own row above the image, so the buttons stay put when the frame changes shape. -->
	<div class="carousel-controls" bind:this={controls}>
		<button type="button" class="carousel-btn carousel-prev" aria-label="Previous image" onclick={(e) => (e.stopPropagation(), step(-1))}>
			<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
		</button>
		<div class="carousel-counter">{pad(idx + 1)} / {pad(images.length)}</div>
		<button type="button" class="carousel-btn carousel-next" aria-label="Next image" onclick={(e) => (e.stopPropagation(), step(1))}>
			<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
		</button>
	</div>
{/if}
<div class="carousel">
	<!-- A new img per slide restarts the fade-in. -->
	{#key idx}
		<img class="carousel-img is-fade" src={images[idx]} alt={multi ? `${alt}, image ${idx + 1} of ${images.length}` : alt} />
	{/key}
</div>
