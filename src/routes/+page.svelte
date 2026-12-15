<script lang="ts">
	import { onMount } from 'svelte';
	import Meta from '$lib/Meta.svelte';
	import { projects } from '$lib/data/projects';
	import { cardGradient } from '$lib/cardGradient.js';
	import { holo, nudge } from '$lib/holo.js';

	onMount(cardGradient);

	// The highlight cards keep their own shapes from the stylesheet (thumb-1 … thumb-4).
	const thumbClass: Record<string, string> = {
		illustration: 'thumb-1',
		photography: 'thumb-2',
		'3d-modeling': 'thumb-4',
		branding: 'thumb-3'
	};
</script>

<Meta title="Luka Liefers | Visual Works" description="Luka Liefers - A collection of visual works." />

<main class="homepage">
	<div class="bento-grid">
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

		<a href="mailto:lukaliefers@icloud.com" class="card connect-card">
			<span class="connect-text font-akony">CONNECT</span>
			<span class="connect-link">send me an email</span>
		</a>

		<div class="mobile-divider">
			<span class="divider-line"></span>
			<span class="divider-text">HIGHLIGHTS</span>
			<span class="divider-line"></span>
		</div>

		{#each projects as p (p.id)}
			<a href="/visual-works/?project={p.id}" class="card thumb-card {thumbClass[p.id]}">
				<span class="thumb-title font-akony">{p.title.toUpperCase()}</span>
				<img src={p.thumbnail} alt={p.title} class="thumb-image" loading="lazy" decoding="async" />
			</a>
		{/each}

		<div class="mobile-divider">
			<span class="divider-line"></span>
			<span class="divider-text">ABOUT ME</span>
			<span class="divider-line"></span>
		</div>

		<a href="/resume/" class="card resume-card">
			<span class="font-akony resume-text">
				{#each 'RES' as l}<span class="letter" use:nudge>{l}</span>{/each}<br />{#each 'UME' as l}<span class="letter" use:nudge>{l}</span>{/each}
			</span>
		</a>
	</div>
</main>
