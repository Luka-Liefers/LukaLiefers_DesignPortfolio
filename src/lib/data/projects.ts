/* Visual Works: each field is a folder holding one or more projects.
   The folders overview and the field pages read this.
   A project's images live in static/assets/img/<folder>/1.webp, 2.webp, …; image 1 is its preview.
   When photos change but keep their numbers, rename the folder: browsers cache images for a week. */
export type Project = {
	id: string; // jumps to the project on its field's page: /visual-works/<field>/#<id>
	title: string;
	year: string;
	subtitle: string;
	hook: string;
	facts: [label: string, value: string][];
	tags: string[];
	folder: string;
	ratios: number[]; // width / height of each image, in order; one entry per image
};

export type Field = {
	id: string;
	title: string;
	tone: 'coral' | 'grey' | 'dark'; // folder colour on the overview
	pageTone: 'light' | 'grey' | 'dark'; // colour of the open folder on the field's own page
	model: string; // 3D object in the folder page's side column (static/assets/models)
	projects: Project[];
};

export const fields: Field[] = [
	{
		id: 'illustration',
		title: 'Illustration',
		tone: 'coral',
		pageTone: 'light',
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
				ratios: [5 / 3, 1, 1]
			}
		]
	},
	{
		id: 'photography',
		title: 'Photoworks',
		tone: 'dark',
		pageTone: 'grey',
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
				ratios: Array(9).fill(3 / 2)
			}
		]
	},
	{
		id: '3d-modeling',
		title: '3D Modeling',
		tone: 'coral',
		pageTone: 'dark',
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
				ratios: [4 / 5]
			}
		]
	},
	{
		id: 'branding',
		title: 'Branding',
		tone: 'grey',
		pageTone: 'light',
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
				ratios: [4 / 3, 4 / 3]
			}
		]
	}
];

export const imagesOf = (p: Project) =>
	p.ratios.map((_, i) => `/assets/img/${p.folder}/${i + 1}.webp`);

// A field's tab shows its newest project's year.
export const yearOf = (f: Field) => f.projects.map((p) => p.year).sort().at(-1);
