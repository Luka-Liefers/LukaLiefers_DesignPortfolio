<script module lang="ts">
	let dealt = false; // the card is dealt once per visit, not on every return to this page
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import Meta from '$lib/Meta.svelte';
	import Model3D from '$lib/Model3D.svelte';
	import { holo } from '$lib/holo.js';
	import { fields, imagesOf, printOf, smallOf } from '$lib/data/projects';

	const deal = !dealt;
	onMount(() => void (dealt = true));
	let turned = $state(false);

	const facts = [
		['Focus', 'Graphic work & 3D modeling'],
		['Studies', 'Communication & Multimedia Design, NHL Stenden'],
		['Tools', 'Blender, Procreate, Clip Studio Paint'],
		['Camera', 'Canon EOS R8']
	];
</script>

<Meta
	title="Luka Liefers | Graphic designer in Groningen"
	description="Portfolio of Luka Liefers, a graphic designer based in Groningen: illustration, photography, 3D modeling and branding."
/>

<main class="homepage" class:deal>
	<!-- A trading card with two sides. The button lies over it and stays still while the card turns. -->
	<div class="flip" class:turned use:holo>
		<div class="flip-inner">
			<div class="card hero-card">
				<img src="/assets/img/card.webp" alt="Luka Liefers looking through binoculars in a pine forest" class="hero-bg" fetchpriority="high" />
				<div class="hero-overlay">
					<h1 class="font-akony"><span class="go-luka">LUKA</span> <br /><span class="go-liefers">LIEFERS</span></h1>
					<div class="hero-text">
						<p class="highlight">GRAPHIC DESIGNER</p>
						<p class="hero-place">based in Groningen</p>
					</div>
				</div>
			</div>
			<div class="card hero-card card-back">
				<span class="back-mark font-akony" aria-hidden="true">LL</span>
				<dl>
					{#each facts as [label, value]}<div><dt>{label}</dt><dd>{value}</dd></div>{/each}
				</dl>
			</div>
		</div>
		<button type="button" class="flip-button" aria-label="Turn the card over" aria-pressed={turned} onclick={() => (turned = !turned)}>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5" /></svg>
		</button>
	</div>

	<!-- An index: the work large, About small under it, each with its 3D object in front of it. -->
	<nav class="index" aria-label="Main">
		<a href="/visual-works/" class="index-row index-main">
			<!-- One print per field, rising from behind the row. -->
			<span class="index-peek">
				{#each fields as f, i}<img style:--go={printOf(f.projects[0], 0)} style:--i={i} src={smallOf(imagesOf(f.projects[0])[0])} alt="" decoding="async" fetchpriority="low" />{/each}
			</span>
			<Model3D src="/assets/models/Folder_Stack_Palette.glb" turn={-20} zoom={1.3} class="index-model" />
			<span class="index-word font-akony"><span class="go-visual">VISUAL</span> <span class="go-works">WORKS</span></span>
		</a>
		<a href="/about/" class="index-row">
			<Model3D src="/assets/models/Folder_Dark_Open.glb" turn={-25} zoom={1.3} class="index-model" />
			<span class="index-word font-akony"><span class="go-about">ABOUT</span> &amp; CONTACT</span>
		</a>
	</nav>
</main>
