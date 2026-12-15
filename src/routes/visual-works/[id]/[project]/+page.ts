import { error } from '@sveltejs/kit';
import { fields } from '$lib/data/projects';

// One page per project, built ahead of time.
export const entries = () => fields.flatMap((f) => f.projects.map((p) => ({ id: f.id, project: p.id })));

export function load({ params }) {
	const field = fields.find((f) => f.id === params.id);
	const project = field?.projects.find((p) => p.id === params.project);
	if (!field || !project) error(404);
	return { field, project };
}
