import { fields } from '$lib/data/projects';
import { SITE } from '$lib/site';

// The list of pages for search engines; new fields join by themselves.
export const prerender = true;

export const GET = () => {
	const paths = ['/', '/visual-works/', ...fields.map((f) => `/visual-works/${f.id}/`), '/about/'];
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `<url><loc>${SITE}${p}</loc></url>`).join('\n')}
</urlset>
`,
		{ headers: { 'content-type': 'application/xml' } }
	);
};
