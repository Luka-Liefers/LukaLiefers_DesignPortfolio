/* Holographic hero card (use:holo): tilt, foil and glare follow the mouse. */
export function holo(card) {
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	let rect = null;
	let frame = 0;
	// Measure once on entry: the tilted card's box changes shape, which would make the tilt jitter.
	const enter = () => (rect = card.getBoundingClientRect());
	const move = (e) => {
		if (e.pointerType === 'touch' || !rect) return;
		const x = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
		const y = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(() => {
			card.style.setProperty('--mx', x * 100 + '%');
			card.style.setProperty('--my', y * 100 + '%');
			card.style.setProperty('--rx', (0.5 - y) * 10 + 'deg');
			card.style.setProperty('--ry', (x - 0.5) * 10 + 'deg');
			card.classList.add('is-holo');
		});
	};
	const leave = () => {
		cancelAnimationFrame(frame);
		rect = null;
		card.classList.remove('is-holo');
		card.style.removeProperty('--rx');
		card.style.removeProperty('--ry');
	};
	card.addEventListener('pointerenter', enter);
	card.addEventListener('pointermove', move);
	card.addEventListener('pointerleave', leave);
	return {
		destroy() {
			cancelAnimationFrame(frame);
			card.removeEventListener('pointerenter', enter);
			card.removeEventListener('pointermove', move);
			card.removeEventListener('pointerleave', leave);
		}
	};
}
