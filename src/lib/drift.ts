/* The carousels (use:drift on .carousels): slow down under the mouse, and can be grabbed and thrown.
   Until this script runs, the rows drift by the CSS animation in app.css; from then on it moves them itself.
   (Steering that animation instead made the row under the finger disappear in Safari on iPhone.) */
export function drift(node: HTMLElement) {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	let cruise = 1; // part of the normal speed the rows return to: 1, or 0.2 under the mouse

	const rows = [...node.children].map((el) => {
		const row = el as HTMLElement;
		const track = row.firstElementChild as HTMLElement;
		const style = getComputedStyle(track);
		const seconds = parseFloat(style.animationDuration), way = style.animationDirection === 'reverse' ? 1 : -1;
		let pos = new DOMMatrix(style.transform).m41; // carry on from where the CSS animation is
		track.style.animation = 'none';

		const round = () => track.offsetWidth / 4; // after one round the row looks the same again
		const normal = () => (way * round()) / seconds / 1000; // speeds are in pixels per millisecond
		let v = normal();

		const step = (dt: number, part: number) => {
			if (!moved) {
				v += (normal() * part - v) * (1 - Math.exp(-dt / 420));
				pos += v * dt;
			}
			const r = round();
			pos = ((pos % r) - r) % r; // always between one round to the left and 0
			track.style.transform = `translateX(${pos}px)`;
		};

		// held: pressed; moved: this press drags the row; still: no click follows, it was a drag or stopped a flying row
		let held = false, moved = false, still = false, startX = 0, startY = 0, x = 0, t = 0;
		const down = (e: PointerEvent) => {
			if (e.button || !e.isPrimary) return; // a second finger changes nothing
			held = true;
			still = Math.abs(v) > 0.1;
			if (still) v = 0;
			startX = x = e.clientX;
			startY = e.clientY;
			t = e.timeStamp;
		};
		const drag = (e: PointerEvent) => {
			if (!e.isPrimary) return;
			if (!e.buttons) held = false; // the mouse was let go outside the row
			if (!held) return;
			const dx = e.clientX - x, dt = Math.max(e.timeStamp - t, 1);
			if (!moved) {
				// A thumb swipes in a curve: up to about 55 degrees off still counts as sideways. Steeper scrolls the page.
				if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - startY) * 0.7) return;
				moved = still = true;
				row.setPointerCapture(e.pointerId);
				row.classList.add('held');
				v = dx / dt;
			} else v = v * 0.6 + (dx / dt) * 0.4;
			pos += dx;
			x = e.clientX;
			t = e.timeStamp;
		};
		const up = (e: PointerEvent) => {
			if (!e.isPrimary) return;
			row.classList.remove('held');
			// Thrown at the speed of the finger, at most 5. Held still before letting go: no throw.
			if (moved) v = e.type === 'pointerup' && e.timeStamp - t < 80 ? Math.max(-5, Math.min(5, v)) : 0;
			held = moved = false;
		};
		const click = (e: MouseEvent) => {
			if (!still) return;
			e.preventDefault();
			e.stopPropagation();
			still = false;
		};
		// Safari scrolls the page on any swipe that is not almost level, and takes the finger away from the row.
		const touch = (e: TouchEvent) => {
			if (moved && e.cancelable) e.preventDefault();
		};
		row.addEventListener('pointerdown', down);
		row.addEventListener('pointermove', drag);
		row.addEventListener('touchmove', touch, { passive: false });
		row.addEventListener('pointerup', up);
		row.addEventListener('pointercancel', up);
		row.addEventListener('click', click, true);
		return step;
	});

	let last = performance.now();
	let raf = requestAnimationFrame(function frame(now) {
		const dt = Math.max(0, Math.min(now - last, 50));
		last = now;
		// Stands still while a keyboard user is on one of the folders.
		const part = document.activeElement?.matches('.folder:focus-visible') ? 0 : cruise;
		for (const step of rows) step(dt, part);
		raf = requestAnimationFrame(frame);
	});

	const hover = (to: number) => (e: PointerEvent) => {
		if (e.pointerType === 'mouse') cruise = to;
	};
	node.addEventListener('pointerenter', hover(0.2));
	node.addEventListener('pointerleave', hover(1));
	// The listeners go with the elements when the page changes.
	return { destroy: () => cancelAnimationFrame(raf) };
}
