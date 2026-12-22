<script lang="ts">
	import Meta from '$lib/Meta.svelte';
	import Model3D from '$lib/Model3D.svelte';
	import { holo } from '$lib/holo.js';
	import { fields, imagesOf } from '$lib/data/projects';
</script>

<Meta
	title="Luka Liefers | Graphic designer in Groningen"
	description="Portfolio of Luka Liefers, a graphic designer based in Groningen: illustration, photography, 3D modeling and branding."
/>

<main class="homepage">
	<div class="card hero-card" use:holo>
		<img src="/assets/img/card.webp" alt="Luka Liefers looking through binoculars in a pine forest" class="hero-bg" fetchpriority="high" />
		<div class="hero-overlay">
			<h1 class="font-akony">LUKA <br />LIEFERS</h1>
			<div class="hero-text">
				<p class="highlight">GRAPHIC DESIGNER</p>
				<p class="hero-place">based in Groningen</p>
			</div>
		</div>
	</div>

	<!-- An index: the work large, About small under it, each with its 3D object in front of it. -->
	<nav class="index" aria-label="Main">
		<a href="/visual-works/" class="index-row index-main">
			<!-- One print per field, rising from behind the row. The next page uses the same files. -->
			<span class="index-peek">
				{#each fields as f}<img src={imagesOf(f.projects[0])[0]} alt="" decoding="async" fetchpriority="low" />{/each}
			</span>
			<Model3D src="/assets/models/Folder_Stack_Palette.glb" turn={-20} zoom={1.3} class="index-model" />
			<span class="index-word font-akony">VISUAL WORKS</span>
		</a>
		<a href="/about/" class="index-row">
			<Model3D src="/assets/models/Folder_Dark_Open.glb" turn={-25} zoom={1.3} class="index-model" />
			<span class="index-word font-akony">ABOUT &amp; CONTACT</span>
		</a>
	</nav>
</main>
