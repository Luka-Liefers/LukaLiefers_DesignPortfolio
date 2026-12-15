/* Card gradient: the ShaderGradient scene (built from gradient/ into static/assets/js/gradient.js)
   renders once, off-screen, and each of the CONNECT, RESUME, highlight and 404 cards shows its own
   slice of it, like windows onto the same surface. It loads after the page has appeared;
   until then (or without WebGL) the cards keep their CSS backgrounds. Reduced motion: still frame.
   Call from onMount; it returns a stop() for when the page goes away. */
export function cardGradient() {
	let stop = () => {};
	const go = () => (stop = startCardGradient());
	if (document.readyState === 'complete') go();
	else addEventListener('load', go, { once: true });
	return () => {
		removeEventListener('load', go);
		stop();
	};
}

function startCardGradient() {
	const cards = document.querySelectorAll('.connect-card, .resume-card, .thumb-card, .notfound-card');
	if (!cards.length) return () => {};
	const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
	// Phones and tablets draw the scene at half size: it's soft, so it looks the same for a quarter of the work.
	const small = matchMedia('(max-width: 1024px)').matches;
	const density = small ? 0.5 : 1;
	// Phones and tablets also pause the gradient while scrolling, so scrolling gets the whole phone.
	let scrolledAt = -1e9;
	const onScroll = () => (scrolledAt = performance.now());
	if (small) addEventListener('scroll', onScroll, { passive: true });

	let redraw = () => {};
	let root = null;
	let frame = 0;
	let resizer = null;
	let stopped = false;
	const added = [];

	const host = document.createElement('div');
	host.className = 'gradient-source';
	host.setAttribute('aria-hidden', 'true');
	document.body.appendChild(host);

	import(/* @vite-ignore */ '/assets/js/gradient.js')
		.then(({ mount }) => {
			if (stopped) return;
			root = mount(host, { still, density, onReady: (fn) => (redraw = fn) });
			waitForCanvas();
		})
		.catch(() => host.remove()); // no gradient: cards keep their CSS backgrounds

	function waitForCanvas() {
		if (stopped) return;
		const field = host.querySelector('canvas');
		if (!field || !field.width) return (frame = requestAnimationFrame(waitForCanvas));
		const targets = [...cards].map((card) => {
			const cv = document.createElement('canvas');
			cv.className = 'card-shader';
			cv.setAttribute('aria-hidden', 'true');
			card.prepend(cv);
			card.classList.add('has-shader');
			added.push({ card, cv });
			return { card, cv, ctx: cv.getContext('2d') };
		});
		const SCALE = 0.5; // the card copies stay soft; half size keeps the copying cheap
		function size() {
			targets.forEach((t) => {
				t.cv.width = Math.max(1, Math.round(t.card.clientWidth * SCALE));
				t.cv.height = Math.max(1, Math.round(t.card.clientHeight * SCALE));
			});
		}
		size();
		resizer = new ResizeObserver(size);
		resizer.observe(document.body);
		let last = 0;
		(function loop(now) {
			frame = requestAnimationFrame(loop); // paused by the browser in background tabs
			if (now - last < (still ? 500 : 33)) return; // ~30 fps copies; a still frame needs few
			if (now - scrolledAt < 250) return; // mid-scroll on a phone: hold the last frame
			last = now;
			const k = field.width / innerWidth; // canvas pixels per CSS pixel
			redraw(); // ask for the next frame; copy the one already drawn
			// Every card keeps updating, on screen or not, so a card you scroll to shows the current frame.
			targets.forEach((t, i) => {
				const r = t.card.getBoundingClientRect();
				if (!small && (r.bottom < 0 || r.top > innerHeight)) return; // desktop slices follow the screen: copied as they scroll in
				if (small) {
					// Each card gets its own fixed band of the scene, so nothing jumps when scrolling stops.
					// Bands come from the lower half, which is coral; the top holds the white highlight.
					const sw = field.width,
						sh = Math.min(field.height, (sw * r.height) / r.width);
					const lo = Math.min(field.height * 0.45, field.height - sh);
					const sy = lo + ((i * 0.37) % 1) * (field.height - sh - lo);
					t.ctx.drawImage(field, 0, sy, sw, sh, 0, 0, t.cv.width, t.cv.height);
				} else {
					t.ctx.drawImage(field, r.left * k, r.top * k, r.width * k, r.height * k, 0, 0, t.cv.width, t.cv.height);
				}
			});
		})(0);
	}

	return function stop() {
		stopped = true;
		cancelAnimationFrame(frame);
		removeEventListener('scroll', onScroll);
		resizer?.disconnect();
		added.forEach(({ card, cv }) => {
			cv.remove();
			card.classList.remove('has-shader');
		});
		root?.unmount(); // frees the WebGL context, so going back and forth doesn't pile them up
		host.remove();
	};
}
