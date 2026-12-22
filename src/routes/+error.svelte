<script lang="ts">
	import Model3D from '$lib/Model3D.svelte';
</script>

<svelte:head>
	<title>Page not found | Luka Liefers</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="notfound-page">
	<!-- The model spells 404 itself; this shows only when it can't load. Screen readers always get it. -->
	<h1 class="notfound-title font-akony">404<span class="sr-only">, page not found</span></h1>
	<Model3D src="/assets/models/Folder_404.glb" zoom={1.6} class="notfound-model" />
	<p class="notfound-text">This page doesn't exist (anymore).</p>
	<p class="notfound-links"><a href="/">back home</a> <a href="/visual-works/">see the work</a></p>
</main>
