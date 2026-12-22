<script lang="ts">
	import { holo } from '$lib/holo.js';
	import Meta from '$lib/Meta.svelte';

	// Rows of each section; one row per section opens at a time. short: a shorter place name for phones.
	const sections = [
		{
			"title": "WORK EXPERIENCE",
			"items": [
				{
					"title": "Sales Advisor",
					"year": "2024 - Present",
					"place": "Coolblue",
					"description": "Providing expert product advice and personalized recommendations to customers, ensuring exceptional service experiences at one of the Netherlands' leading electronics retailers.",
					"tags": [
						"Sales",
						"Customer Service"
					]
				},
				{
					"title": "Tutoring Coach",
					"year": "2023 - 2024",
					"place": "StudyWorks",
					"description": "Coached and mentored students across various academic subjects, developing tailored learning strategies and building confidence through engaging one-on-one sessions.",
					"tags": [
						"Teaching",
						"Public Speaking"
					]
				},
				{
					"title": "Educational Assistant",
					"year": "2021",
					"place": "Meander College",
					"description": "Supported teachers and students in the classroom environment, assisting with lesson preparation, student guidance, and administrative tasks.",
					"tags": [
						"Management",
						"Support"
					]
				},
				{
					"title": "Warehouse Manager",
					"year": "2019 - 2021",
					"place": "Jumbo",
					"description": "Managed warehouse operations including inventory control, stock organization, and logistics coordination to ensure efficient store supply chains.",
					"tags": [
						"Inventory Management"
					]
				}
			]
		},
		{
			"title": "EDUCATION",
			"items": [
				{
					"title": "BSc Communication & Multimedia Design",
					"year": "2025 - Present",
					"place": "NHL Stenden Leeuwarden",
					"description": "Studying the intersection of communication, design, and technology. Developing creative solutions through collaborative projects and hands-on design work.",
					"tags": [
						"Design",
						"Teamwork"
					]
				},
				{
					"title": "BSc Artificial Intelligence",
					"year": "2021 - 2024",
					"place": "Rijksuniversiteit Groningen",
					"description": "Comprehensive study of machine learning, neural networks, cognitive science, and programming. Developed strong analytical and problem-solving skills through research projects.",
					"tags": [
						"Coding",
						"Scientific Research",
						"Psychology"
					]
				},
				{
					"title": "BSc Physics",
					"year": "2020 - 2021",
					"place": "Rijksuniversiteit Groningen",
					"description": "Foundation in theoretical and experimental physics, developing rigorous scientific methodology and mathematical modeling skills.",
					"tags": [
						"Scientific Research"
					]
				},
				{
					"title": "VWO Gymnasium",
					"year": "2014 - 2020",
					"place": "Gymnasium Celeanum Zwolle",
					"short": "Gymnasium Celeanum",
					"description": "Pre-university education with emphasis on classical languages (Latin & Greek), advanced mathematics, sciences, and humanities.",
					"tags": [
						"STEM",
						"Classical Languages",
						"Social Studies"
					]
				}
			]
		},
		{
			"title": "ADDITIONAL CERTIFICATES",
			"items": [
				{
					"title": "Cambridge English: Advanced (CAE)",
					"year": "2017 - 2019",
					"place": "Cambridge English",
					"description": "Achieved C2 proficiency level, demonstrating native-speaker equivalent command of written and spoken English.",
					"tags": [
						"C2 proficiency"
					]
				},
				{
					"title": "Cambridge English: First (FCE)",
					"year": "2015 - 2017",
					"place": "Cambridge English",
					"description": "Attained B2 upper-intermediate certification, proving confident communication skills in professional and academic contexts.",
					"tags": [
						"B2 Upper-Intermediate",
						"Confident Speaker"
					]
				}
			]
		}
	];

	let open: Record<string, number | null> = $state({});
	const toggle = (s: string, i: number) => (open[s] = open[s] === i ? null : i);
</script>

<Meta
	title="About & contact | Luka Liefers"
	description="Luka Liefers studies Communication & Multimedia Design and wants to focus on graphic work and 3D modeling. Experience, education and contact."
	path="/about/"
/>

<main class="resume-page">
	<div class="header about-head">
		<div>
			<h1 class="font-akony"><span class="go-about">ABOUT</span></h1>
			<p class="subtitle">I study Communication &amp; Multimedia Design at NHL Stenden. In the future I want to focus on graphic work and 3D modeling.</p>
			<p class="contact-links"><a href="mailto:lukaliefers@icloud.com">lukaliefers@icloud.com</a> · <a href="https://www.instagram.com/lukaliefers/" target="_blank" rel="noopener">Instagram</a></p>
		</div>
		<!-- A small copy of the homepage's holo card; hidden on phones, where lazy also saves the download. -->
		<div class="card hero-card about-portrait" use:holo>
			<img src="/assets/img/card-small.webp" loading="lazy" alt="Luka Liefers looking through binoculars in a pine forest" class="hero-bg" />
		</div>
	</div>

	{#each sections as s (s.title)}
		<section class="section">
			<h2 class="section-title"><span class="section-label">{s.title}</span></h2>
			<div class="item-list">
				{#each s.items as item, i}
					<div class="item-bar" class:expanded={open[s.title] === i}>
						<button class="item-bar-header" type="button" aria-expanded={open[s.title] === i} onclick={() => toggle(s.title, i)}>
							<span class="item-title-wrapper">
								<span class="item-title">{item.title}</span>
								<span class="item-mobile-info">{item.short ?? item.place} · {item.year}</span>
							</span>
							<span class="item-year">{item.year}</span>
							<span class="item-meta">{item.place}</span>
						</button>
						<div class="item-details-wrapper" class:open={open[s.title] === i}>
							<div class="item-details">
								<p class="item-description">{item.description}</p>
								<div class="item-tags">
									{#each item.tags as tag}<span class="tag">{tag}</span>{/each}
								</div>
							</div>
						</div>
					</div>
				{/each}
			</div>
		</section>
	{/each}
</main>
