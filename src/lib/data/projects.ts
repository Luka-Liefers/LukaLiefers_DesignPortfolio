/* Visual Works: each field is a folder holding one or more projects.
   The folders overview and the field pages read this.
   A project's images live in static/assets/img/<folder>/1.webp, 2.webp, …; image 1 is its preview.
   Each also needs a 900px wide copy for the carousels and previews (the build stops if one is missing):
   cwebp -q 80 -resize 900 0 1.webp -o 1-small.webp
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
	alts: string[]; // what each image shows, in the same order, for people who can't see it
};

export type Field = {
	id: string;
	title: string;
	tone: 'coral' | 'grey' | 'dark'; // folder colour on the overview
	pageTone: 'light' | 'grey' | 'dark'; // colour of the open folder on the field's own page
	model: string; // 3D object in the folder page's side column (static/assets/models)
	invite: string; // the line above the email address at the end of the page
	projects: Project[];
};

export const fields: Field[] = [
	{
		id: 'illustration',
		title: 'Illustration',
		tone: 'coral',
		pageTone: 'grey',
		model: '/assets/models/Folder_Coral_Pencil.glb',
		invite: "Let’s draw something together.",
		projects: [
			{
				id: 'playing-cards',
				title: 'Playing Card Artwork',
				year: '2025',
				subtitle: 'Three artworks from a 20-card deck',
				hook: 'Drawn in two days for a university assignment: design a deck of playing cards.',
				facts: [
					['Role', 'Illustrator'],
					['Tools', 'Clip Studio Paint, Procreate'],
					['Time', '2 days'],
					['For', 'University assignment']
				],
				tags: ['Illustration', 'Digital Art'],
				folder: 'illustration',
				ratios: [5 / 3, 1, 1],
				alts: [
					'Character with pink hair and red horns, her green eyes framed in a horizontal strip across the image',
					'Skull with red, clawed legs crawling over a field of skulls',
					'Pale horned demon with torn blue wings above a river of lava'
				]
			}
		]
	},
	{
		id: 'photography',
		title: 'Photoworks',
		tone: 'dark',
		pageTone: 'light',
		model: '/assets/models/Folder_Grey_Camera.glb',
		invite: "Let’s photograph something together.",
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
				tags: ['Photography', 'Exhibition'],
				folder: 'photography-pan',
				ratios: Array(8).fill(3 / 2),
				alts: [
					'Two icons in a display case: a metal one with coloured enamel, and a painted Mother and Child in orange and gold',
					'Glass display case with painted and metal icons on two shelves',
					'Visitor in a beige coat holding an icon next to an open book',
					'Man in a suit pointing out a detail at the top of an icon with a carved metal frame, while visitors watch',
					'Two old, cracked icons on a grey wall, each lit by a spotlight',
					'Hands holding a gold icon of a bearded saint in a dark robe',
					'Row of icons in pools of light along a dark wall',
					'Two visitors looking at an icon of the Mother and Child'
				]
			}
		]
	},
	{
		id: '3d-modeling',
		title: '3D Modeling',
		tone: 'coral',
		pageTone: 'dark',
		model: '/assets/models/Folder_Dark_Cube.glb',
		invite: "Let’s build a world together.",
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
				ratios: [4 / 5],
				alts: [
					'Small figure standing in shallow water between towering stone monoliths, with a glowing red black hole in the misty sky'
				]
			}
		]
	},
	{
		id: 'branding',
		title: 'Branding',
		tone: 'grey',
		pageTone: 'light',
		model: '/assets/models/Folder_Coral_Branding.glb',
		invite: "Let’s give your idea a face.",
		projects: [
			{
				id: 'campfire',
				title: 'Campfire',
				year: '2026',
				subtitle: 'Brand identity for a fire-safety workshop for people over 60',
				hook: 'The logo crosses the Dutch fire service emblem with a classic campfire. The safety advice is drawn as old Dutch tiles, with lines like “Close the Damn Door!”.',
				facts: [
					['Role', 'Brand designer'],
					['For', 'Concept for a fire-safety workshop'],
					['Made', 'Logo, flyer, workshop guide, certificate, licence, tiles']
				],
				tags: ['Branding', 'Visual Identity', 'Print Design'],
				folder: 'branding',
				ratios: [4 / 3, 4 / 3],
				alts: [
					'Campfire in blue: workshop guide, posters, business cards, tape, and a tile and keychain with fire symbols',
					'Campfire in orange: flyer, fire safety certificate and licence, mug, envelope, business cards and a “Close the Damn Door!” tile'
				]
			}
		]
	}
];

export const imagesOf = (p: Project) =>
	p.ratios.map((_, i) => `/assets/img/${p.folder}/${i + 1}.webp`);

// The images in two columns that are as equal in height as possible, in order: the first ones on the left.
// Worked out here, not with CSS columns: browsers divide those differently, or leave one empty.
export const columnsOf = (p: Project) => {
	const heights = p.ratios.map((r) => 1 / r), n = heights.length;
	const sum = (a: number[]) => a.reduce((s, h) => s + h, 0);
	const tallest = (k: number) => Math.max(sum(heights.slice(0, k)), sum(heights.slice(k)));
	let split = 1;
	for (let k = 2; k < n; k++) if (tallest(k) < tallest(split)) split = k;
	const all = heights.map((_, i) => i);
	return n > 1 ? [all.slice(0, split), all.slice(split)] : [all];
};

export const smallOf = (src: string) => src.replace('.webp', '-small.webp');
// For an <img>: the browser takes the small copy when it is sharp enough for the screen.
export const srcsetOf = (src: string) => `${smallOf(src)} 900w, ${src} 1500w`;

// Tells transitions.ts which image in the gallery is the clicked one from the carousel.
export const printOf = (p: Project, i: number) => `print-${p.id}-${i}`;
// A folder's preview images: the first three of all its projects.
export const peekOf = (f: Field) =>
	f.projects.flatMap(imagesOf).slice(0, 3);

