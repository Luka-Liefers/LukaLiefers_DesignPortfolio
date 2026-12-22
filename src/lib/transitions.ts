/* Page changes where things travel instead of blinking away (the browser's own View Transitions).
   The layout calls this on every navigation. It only marks <html> with the kind of move and its phase;
   which elements travel, and how, is in app.css under "PAGE CHANGES". Browsers without it just switch pages.
     data-move:  open  a folder grows into its page     data-phase:  old  the page being left
                 back  an open folder drops away                     new  the page being shown
                 swap  everything else */
import type { OnNavigate } from '@sveltejs/kit';

const FIELD = '/visual-works/[id]';
let current: ViewTransition | undefined;

export function travel(nav: OnNavigate): Promise<void> | void {
	if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	// Phones already animate their own swipe back.
	if (nav.type === 'popstate' && matchMedia('(hover: none)').matches) return;
	if (nav.from?.url.pathname === nav.to?.url.pathname) return;

	const html = document.documentElement;
	const move = nav.to?.route.id === FIELD ? 'open' : nav.from?.route.id === FIELD ? 'back' : 'swap';
	return new Promise((resolve) => {
		html.dataset.move = move;
		html.dataset.phase = 'old';
		// The images that leave this page. Only these fly to the gallery; the others come along with the folder.
		const leaving = new Set(
			[...document.querySelectorAll('.folder-peek img, .next-peek img, .slide.picked')]
				.map((el) => getComputedStyle(el).viewTransitionName)
		);
		const t = document.startViewTransition(async () => {
			resolve();
			await nav.complete.catch(() => {}); // clicked on to another page before this one was there
			if (current !== t) return;
			for (const el of document.querySelectorAll<HTMLElement>('.gallery .print'))
				el.classList.toggle('carried', leaving.has(el.style.getPropertyValue('--go').trim()));
			html.dataset.phase = 'new';
		});
		current = t;
		t.ready.catch(() => {}); // skipped, e.g. in a hidden tab: the page still changes
		t.finished.finally(() => {
			if (current !== t) return; // a newer page change has taken over
			delete html.dataset.move;
			delete html.dataset.phase;
		});
	});
}
