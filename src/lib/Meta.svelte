<script lang="ts">
	// Page title, description and link previews (WhatsApp, iMessage, Discord, …).
	import { SITE } from '$lib/site';

	let { title, description, path = '/' }: { title: string; description: string; path?: string } = $props();
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={SITE + path} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Luka Liefers" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={SITE + path} />
	<meta property="og:image" content={SITE + '/assets/og-image-v8.jpg'} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>
