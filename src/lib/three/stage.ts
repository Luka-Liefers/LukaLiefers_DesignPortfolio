/* Each 3D model draws on its own small see-through canvas inside its placeholder element
   (Model3D.svelte), so it scrolls with the page natively, like an image. (A single canvas fixed over the
   window lagged and jittered on phones: it had to chase the page's scroll position a frame late.)
   One shared loop animates every model that is on screen.
   Clips from Blender: pop (plays once on first view), idle (loops), hover (on mouse over, reversed on
   leave), open (click toggles; on a side that can be turned away, it plays each time that side comes up;
   in the menu bar it plays on mouse over, and nothing else moves). */
import {
	AnimationMixer,
	Box3,
	DirectionalLight,
	HemisphereLight,
	LoopOnce,
	PerspectiveCamera,
	Scene,
	Sphere,
	Vector2,
	Vector3,
	WebGLRenderer,
	type AnimationAction,
	type AnimationClip,
	type Object3D
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

type View = {
	el: HTMLElement;
	renderer: WebGLRenderer;
	scene: Scene;
	camera: PerspectiveCamera;
	model?: Object3D;
	turn: number;
	mixer?: AnimationMixer;
	actions: Record<string, AnimationAction>;
	onScreen: boolean;
	popped: boolean;
	still: boolean;
	asleep: boolean; // on a side that is turned away: not drawn
	menu?: boolean;
	dispose: () => void;
};

const views = new Set<View>();
const loader = new GLTFLoader();
let raf = 0, last = 0;

// The mouse, which the models turn toward a little. Touch leaves them facing their own way.
let mouse: { x: number; y: number } | undefined;
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') mouse = { x: e.clientX, y: e.clientY }; }, { passive: true });

function look(v: View, dt: number) {
	if (!v.model || !mouse) return;
	const r = v.el.getBoundingClientRect();
	const x = (mouse.x - r.left - r.width / 2) / innerWidth, y = (mouse.y - r.top - r.height / 2) / innerHeight;
	const k = 1 - Math.exp(-dt * 5);
	v.model.rotation.y += (v.turn + x * 0.9 - v.model.rotation.y) * k;
	v.model.rotation.x += (y * 0.35 - v.model.rotation.x) * k;
}

const io = new IntersectionObserver(
	(entries) => {
		for (const e of entries) {
			const v = [...views].find((v) => v.el === e.target);
			if (!v) continue;
			v.onScreen = e.isIntersecting;
			if (v.onScreen && !v.popped) pop(v);
		}
		run();
	},
	{ rootMargin: '100px' }
);

function frame() {
	raf = 0;
	const now = performance.now(), dt = Math.min((now - last) / 1000, 0.1);
	last = now;
	let any = false;
	for (const v of views) {
		if (!v.onScreen || v.asleep) continue;
		if (!v.still) {
			any = true;
			v.mixer?.update(dt);
			if (!v.menu) look(v, dt);
		}
		const w = v.el.clientWidth, h = v.el.clientHeight;
		if (w < 1 || h < 1) continue;
		const size = v.renderer.getSize(new Vector2());
		if (size.x !== w || size.y !== h) {
			v.renderer.setSize(w, h);
			v.camera.aspect = w / h;
			v.camera.updateProjectionMatrix();
		}
		v.renderer.render(v.scene, v.camera);
		v.el.classList.add('drawn');
	}
	if (any) raf = requestAnimationFrame(frame);
}

// Models that stand still are drawn once here, each time they come into view or the window changes size.
function run() {
	if (!raf && views.size) {
		last = performance.now(); // don't jump after a pause
		raf = requestAnimationFrame(frame);
	}
}

addEventListener('resize', run);

function play(v: View, name: string, opts: { once?: boolean; reverse?: boolean } = {}) {
	const a = v.actions[name];
	if (!a) return;
	if (opts.once) {
		a.setLoop(LoopOnce, 1);
		a.clampWhenFinished = true;
	}
	a.paused = false;
	a.timeScale = opts.reverse ? -1 : 1;
	if (!a.isRunning()) {
		if (opts.reverse) a.time = a.getClip().duration;
		a.play();
	}
}

function pop(v: View) {
	if (!v.mixer) return; // not loaded yet: pops once it is
	v.popped = true;
	if (v.still || !v.actions.pop) return play(v, 'idle');
	play(v, 'pop', { once: true });
	v.mixer.addEventListener('finished', function next(e) {
		if (e.action !== v.actions.pop) return;
		v.mixer!.removeEventListener('finished', next);
		play(v, 'idle');
	});
}

// Frame the model: camera a little above centre, far enough that the whole model (plus room for its
// animations) fits whichever way the box is shaped.
function frameCamera(root: Object3D, camera: PerspectiveCamera, zoom: number) {
	const sphere = new Box3().setFromObject(root).getBoundingSphere(new Sphere());
	const r = (sphere.radius * 1.12) / zoom; // room for hover and open, which lift parts out of the folder
	const dist = r / Math.sin((camera.fov * Math.PI) / 360);
	const dir = new Vector3(0.35, 0.3, 1).normalize();
	camera.position.copy(sphere.center).addScaledVector(dir, dist);
	camera.near = dist / 20;
	camera.far = dist * 4;
	camera.lookAt(sphere.center);
}

// turn: degrees to rotate the model around its vertical axis, so objects can face different ways.
// zoom: above 1 frames closer, for models whose loose parts spread far from the main object.
// shown: only for a model on something that turns over; tells whether its side is up (see show).
// menu: the logo as a button on the dark menu bar: in coral, and still until the mouse is over it.
export function addModel(el: HTMLElement, src: string, turn = 0, zoom = 1, shown?: boolean, menu?: boolean) {
	const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const scene = new Scene();
	scene.add(new HemisphereLight(0xffffff, 0x3a3a3a, 2.2));
	const sun = new DirectionalLight(0xffffff, 2.2);
	sun.position.set(2, 4, 5);
	scene.add(sun);
	const camera = new PerspectiveCamera(28, 1, 0.1, 100);
	const renderer = new WebGLRenderer({ alpha: true, antialias: true });
	renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
	renderer.setClearColor(0x000000, 0); // see-through around the model
	Object.assign(renderer.domElement.style, { display: 'block', width: '100%', height: '100%', pointerEvents: 'none' });
	el.appendChild(renderer.domElement);

	let open = false;
	// Inside a link, the whole link (object and label) triggers the hover.
	const target: HTMLElement = el.closest('a') ?? el;
	const hover = (reverse: boolean) => {
		play(v, menu ? 'open' : 'hover', { once: true, reverse });
		if (!menu) return;
		v.still = false; // until the clip has finished
		run();
	};
	const enter = () => hover(false);
	const leave = () => hover(true);
	const click = () => play(v, 'open', { once: true, reverse: (open = !open) === false });

	const v: View = {
		el, renderer, scene, camera, turn: (turn * Math.PI) / 180, actions: {}, onScreen: false, popped: !!menu, still: still || !!menu, asleep: shown === false, menu,
		dispose() {
			io.unobserve(el);
			target.removeEventListener('pointerenter', enter);
			target.removeEventListener('pointerleave', leave);
			target.removeEventListener('click', click);
			v.mixer?.stopAllAction();
			scene.traverse((o: any) => {
				o.geometry?.dispose();
				o.material?.dispose?.();
			});
			renderer.dispose();
			renderer.forceContextLoss(); // free the browser's WebGL slot right away
			renderer.domElement.remove();
		}
	};
	views.add(v);

	loader.load(src, (gltf) => {
		if (!views.has(v)) return; // removed while loading
		gltf.scene.rotation.y = v.turn;
		v.model = gltf.scene;
		// The fronts are painted about 4% bright, in slightly different shades: this turns them coral and keeps the shades.
		if (menu) gltf.scene.traverse((o: any) => {
			if (!o.name.endsWith('_front')) return;
			o.material = o.material.clone();
			o.material.color.set('#ff5e5b').multiplyScalar(22);
		});
		scene.add(gltf.scene);
		frameCamera(gltf.scene, camera, zoom);
		v.mixer = new AnimationMixer(gltf.scene);
		for (const clip of gltf.animations as AnimationClip[]) v.actions[clip.name] = v.mixer.clipAction(clip);
		if (still && shown !== undefined && v.actions.open) v.actions.open.play().time = v.actions.open.getClip().duration;
		if (still) v.mixer.update(0);
		if (shown) show(true);
		// On the card the mouse is always over the model: it would never come to rest.
		if (!still && shown === undefined) {
			target.addEventListener('pointerenter', enter);
			target.addEventListener('pointerleave', leave);
			if (!menu) target.addEventListener('click', click);
			else {
				v.mixer.addEventListener('finished', () => (v.still = true));
				if (target.matches(':hover')) enter(); // the mouse was there before the model
			}
		}
		io.observe(el);
	}, undefined, () => el.classList.add('failed'));

	// Its side comes up: play the open clip once it faces the visitor. Turned away: start over, unseen.
	let timer: ReturnType<typeof setTimeout> | undefined;
	function show(on: boolean) {
		shown = on;
		clearTimeout(timer);
		if (on) {
			v.asleep = false;
			run();
		}
		timer = setTimeout(() => {
			if (on) return still || play(v, 'open', { once: true });
			v.asleep = true;
			if (!still) v.actions.open?.stop();
		}, 500);
	}

	const remove = () => {
		clearTimeout(timer);
		views.delete(v);
		v.dispose();
		if (!views.size) {
			cancelAnimationFrame(raf);
			raf = 0;
		}
	};
	return { remove, show };
}
