import { error } from '@sveltejs/kit';
import { fields } from '$lib/data/projects';

// One page per field, built ahead of time.
export const entries = () => fields.map((f) => ({ id: f.id }));

export function load({ params }) {
	const field = fields.find((f) => f.id === params.id);
	if (!field) error(404);
	return { field };
}
