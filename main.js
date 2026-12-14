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
    photography: { dir: "photography-selected", ext: "webp", count: 9, label: "Photography" },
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
   Card gradient: the ShaderGradient scene (built from gradient/ into assets/js/gradient.js)
   renders once, off-screen, and each of the CONNECT, RESUME, highlight and 404 cards shows its own
   slice of it, like windows onto the same surface. It loads after the page has appeared;
   until then (or without WebGL) the cards keep their CSS backgrounds. Reduced motion: still frame.
   --------------------------------------------------------- */
(function () {
  const cards = document.querySelectorAll(".connect-card, .resume-card, .thumb-card, .notfound-card");
  if (!cards.length) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Phones and tablets draw the scene at half size: it's soft, so it looks the same for a quarter of the work.
  const small = window.matchMedia("(max-width: 1024px)").matches;
  const density = small ? 0.5 : 1;
  // Phones and tablets also pause the gradient while scrolling, so scrolling gets the whole phone.
  let scrolledAt = -1e9;
  if (small) addEventListener("scroll", () => (scrolledAt = performance.now()), { passive: true });
  let redraw = () => {};

  function start() {
    const host = document.createElement("div");
    host.className = "gradient-source";
    host.setAttribute("aria-hidden", "true");
    document.body.appendChild(host);
    import("./assets/js/gradient.js").then(({ mount }) => {
      mount(host, { still, density, onReady: (fn) => (redraw = fn) });
      waitForCanvas(host);
    }).catch(() => host.remove()); // no gradient: cards keep their CSS backgrounds
  }

  function waitForCanvas(host) {
    const field = host.querySelector("canvas");
    if (!field || !field.width) return requestAnimationFrame(() => waitForCanvas(host));
    const targets = [...cards].map((card) => {
      const cv = document.createElement("canvas");
      cv.className = "card-shader";
      cv.setAttribute("aria-hidden", "true");
      card.prepend(cv);
      card.classList.add("has-shader");
      return { card, cv, ctx: cv.getContext("2d") };
    });
    const SCALE = 0.5; // the card copies stay soft; half size keeps the copying cheap
    function size() {
      targets.forEach((t) => {
        t.cv.width = Math.max(1, Math.round(t.card.clientWidth * SCALE));
        t.cv.height = Math.max(1, Math.round(t.card.clientHeight * SCALE));
      });
    }
    size();
    new ResizeObserver(size).observe(document.body);
    let last = 0;
    (function loop(now) {
      requestAnimationFrame(loop); // paused by the browser in background tabs
      if (now - last < (still ? 500 : 33)) return; // ~30 fps copies; a still frame needs few
      if (now - scrolledAt < 250) return; // mid-scroll on a phone: hold the last frame
      last = now;
      const k = field.width / innerWidth; // canvas pixels per CSS pixel
      const seen = targets.filter((t) => {
        const r = t.card.getBoundingClientRect();
        return r.bottom > 0 && r.top < innerHeight;
      });
      if (!seen.length) return; // no gradient card on screen: the scene isn't drawn at all
      redraw(); // ask for the next frame; copy the one already drawn
      seen.forEach((t) => {
        const r = t.card.getBoundingClientRect();
        if (small) {
          // Each card gets its own fixed band of the scene, so nothing jumps when scrolling stops.
          // Bands come from the lower half, which is coral; the top holds the white highlight.
          const sw = field.width, sh = Math.min(field.height, (sw * r.height) / r.width);
          const lo = Math.min(field.height * 0.45, field.height - sh);
          const sy = lo + ((targets.indexOf(t) * 0.37) % 1) * (field.height - sh - lo);
          t.ctx.drawImage(field, 0, sy, sw, sh, 0, 0, t.cv.width, t.cv.height);
        } else {
          t.ctx.drawImage(field, r.left * k, r.top * k, r.width * k, r.height * k, 0, 0, t.cv.width, t.cv.height);
        }
      });
    })(0);
  }

  if (document.readyState === "complete") start();
  else addEventListener("load", start);
})();
