<script lang="ts">
	import '../app.css';
	import { beforeNavigate } from '$app/navigation';
	import { page, updated } from '$app/state';
	import Nav from '$lib/Nav.svelte';

	// After a deploy, the next link click loads the new site instead of the old copy still in the tab.
	beforeNavigate(({ willUnload, to }) => {
		if (updated.current && !willUnload && to?.url) location.href = to.url.href;
	});

	let { children } = $props();
</script>

<!-- The homepage is its own menu, and the 404 page has its own way back. -->
{#if page.route.id && page.route.id !== '/'}<Nav />{/if}
{@render children()}
