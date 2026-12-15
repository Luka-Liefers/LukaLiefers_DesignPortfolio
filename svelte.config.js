import adapter from '@sveltejs/adapter-static';

/** Every page is built ahead of time into plain files in build/, so any web server can host it. */
export default {
	kit: {
		// 404.html: shown for unknown addresses (Vercel and most servers pick it up automatically).
		adapter: adapter({ fallback: '404.html' })
	}
};
