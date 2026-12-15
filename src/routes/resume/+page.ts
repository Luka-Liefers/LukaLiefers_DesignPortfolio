import { redirect } from '@sveltejs/kit';

// The resume moved into About; old links keep working.
export const load = () => redirect(308, '/about/');
