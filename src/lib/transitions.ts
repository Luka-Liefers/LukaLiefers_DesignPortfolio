/* Page changes, on top of the browser's own View Transitions; browsers without it just switch pages.
     open  a folder's page slides up out of its folder, as one sheet; the other folders sink away
     back  the open page slides down, the folders come up again
     swap  a short fade, also for a link to one project further down a folder's page; on Visual Works the rows glide in and the folders rise
   Everything moves by transform and opacity only, and the 3D models wait until it is done (settled):
   building one takes the browser ~0.1 s, in which other animations would freeze.
   The styles are in app.css under "PAGE CHANGES". */
import type { OnNavigate } from '@sveltejs/kit';

const FIELD = '/visual-works/[id]';
const EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';
let current: ViewTransition | undefined;
let moving: Promise<unknown> = Promise.resolve();
export const settled = () => moving;

// The names an element has during one page change.
let named: HTMLElement[] = [];
const name = (el: HTMLElement | null | undefined, as: string, cls = '') => {
	if (!el) return;
	el.style.setProperty('view-transition-name', as);
	el.style.setProperty('view-transition-class', cls || 'none');
	named.push(el);
};
const unname = () => {
	for (const el of named) for (const p of ['view-transition-name', 'view-transition-class']) el.style.removeProperty(p);
	named = [];
};

export function travel(nav: OnNavigate): Promise<void> | void {
	if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	// Phones already animate their own swipe back.
	if (nav.type === 'popstate' && matchMedia('(hover: none)').matches) return;
	if (nav.from?.url.pathname === nav.to?.url.pathname) return;

	const html = document.documentElement;
	const move = nav.to?.route.id === FIELD && !nav.to.url.hash ? 'open' : nav.from?.route.id === FIELD ? 'back' : 'swap';
	unname();

	// Opening: the folder that leads there, its title, and the slide that was clicked, with their places on screen.
	const folder = move === 'open' ? document.querySelector<HTMLElement>(`a.folder[href="${nav.to!.url.pathname}"]`) : null;
	const title = folder?.querySelector<HTMLElement>('.folder-title > span');
	const slide = folder && document.querySelector<HTMLElement>('.slide.picked');
	const from = { sheet: folder?.getBoundingClientRect(), title: title?.getBoundingClientRect(), slide: slide?.getBoundingClientRect() };
	name(folder, 'sheet');
	name(title, 'sheet-title');
	name(slide, 'sheet-image');
	let side = 'under'; // folders before the opened one lie under it, the ones after it on top
	document.querySelectorAll<HTMLElement>('.folders .folder').forEach((el, i) => {
		if (el === folder) side = 'over';
		else if (folder) name(el, `folder-${i}`, side);
	});

	return new Promise((resolve) => {
		html.dataset.move = move;
		let article: HTMLElement | null = null;
		const t = document.startViewTransition(async () => {
			if (current === t) unname();
			resolve();
			await nav.complete.catch(() => {}); // clicked on to another page before this one was there
			if (current !== t) return;
			if (move === 'open') {
				article = document.querySelector<HTMLElement>('article.folder');
				article?.classList.add('arriving');
				name(article, 'sheet');
				name(article?.querySelector<HTMLElement>('.folder-title > span'), 'sheet-title');
				const image = slide && article?.querySelector<HTMLElement>(`[data-print="${slide.dataset.print}"]`);
				if (image && image.getBoundingClientRect().top < innerHeight) name(image, 'sheet-image');
				document.querySelector('.folder-side')?.animate({ opacity: [0, 1] }, { duration: 300, delay: 250, fill: 'backwards' });
			} else arrive(move);
		});
		current = t;
		moving = t.finished.catch(() => {});
		t.ready.then(() => {
			if (!article) return;
			for (const [as, old] of [['sheet', from.sheet], ['sheet-title', from.title], ['sheet-image', from.slide]] as const) {
				const el = named.find((el) => el.style.getPropertyValue('view-transition-name') === as);
				if (el) glide(as, old, el.getBoundingClientRect());
			}
		}).catch(() => {}); // skipped, e.g. in a hidden tab: the page still changes
		moving.then(() => {
			article?.classList.remove('arriving');
			if (current !== t) return; // a newer page change has taken over
			unname();
			delete html.dataset.move;
		});
	});
}

// Slide from the old place to the new one. The browser's own version also animates width and height, which stutters.
function glide(as: string, old: DOMRect | undefined, now: DOMRect) {
	const pseudoElement = `::view-transition-group(${as})`;
	const { e, f } = new DOMMatrix(getComputedStyle(document.documentElement, pseudoElement).transform);
	const [x, y] = old ? [old.left - now.left, old.top - now.top] : [0, innerHeight - now.top];
	const scale = old && as !== 'sheet' ? old.width / now.width : 1;
	document.documentElement.animate(
		{ transform: [`translate(${e + x}px, ${f + y}px) scale(${scale})`, `translate(${e}px, ${f}px) scale(1)`] },
		{ duration: 600, easing: EASE, fill: 'both', pseudoElement }
	);
}

// Visual Works comes in piece by piece. These are the real elements, so they run on into their normal state.
function arrive(move: string) {
	document.querySelectorAll('.folders .folder').forEach((el, i) =>
		el.animate({ translate: ['0 110%', '0 0'] }, { duration: 600, delay: 150 + i * 50, easing: EASE, fill: 'backwards' })
	);
	if (move === 'swap')
		document.querySelectorAll('.carousel').forEach((el, i) =>
			el.animate({ translate: [i ? '-100vw 0' : '100vw 0', '0 0'] }, { duration: 1000, delay: 80, easing: EASE, fill: 'backwards' })
		);
}
