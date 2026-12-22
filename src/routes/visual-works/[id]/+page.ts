import { error } from '@sveltejs/kit';
import { fields } from '$lib/data/projects';

// One page per field, built ahead of time.
export const entries = () => fields.map((f) => ({ id: f.id }));

export function load({ params }) {
	const field = fields.find((f) => f.id === params.id);
	if (!field) error(404);
	// Stops the build when an image has no description.
	for (const p of field.projects) if (p.alts.length !== p.ratios.length) throw new Error(`${p.title}: ${p.ratios.length} images, ${p.alts.length} alts`);
	return { field };
}
