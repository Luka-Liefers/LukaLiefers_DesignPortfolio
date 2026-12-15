<script lang="ts">
	import Meta from '$lib/Meta.svelte';
	import Model3D from '$lib/Model3D.svelte';
	import { holo } from '$lib/holo.js';
</script>

<Meta title="Luka Liefers | Visual Works" description="Luka Liefers - Graphic designer based in Groningen." />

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

	<!-- An index: one big word per way in, each with its 3D object in front of it. -->
	<nav class="index" aria-label="Main">
		<a href="/visual-works/" class="index-row">
			<Model3D src="/assets/models/Folder_Stack_Palette.glb" turn={-20} zoom={1.3} class="index-model" />
			<span class="index-word font-akony">VISUAL WORKS</span>
		</a>
		<a href="/about/" class="index-row">
			<Model3D src="/assets/models/Folder_Coral_Classic.glb" turn={-30} zoom={1.3} class="index-model" />
			<span class="index-word font-akony">ABOUT</span>
		</a>
		<a href="mailto:lukaliefers@icloud.com" class="index-row">
			<Model3D src="/assets/models/Folder_Dark_Open.glb" turn={-25} zoom={1.3} class="index-model" />
			<span class="index-word font-akony">CONNECT<span class="index-sub">send me an email</span></span>
		</a>
	</nav>
</main>
