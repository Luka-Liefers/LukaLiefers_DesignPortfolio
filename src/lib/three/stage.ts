/* One see-through canvas fixed over the page draws every 3D model on it. Each model belongs to a
   placeholder element (Model3D.svelte); every frame the model is drawn into that element's box, so it
   scrolls and resizes with the page while the browser only runs a single 3D view.
   Clips from Blender: pop (plays once on first view), idle (loops), hover (on mouse over, reversed on
   leave), open (click toggles). */
import {
	AnimationMixer,
	Box3,
	Clock,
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
	scene: Scene;
	camera: PerspectiveCamera;
	mixer?: AnimationMixer;
	actions: Record<string, AnimationAction>;
	onScreen: boolean;
	popped: boolean;
	still: boolean;
	dispose: () => void;
};

const views = new Set<View>();
const loader = new GLTFLoader();
const clock = new Clock();
let renderer: WebGLRenderer | undefined;
let raf = 0;

const io =
	typeof IntersectionObserver !== 'undefined'
		? new IntersectionObserver(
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
			)
		: undefined;

function getRenderer() {
	if (renderer) return renderer;
	renderer = new WebGLRenderer({ alpha: true, antialias: true });
	renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
	renderer.setClearColor(0x000000, 0); // fully see-through wherever no model is drawn
	renderer.setScissorTest(true);
	const c = renderer.domElement;
	c.setAttribute('aria-hidden', 'true');
	Object.assign(c.style, {
		position: 'fixed', top: '0', left: '0', pointerEvents: 'none', zIndex: '5'
	});
	document.body.appendChild(c);
	return renderer;
}

function frame() {
	raf = 0;
	const r = renderer!;
	const w = innerWidth, h = innerHeight;
	const size = r.getSize(new Vector2());
	// Size (and style) the canvas from the live window, not 100vh: on phones 100vh is the height with the
	// address bar hidden, so while the bar shows the drawing would be stretched and the models misplaced.
	if (size.x !== w || size.y !== h) r.setSize(w, h);
	r.setScissor(0, 0, w, h);
	r.clear();
	const dt = Math.min(clock.getDelta(), 0.1);
	let any = false;
	for (const v of views) {
		if (!v.onScreen) continue;
		any = true;
		if (!v.still) v.mixer?.update(dt);
		const b = v.el.getBoundingClientRect();
		if (b.width < 1 || b.height < 1 || b.bottom < 0 || b.top > h) continue;
		v.camera.aspect = b.width / b.height;
		v.camera.updateProjectionMatrix();
		const y = h - b.bottom;
		r.setViewport(b.left, y, b.width, b.height);
		r.setScissor(b.left, y, b.width, b.height);
		r.render(v.scene, v.camera);
	}
	if (any) raf = requestAnimationFrame(frame);
}

function run() {
	if (!raf && renderer) {
		clock.getDelta(); // don't jump after a pause
		raf = requestAnimationFrame(frame);
	}
}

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
export function addModel(el: HTMLElement, src: string, turn = 0, zoom = 1): () => void {
	const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const scene = new Scene();
	scene.add(new HemisphereLight(0xffffff, 0x3a3a3a, 2.2));
	const sun = new DirectionalLight(0xffffff, 2.2);
	sun.position.set(2, 4, 5);
	scene.add(sun);
	const camera = new PerspectiveCamera(28, 1, 0.1, 100);

	let open = false;
	// Inside a link, the whole link (object and label) triggers the hover.
	const target: HTMLElement = el.closest('a') ?? el;
	const enter = () => play(v, 'hover', { once: true });
	const leave = () => play(v, 'hover', { once: true, reverse: true });
	const click = () => play(v, 'open', { once: true, reverse: (open = !open) === false });

	const v: View = {
		el, scene, camera, actions: {}, onScreen: false, popped: false, still,
		dispose() {
			io?.unobserve(el);
			target.removeEventListener('pointerenter', enter);
			target.removeEventListener('pointerleave', leave);
			target.removeEventListener('click', click);
			v.mixer?.stopAllAction();
			scene.traverse((o: any) => {
				o.geometry?.dispose();
				o.material?.dispose?.();
			});
		}
	};
	views.add(v);
	getRenderer();

	loader.load(src, (gltf) => {
		if (!views.has(v)) return; // removed while loading
		gltf.scene.rotation.y = (turn * Math.PI) / 180;
		scene.add(gltf.scene);
		frameCamera(gltf.scene, camera, zoom);
		v.mixer = new AnimationMixer(gltf.scene);
		for (const clip of gltf.animations as AnimationClip[]) v.actions[clip.name] = v.mixer.clipAction(clip);
		if (still) v.mixer.update(0);
		if (!still) {
			target.addEventListener('pointerenter', enter);
			target.addEventListener('pointerleave', leave);
			target.addEventListener('click', click);
		}
		io?.observe(el);
	});

	return () => {
		views.delete(v);
		v.dispose();
		if (!views.size) {
			cancelAnimationFrame(raf);
			raf = 0;
			renderer?.setScissor(0, 0, innerWidth, innerHeight);
			renderer?.clear();
		}
	};
}
