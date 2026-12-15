<script lang="ts">
	import Meta from '$lib/Meta.svelte';
	import Model3D from '$lib/Model3D.svelte';
	import { fields } from '$lib/data/projects';
	import { holo, nudge } from '$lib/holo.js';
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

		<!-- A shelf of the four fields, each as its 3D folder object. -->
		<section class="card works-card" aria-labelledby="works-title">
			<header class="works-card-head">
				<h2 id="works-title" class="font-akony">VISUAL WORKS</h2>
				<a href="/visual-works/" class="works-all">See all works →</a>
			</header>
			<ul class="shelf">
				{#each fields as f (f.id)}
					<li>
						<a href="/visual-works/{f.id}/" class="shelf-item">
							<Model3D src={f.model} class="shelf-model" />
							<span class="shelf-label">{f.title}</span>
						</a>
					</li>
				{/each}
			</ul>
		</section>

		<a href="mailto:lukaliefers@icloud.com" class="card connect-card">
			<span class="connect-text font-akony">CONNECT</span>
			<span class="connect-link">send me an email</span>
		</a>

		<a href="/about/" class="card about-card">
			<span class="font-akony about-text">
				{#each 'ABOUT' as l}<span class="letter" use:nudge>{l}</span>{/each}
			</span>
		</a>
	</div>
</main>
