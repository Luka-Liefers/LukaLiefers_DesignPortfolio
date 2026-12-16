<script lang="ts">
	import '../app.css';
	import { beforeNavigate } from '$app/navigation';
	import { updated } from '$app/state';

	// After a deploy, the next link click loads the new site instead of the old copy still in the tab.
	beforeNavigate(({ willUnload, to }) => {
		if (updated.current && !willUnload && to?.url) location.href = to.url.href;
	});

	let { children } = $props();
</script>

{@render children()}
