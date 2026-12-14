/* ---------------------------------------------------------
   RESUME block letters (homepage) — each letter nudges to a
   small random offset on hover and eases back on leave,
   matching the behaviour on lukaliefers.nl.
   --------------------------------------------------------- */
(function () {
  const letters = document.querySelectorAll(".resume-card .letter");
  letters.forEach((letter) => {
    letter.addEventListener("mouseenter", (e) => {
      const x = (Math.random() - 0.5) * 20;
      const y = (Math.random() - 0.5) * 20;
      e.currentTarget.style.transform = `translate(${x}px, ${y}px)`;
    });
    letter.addEventListener("mouseleave", (e) => {
      e.currentTarget.style.transform = "translate(0, 0)";
    });
  });
})();

/* ---------------------------------------------------------
   Holographic hero card — tilt, foil and glare follow the mouse.
   --------------------------------------------------------- */
(function () {
  const card = document.querySelector(".hero-card");
  if (!card || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let rect = null;
  let frame = 0;
  // Measure once on entry: the tilted card's box changes shape, which would make the tilt jitter.
  card.addEventListener("pointerenter", () => {
    rect = card.getBoundingClientRect();
  });
  card.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" || !rect) return;
    const x = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    const y = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      card.style.setProperty("--mx", x * 100 + "%");
      card.style.setProperty("--my", y * 100 + "%");
      card.style.setProperty("--rx", (0.5 - y) * 10 + "deg");
      card.style.setProperty("--ry", (x - 0.5) * 10 + "deg");
      card.classList.add("is-holo");
    });
  });
  card.addEventListener("pointerleave", () => {
    cancelAnimationFrame(frame);
    rect = null;
    card.classList.remove("is-holo");
    card.style.removeProperty("--rx");
    card.style.removeProperty("--ry");
  });
})();

/* ---------------------------------------------------------
   Resume accordion — click an item bar to expand its details.
   --------------------------------------------------------- */
(function () {
  const bars = document.querySelectorAll(".item-bar");
  bars.forEach((bar) => {
    const wrapper = bar.querySelector(".item-details-wrapper");
    const header = bar.querySelector(".item-bar-header");
    if (!wrapper || !header) return;

    header.addEventListener("click", () => {
      const isOpen = bar.classList.contains("expanded");

      const list = bar.closest(".item-list");
      if (list) {
        list.querySelectorAll(".item-bar.expanded").forEach((other) => {
          if (other !== bar) {
            other.classList.remove("expanded");
            other.querySelector(".item-bar-header").setAttribute("aria-expanded", "false");
            const w = other.querySelector(".item-details-wrapper");
            if (w) w.classList.remove("open");
          }
        });
      }

      bar.classList.toggle("expanded", !isOpen);
      header.setAttribute("aria-expanded", !isOpen);
      wrapper.classList.toggle("open", !isOpen);
    });
  });
})();

/* ---------------------------------------------------------
   Visual Works — project accordion with image carousels.
   Opening a project expands it and shows a carousel that
   cycles through every image in that project's folder: large in
   the left column on desktop, inline under the text on phones.
   --------------------------------------------------------- */
