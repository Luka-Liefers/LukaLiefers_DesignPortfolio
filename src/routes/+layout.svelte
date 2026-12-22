<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { beforeNavigate, onNavigate, preloadCode } from '$app/navigation';
	import { page, updated } from '$app/state';
	import Nav from '$lib/Nav.svelte';
	import { travel } from '$lib/transitions';

	// After a deploy, the next link click loads the new site instead of the old copy still in the tab.
	beforeNavigate(({ willUnload, to }) => {
		if (updated.current && !willUnload && to?.url) location.href = to.url.href;
	});

	onNavigate(travel);

	// The code of the other pages is there before the first click, so that click is answered at once.
	onMount(() => ['/', '/about/', '/visual-works/', '/visual-works/branding/'].forEach((p) => preloadCode(p)));

	let { children } = $props();
</script>

<!-- The homepage is its own menu, and the 404 page has its own way back. -->
{#if page.route.id && page.route.id !== '/'}<Nav />{/if}
{@render children()}
