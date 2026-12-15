<script lang="ts">
	import { onMount } from 'svelte';
	import { cardGradient } from '$lib/cardGradient.js';

	onMount(cardGradient);
</script>

<svelte:head>
	<title>Page not found | Luka Liefers</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="notfound-page">
	<a href="/" class="card notfound-card">
		<span class="notfound-code font-akony">404</span>
		<span class="notfound-text">This page doesn't exist (anymore).</span>
		<span class="notfound-link">back home</span>
	</a>
</main>
