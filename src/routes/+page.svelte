<script lang="ts">
	import Meta from '$lib/Meta.svelte';
	import Model3D from '$lib/Model3D.svelte';
	import { holo } from '$lib/holo.js';
</script>

<Meta title="Luka Liefers | Visual Works" description="Luka Liefers - A collection of visual works." />

<main class="homepage">
	<a href="/visual-works/" class="card hero-card" use:holo>
		<img src="/assets/img/hero.webp" alt="Luka Liefers - Peace Seeker" class="hero-bg" fetchpriority="high" />
		<div class="hero-overlay">
			<h1 class="font-akony">LUKA <br />LIEFERS</h1>
			<div class="hero-text">
				<p>A collection of</p>
				<p class="highlight">VISUAL WORKS</p>
			</div>
		</div>
	</a>

	<!-- The desk: 3D objects scattered on the stars; each one is a way in. -->
	<nav class="desk" aria-label="Main">
		<a href="/visual-works/" class="prop prop-works">
			<Model3D src="/assets/models/Folder_Stack_Palette.glb" turn={-20} class="prop-model" />
			<span class="prop-label font-akony">VISUAL WORKS</span>
		</a>
		<a href="/about/" class="prop prop-about">
			<Model3D src="/assets/models/Folder_Dark_Open.glb" turn={25} class="prop-model" />
			<span class="prop-label font-akony">ABOUT</span>
		</a>
		<a href="mailto:lukaliefers@icloud.com" class="prop prop-connect">
			<Model3D src="/assets/models/Folder_Coral_Classic.glb" turn={-30} class="prop-model" />
			<span class="prop-label font-akony">CONNECT</span>
			<span class="prop-sub">send me an email</span>
		</a>
		<div class="prop prop-extra" aria-hidden="true">
			<Model3D src="/assets/models/Folder_Grey_Chunky.glb" turn={35} class="prop-model" />
		</div>
	</nav>
</main>
