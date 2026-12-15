/* Visual Works: each field is a folder holding one or more projects.
   The home page's highlight cards, the folders overview, the field pages and the project pages all read this.
   A project's images live in static/assets/img/<folder>/1.webp … <count>.webp; image 1 is its preview.
   When photos change but keep their numbers, rename the folder: browsers cache images for a week. */
export type Project = {
	id: string; // part of the page address: /visual-works/<field>/<id>/
	title: string;
	year: string;
	subtitle: string;
	hook: string;
	facts: [label: string, value: string][];
	tags: string[];
	folder: string;
	count: number;
};

export type Field = {
	id: string;
	title: string;
	thumbnail: string; // home page highlight card
	tone: 'coral' | 'grey' | 'dark'; // folder colour
	layout: 'list' | 'grid'; // field page: rows with a preview, or a grid of covers
	model: string; // 3D object in the field and project pages' side column (static/assets/models)
	projects: Project[];
};

export const fields: Field[] = [
	{
		id: 'illustration',
		title: 'Illustration',
		thumbnail: '/assets/img/illustration.webp',
		tone: 'coral',
		layout: 'list',
		model: '/assets/models/Folder_Coral_Pencil.glb',
		projects: [
			{
				id: 'playing-cards',
				title: 'Custom Playing Cards',
				year: '2025',
				subtitle: 'A collection of custom playing cards',
				hook: 'Part of a 20-card deck, drawn in two days for a university assignment.',
				facts: [
					['Role', 'Illustrator'],
					['Tools', 'Clip Studio Paint, Procreate'],
					['Time', '2 days'],
					['For', 'University assignment']
				],
				tags: ['Illustration', 'Digital Art'],
				folder: 'illustration',
				count: 3
			}
		]
	},
	{
		id: 'photography',
		title: 'Photoworks',
		thumbnail: '/assets/img/photography.webp',
		tone: 'grey',
		layout: 'grid',
		model: '/assets/models/Folder_Grey_Camera.glb',
		projects: [
			{
				id: 'pan-amsterdam',
				title: 'Heutink Ikonen at PAN Amsterdam',
				year: '2025',
				subtitle: 'Product and Promotional Photography',
				hook: 'One day at PAN Amsterdam, shooting a gallery stand in lighting that was rarely on my side.',
				facts: [
					['Role', 'Photographer'],
					['Camera', 'Canon EOS R8'],
					['Time', '1 day'],
					['For', 'Heutink Ikonen']
				],
				tags: ['Photography', 'Exposition'],
				folder: 'photography-selected',
				count: 9
			}
		]
	},
	{
		id: '3d-modeling',
		title: '3D Modeling',
		thumbnail: '/assets/img/modeling.webp',
		tone: 'dark',
		layout: 'list',
		model: '/assets/models/Folder_Dark_Cube.glb',
		projects: [
			{
				id: 'monoliths',
				title: 'Monoliths',
				year: '2025',
				subtitle: 'A cinematic, atmospheric 3D environment',
				hook: 'A lone figure among stone monoliths under a black hole, inspired by the work of Max Hay.',
				facts: [
					['Role', 'Solo project'],
					['Tools', 'Blender'],
					['Time', 'Several weeks'],
					['For', 'Personal development']
				],
				tags: ['3D Modeling', 'Environment Art', 'Rendering'],
				folder: '3d-modeling',
				count: 1
			}
		]
	},
	{
		id: 'branding',
		title: 'Branding',
		thumbnail: '/assets/img/branding.webp',
		tone: 'coral',
		layout: 'list',
		model: '/assets/models/Folder_Coral_Branding.glb',
		projects: [
			{
				id: 'campfire',
				title: 'Campfire',
				year: '2026',
				subtitle: 'A cohesive brand identity for a creative workshop',
				hook: 'Campfire: a logo that crosses the Dutch fire service emblem with a classic campfire.',
				facts: [
					['Role', 'Brand designer'],
					['For', 'Concept identity for a workshop']
				],
				tags: ['Branding', 'Visual Identity', 'Print Design'],
				folder: 'branding',
				count: 2
			}
		]
	}
];

export const imagesOf = (p: Project) =>
	Array.from({ length: p.count }, (_, i) => `/assets/img/${p.folder}/${i + 1}.webp`);

// A field's tab shows its newest project's year.
export const yearOf = (f: Field) => f.projects.map((p) => p.year).sort().at(-1);
