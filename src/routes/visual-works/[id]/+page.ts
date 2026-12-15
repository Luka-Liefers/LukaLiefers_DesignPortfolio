import { error } from '@sveltejs/kit';
import { projects } from '$lib/data/projects';

// One page per field, built ahead of time.
export const entries = () => projects.map((p) => ({ id: p.id }));

export function load({ params }) {
	const project = projects.find((p) => p.id === params.id);
	if (!project) error(404);
	return { project };
}
