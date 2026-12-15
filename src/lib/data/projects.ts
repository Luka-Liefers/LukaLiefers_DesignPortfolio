/* The Visual Works projects. The home page's highlight cards and the Visual Works page both read this list.
   Slideshow images live in static/assets/img/<folder>/1.webp … <count>.webp.
   When photos change but keep their numbers, rename the folder: browsers cache images for a week. */
export type Project = {
	id: string;
	title: string;
	year: string;
	subtitle: string;
	hook: string;
	facts: [label: string, value: string][];
	tags: string[];
	thumbnail: string;
	folder: string;
	count: number;
	tone: 'coral' | 'grey' | 'dark'; // folder colour on Visual Works
};

export const projects: Project[] = [
	{
		id: 'illustration',
		title: 'Illustration',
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
		thumbnail: '/assets/img/illustration.webp',
		folder: 'illustration',
		count: 3,
		tone: 'coral'
	},
	{
		id: 'photography',
		title: 'Photography',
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
		thumbnail: '/assets/img/photography.webp',
		folder: 'photography-selected',
		count: 9,
		tone: 'grey'
	},
	{
		id: '3d-modeling',
		title: '3D Modeling',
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
		thumbnail: '/assets/img/modeling.webp',
		folder: '3d-modeling',
		count: 1,
		tone: 'dark'
	},
	{
		id: 'branding',
		title: 'Branding',
		year: '2026',
		subtitle: 'A cohesive brand identity for a creative workshop',
		hook: 'Campfire: a logo that crosses the Dutch fire service emblem with a classic campfire.',
		facts: [
			['Role', 'Brand designer'],
			['For', 'Concept identity for a workshop']
		],
		tags: ['Branding', 'Visual Identity', 'Print Design'],
		thumbnail: '/assets/img/branding.webp',
		folder: 'branding',
		count: 2,
		tone: 'coral'
	}
];

export const imagesOf = (p: Project) =>
	Array.from({ length: p.count }, (_, i) => `/assets/img/${p.folder}/${i + 1}.webp`);
