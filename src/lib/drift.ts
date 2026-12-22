/* The carousels (use:drift on .carousels): slow down under the mouse, and can be grabbed and thrown.
   It steers the running CSS animations, so without this script the rows simply drift. */
export function drift(node: HTMLElement) {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	let cruise = 1; // the speed rows return to: 1, or 0.2 under the mouse

	const rows = [...node.children].map((el) => {
		const row = el as HTMLElement;
		const track = row.firstElementChild as HTMLElement;
		const anim = track.getAnimations()[0];
		const round = Number(anim.effect!.getTiming().duration);
		anim.currentTime = Number(anim.currentTime) + round * 1000; // room to be dragged backwards
		const way = getComputedStyle(track).animationDirection === 'reverse' ? 1 : -1;
		// pixels per millisecond at normal speed; a round is a quarter of the track
		const pace = () => (way * track.offsetWidth) / 4 / round;

		let rate = 1, raf = 0, last = 0;
		const ease = (now: number) => {
			const dt = Math.min(now - last, 50);
			last = now;
			rate += (cruise - rate) * (1 - Math.exp(-dt / 420));
			const done = Math.abs(cruise - rate) < 0.01;
			if (done) rate = cruise;
			anim.playbackRate = rate;
			raf = done ? 0 : requestAnimationFrame(ease);
		};
		const settle = () => {
			if (raf || held) return;
			last = performance.now();
			raf = requestAnimationFrame(ease);
		};

		let held = false, moved = false, startX = 0, x = 0, t = 0, speed = 0;
		const down = (e: PointerEvent) => {
			if (e.button) return;
			held = true;
			moved = false;
			startX = x = e.clientX;
			t = e.timeStamp;
			speed = 0;
		};
		const drag = (e: PointerEvent) => {
			if (!e.buttons) held = false; // the mouse was let go outside the row
			if (!held) return;
			if (!moved) {
				if (Math.abs(e.clientX - startX) < 6) return;
				moved = true;
				x = e.clientX;
				row.setPointerCapture(e.pointerId);
				row.classList.add('held');
				cancelAnimationFrame(raf);
				raf = 0;
				anim.playbackRate = 0;
				return;
			}
			const dx = e.clientX - x, dt = Math.max(e.timeStamp - t, 1);
			anim.currentTime = Number(anim.currentTime) + dx / pace();
			speed = speed * 0.6 + (dx / dt) * 0.4;
			x = e.clientX;
			t = e.timeStamp;
		};
		const up = (e: PointerEvent) => {
			if (!held) return;
			held = false;
			row.classList.remove('held');
			if (!moved) return;
			// held still before letting go: no throw
			rate = e.timeStamp - t > 80 ? 0 : Math.max(-60, Math.min(60, speed / pace()));
			settle();
		};
		// A throw is not a click on the image under the finger.
		const click = (e: MouseEvent) => {
			if (!moved) return;
			e.preventDefault();
			e.stopPropagation();
			moved = false;
		};
		row.addEventListener('pointerdown', down);
		row.addEventListener('pointermove', drag);
		row.addEventListener('pointerup', up);
		row.addEventListener('pointercancel', up);
		row.addEventListener('click', click, true);
		return { settle, stop: () => cancelAnimationFrame(raf) };
	});

	const hover = (to: number) => (e: PointerEvent) => {
		if (e.pointerType !== 'mouse') return;
		cruise = to;
		rows.forEach((r) => r.settle());
	};
	node.addEventListener('pointerenter', hover(0.2));
	node.addEventListener('pointerleave', hover(1));
	// The listeners go with the elements when the page changes.
	return { destroy: () => rows.forEach((r) => r.stop()) };
}
