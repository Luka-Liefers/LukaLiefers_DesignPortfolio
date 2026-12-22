<script lang="ts">
	import { page } from '$app/state';

	// The bar at the top of every page behind the homepage.
	const links = [
		{ href: '/visual-works/', label: 'Visual Works' },
		{ href: '/about/', label: 'About & contact' }
	];
	const path = $derived(page.url.pathname);
</script>

<header class="site-nav">
	<a href="/" class="site-name font-akony"><span><span class="go-luka">LUKA</span> <span class="go-liefers">LIEFERS</span></span></a>
	<nav aria-label="Main">
		{#each links as l (l.href)}
			<a href={l.href} class:current={path.startsWith(l.href)} aria-current={path === l.href ? 'page' : undefined}>{l.label}</a>
		{/each}
	</nav>
</header>