(function () {
  const projectBars = document.querySelectorAll(".project-bar");
  const imageArea = document.querySelector(".image-area");
  if (!projectBars.length) return;

  // Each Visuals category folder, with its sequential image count + extension.
  const FOLDERS = {
    illustration: { dir: "illustration", ext: "webp", count: 3, label: "Illustration" },
    photography: { dir: "photography", ext: "webp", count: 31, label: "Photography" },
    "3d-modeling": { dir: "3d-modeling", ext: "webp", count: 1, label: "3D modeling" },
    branding: { dir: "branding", ext: "webp", count: 2, label: "Branding" },
  };

  function imagesFor(bar) {
    const cfg = FOLDERS[bar.getAttribute("data-project")];
    if (cfg) {
      return Array.from(
        { length: cfg.count },
        (_, i) => "assets/img/" + cfg.dir + "/" + (i + 1) + "." + cfg.ext
      );
    }
    const single = bar.getAttribute("data-image");
    return single && single !== "placeholder" ? [single] : [];
  }

  // Build a carousel inside `container`. Returns a stop() that clears its timer and listeners.
  function makeCarousel(container, images, alt) {
    container.innerHTML = "";
    if (!images.length) return function () {};

    const wrap = document.createElement("div");
    wrap.className = "carousel";

    const img = document.createElement("img");
    img.className = "carousel-img";
    img.src = images[0];
    wrap.appendChild(img);

    let idx = 0;
    let timer = null;
    let counter = null;
    let hovered = false;

    function stopAuto() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }
    // Auto-advance only while the carousel is visible and not being hovered;
    // the `timer` guard prevents stacking a second interval.
    function startAuto() {
      if (images.length < 2 || timer || hovered || document.hidden) return;
      timer = setInterval(() => show(idx + 1), 5000);
    }
    function onEnter() {
      hovered = true;
      stopAuto();
    }
    function onLeave() {
      hovered = false;
      startAuto();
    }
    // Pause while the browser tab is in the background; resume on return.
    function onVisibility() {
      if (document.hidden) stopAuto();
      else startAuto();
    }
    const pad = (n) => String(n).padStart(2, "0");
    function show(i) {
      idx = (i + images.length) % images.length;
      img.classList.remove("is-fade");
      void img.offsetWidth; // restart the fade animation
      img.src = images[idx];
      img.alt = images.length > 1 ? alt + ", image " + (idx + 1) + " of " + images.length : alt;
      img.classList.add("is-fade");
      if (counter) counter.textContent = pad(idx + 1) + " / " + pad(images.length);
      // Warm the cache with the next image so the following slide appears instantly.
      if (images.length > 1) new Image().src = images[(idx + 1) % images.length];
    }

    if (images.length > 1) {
      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "carousel-btn carousel-prev";
      prevBtn.setAttribute("aria-label", "Previous image");
      prevBtn.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "carousel-btn carousel-next";
      nextBtn.setAttribute("aria-label", "Next image");
      nextBtn.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

      counter = document.createElement("div");
      counter.className = "carousel-counter";

      prevBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        show(idx - 1);
        stopAuto();
        startAuto();
      });
      nextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        show(idx + 1);
        stopAuto();
        startAuto();
      });

      // Own row above the image, so the buttons stay put when the frame changes shape.
      const controls = document.createElement("div");
      controls.className = "carousel-controls";
      controls.append(prevBtn, counter, nextBtn);
      container.appendChild(controls);
      container.addEventListener("mouseenter", onEnter);
      container.addEventListener("mouseleave", onLeave);
      document.addEventListener("visibilitychange", onVisibility);
    }

    container.appendChild(wrap);
    show(0);
    startAuto();
    // Tear-down: stop the timer and drop the listeners (the container outlives this carousel).
    return function () {
      stopAuto();
      document.removeEventListener("visibilitychange", onVisibility);
      container.removeEventListener("mouseenter", onEnter);
      container.removeEventListener("mouseleave", onLeave);
    };
  }

  let carouselStop = null;

  // Desktop: the big viewer in the left column. Phones and tablets: inline under the project text.
  const wide = window.matchMedia("(min-width: 901px)");
  function buildPreview(bar) {
    if (carouselStop) {
      carouselStop();
      carouselStop = null;
    }
    const slot = wide.matches && imageArea ? imageArea : bar.querySelector(".project-carousel");
    const cfg = FOLDERS[bar.getAttribute("data-project")];
    if (slot) carouselStop = makeCarousel(slot, imagesFor(bar), cfg ? cfg.label : "");
  }
  wide.addEventListener("change", () => {
    const open = document.querySelector(".project-bar.expanded");
    if (open) buildPreview(open);
  });

  // Expand one project (collapsing the rest) and build its carousel.
  function openBar(bar) {
    projectBars.forEach((other) => {
      const w = other.querySelector(".project-details-wrapper");
      const isTarget = other === bar;
      other.classList.toggle("expanded", isTarget);
      other.querySelector(".project-bar-header").setAttribute("aria-expanded", isTarget);
      if (w) w.classList.toggle("open", isTarget);
    });
    buildPreview(bar);
  }

  projectBars.forEach((bar) => {
    const wrapper = bar.querySelector(".project-details-wrapper");
    if (!wrapper) return;
    const header = bar.querySelector(".project-bar-header");
    header.addEventListener("click", () => {
      if (bar.classList.contains("expanded")) {
        // Collapse: stop the carousel; the left highlight image stays.
        bar.classList.remove("expanded");
        header.setAttribute("aria-expanded", "false");
        wrapper.classList.remove("open");
        if (carouselStop) {
          carouselStop();
          carouselStop = null;
        }
      } else {
        openBar(bar);
      }
    });
  });

  // On load, open the project named in the URL (?project=slug) if present,
  // e.g. when arriving from a highlight card on the home page.
  const slug = new URLSearchParams(window.location.search).get("project");
  const target =
    (slug &&
      Array.from(projectBars).find(
        (b) => b.getAttribute("data-project") === slug
      )) ||
    document.querySelector(".project-bar.expanded") ||
    projectBars[0];

  if (target) {
    openBar(target);
    // Bring the chosen project into view if it isn't the first one.
    if (slug && target !== projectBars[0]) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }
})();

