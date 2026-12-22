<script lang="ts">
	import { page } from '$app/state';
	import Model3D from '$lib/Model3D.svelte';

	// The bar at the top of every page behind the homepage.
	const links = [
		{ href: '/visual-works/', label: 'Visual Works' },
		{ href: '/about/', label: 'About & contact' }
	];
	const path = $derived(page.url.pathname);
</script>

<header class="site-nav">
	<!-- The logo is the way home; on each new visit to these pages it folds together. -->
	<a href="/" class="nav-logo" aria-label="Luka Liefers, home">
		<Model3D src="/assets/models/LogoLL.glb" shown={true} turn={14} zoom={1.7} coral />
	</a>
	<nav aria-label="Main">
		{#each links as l (l.href)}
			<a href={l.href} class:current={path.startsWith(l.href)} aria-current={path === l.href ? 'page' : undefined}>{l.label}</a>
		{/each}
	</nav>
</header>
