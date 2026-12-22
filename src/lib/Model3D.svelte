<script lang="ts">
	import { onMount } from 'svelte';
	import { settled } from '$lib/transitions';

	// A decorative 3D model that fills this element's box. three.js only loads on pages that use one,
	// after the page itself has finished loading.
	// coral: colours the dark front of the logo, for on a dark background.
	// shown: for a model on a side that can be turned away; true while that side is up.
	let { src, turn = 0, zoom = 1, shown, coral, class: cls = '' }: { src: string; turn?: number; zoom?: number; shown?: boolean; coral?: boolean; class?: string } = $props();
	let el: HTMLDivElement;

	let model: ReturnType<typeof import('$lib/three/stage').addModel> | undefined;
	$effect(() => {
		if (shown !== undefined) model?.show(shown);
	});

	onMount(() => {
		let gone = false;
		const start = async () => {
			await settled(); // building a model would make a running page change stutter
			if (gone) return;
			// Hidden at this screen size (e.g. phones): don't download anything, unless the window changes size.
			if (!el.getClientRects().length) return addEventListener('resize', start, { once: true });
			import('$lib/three/stage')
				.then((m) => {
					if (!gone) model = m.addModel(el, src, turn, zoom, shown, coral);
				})
				// No 3D on this device, or the code didn't load: the page works without the model.
				.catch(() => el.classList.add('failed'));
		};
		if (document.readyState === 'complete') start();
		else addEventListener('load', start, { once: true });
		return () => {
			gone = true;
			removeEventListener('load', start);
			removeEventListener('resize', start);
			if (model) settled().then(model.remove);
		};
	});
</script>

<div bind:this={el} class="model3d {cls}" aria-hidden="true"></div>