/* ---------------------------------------------------------
   Card gradient: one slow WebGL wave (dark, coral, white, grain) drawn once per frame
   and shown through the CONNECT, RESUME and highlight cards, like windows onto the same surface.
   Without WebGL the cards keep their CSS backgrounds; with reduced motion it is a still frame.
   --------------------------------------------------------- */
(function () {
  const cards = document.querySelectorAll(".connect-card, .resume-card, .thumb-card");
  if (!cards.length) return;
  const field = document.createElement("canvas");
  const gl = field.getContext("webgl", { antialias: false, alpha: false });
  if (!gl) return;

  const vert = "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";
  const frag = `precision mediump float;
uniform vec2 uRes; uniform float uTime;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; } return v; }
void main() {
  vec2 uv = gl_FragCoord.xy / uRes.y;
  float c = cos(-1.05), s = sin(-1.05);
  uv = mat2(c, -s, s, c) * uv;
  float t = uTime * 0.075;
  vec2 q = vec2(fbm(uv * 1.5 + t), fbm(uv * 1.5 - t + 3.1));
  float n = fbm(uv * vec2(1.5, 0.8) + q * 1.5 + vec2(t * 0.6, 0.0));
  vec3 col = mix(vec3(0.0), vec3(0.102), smoothstep(0.05, 0.25, n));
  col = mix(col, vec3(1.0, 0.369, 0.357), smoothstep(0.3, 0.55, n));
  col = mix(col, vec3(1.0), smoothstep(0.66, 0.85, n) * 0.6);
  col = col * 1.1 + (hash(gl_FragCoord.xy) - 0.5) * 0.08;
  gl_FragColor = vec4(col, 1.0);
}`;
  function shader(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, vert));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const uRes = gl.getUniformLocation(prog, "uRes");
  const uTime = gl.getUniformLocation(prog, "uTime");

  const SCALE = 0.5; // half resolution: the wave is soft, so this halves the GPU work unseen
  const targets = [...cards].map((card) => {
    const cv = document.createElement("canvas");
    cv.className = "card-shader";
    cv.setAttribute("aria-hidden", "true");
    card.prepend(cv);
    card.classList.add("has-shader");
    return { card, cv, ctx: cv.getContext("2d") };
  });

  function size() {
    field.width = Math.ceil(innerWidth * SCALE);
    field.height = Math.ceil(innerHeight * SCALE);
    gl.viewport(0, 0, field.width, field.height);
    gl.uniform2f(uRes, field.width, field.height);
    targets.forEach((t) => {
      t.cv.width = Math.max(1, Math.round(t.card.clientWidth * SCALE));
      t.cv.height = Math.max(1, Math.round(t.card.clientHeight * SCALE));
    });
  }

  function draw(time) {
    gl.uniform1f(uTime, 8 + time / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    targets.forEach((t) => {
      const r = t.card.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return; // off screen: skip
      t.ctx.drawImage(field, r.left * SCALE, r.top * SCALE, r.width * SCALE, r.height * SCALE, 0, 0, t.cv.width, t.cv.height);
    });
  }

  size();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    draw(0);
    new ResizeObserver(() => { size(); draw(0); }).observe(document.body);
    return;
  }
  new ResizeObserver(size).observe(document.body);
  addEventListener("resize", size);
  let last = 0;
  (function loop(now) {
    requestAnimationFrame(loop); // the browser pauses this in background tabs
    if (now - last < 33) return; // about 30 fps is plenty for a slow wave
    last = now;
    draw(now);
  })(0);
})();
