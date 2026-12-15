<script lang="ts">
	import Meta from '$lib/Meta.svelte';
	import FolderPage from '$lib/FolderPage.svelte';
	import { imagesOf, yearOf } from '$lib/data/projects';

	let { data } = $props();
	const f = $derived(data.field);
</script>

<Meta
	title="{f.title} | Luka Liefers"
	description="{f.title} projects by Luka Liefers."
	path="/visual-works/{f.id}/"
/>

<FolderPage back="/visual-works/" backLabel="See all works" tone={f.tone} tab={yearOf(f)} title={f.title} model={f.model}>
	{#snippet head()}
		<!-- The grid has no column labels, but keeps the same rule under the title. -->
		<div class="work-labels" aria-hidden="true">
			{#if f.layout === 'list'}<span>Project</span><span>Preview</span>{:else}<span>&nbsp;</span>{/if}
		</div>
	{/snippet}

	{#if f.layout === 'grid'}
		<ol class="work-grid">
			{#each f.projects as p, i (p.id)}
				<li>
					<a href="/visual-works/{f.id}/{p.id}/" class="work-tile">
						<span class="work-num">{String(i + 1).padStart(2, '0')}</span>
						<span class="work-cover">
							<img src={imagesOf(p)[0]} alt="" loading={i < 3 ? 'eager' : 'lazy'} decoding="async" />
						</span>
						<span class="work-caption"><b>{p.title}</b><br />{p.year} · {p.subtitle}</span>
					</a>
				</li>
			{/each}
		</ol>
	{:else}
		<ul class="work-list">
			{#each f.projects as p, i (p.id)}
				<li>
					<a href="/visual-works/{f.id}/{p.id}/" class="work-row">
						<span class="work-name">{p.title}</span>
						<span class="work-more">
							<span class="work-more-inner">
								<span>{p.year}</span>
								<span class="work-tags">{#each p.tags as t}<span>{t}</span>{/each}</span>
							</span>
						</span>
						<img class="work-preview" src={imagesOf(p)[0]} alt="" loading={i < 4 ? 'eager' : 'lazy'} decoding="async" />
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</FolderPage>
