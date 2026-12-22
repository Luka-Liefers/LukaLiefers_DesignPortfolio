<script lang="ts">
	import { onMount } from 'svelte';
	import { settled } from '$lib/transitions';

	// A decorative 3D model that fills this element's box. three.js only loads on pages that use one,
	// after the page itself has finished loading.
	let { src, turn = 0, zoom = 1, class: cls = '' }: { src: string; turn?: number; zoom?: number; class?: string } = $props();
	let el: HTMLDivElement;

	onMount(() => {
		let remove: (() => void) | undefined;
		let gone = false;
		const start = async () => {
			await settled(); // building a model would make a running page change stutter
			if (gone) return;
			// Hidden at this screen size (e.g. phones): don't download anything.
			el.getClientRects().length &&
			import('$lib/three/stage')
				.then((m) => {
					if (!gone) remove = m.addModel(el, src, turn, zoom);
				})
				// No 3D on this device, or the code didn't load: the page works without the model.
				.catch(() => el.classList.add('failed'));
		};
		if (document.readyState === 'complete') start();
		else addEventListener('load', start, { once: true });
		return () => {
			gone = true;
			removeEventListener('load', start);
			if (remove) settled().then(remove);
		};
	});
</script>

<div bind:this={el} class="model3d {cls}" aria-hidden="true"></div>
