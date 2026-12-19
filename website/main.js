(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- scroll progress, nav state, journey fill ---- */
  const nav = $("#nav"), pbar = $("#pbar"), jr = $("#jr");
  const onScroll = () => {
    const h = document.documentElement;
    pbar.style.transform = `scaleX(${h.scrollTop / (h.scrollHeight - h.clientHeight || 1)})`;
    nav.classList.toggle("scrolled", h.scrollTop > 60);
    if (jr) {
      const r = jr.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
      jr.style.setProperty("--p", p.toFixed(3));
    }
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- mobile menu ---- */
  const menuBtn = $("#menuBtn");
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  $$(".nav-links a").forEach((a) =>
    a.addEventListener("click", () => {
      nav.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", false);
    }),
  );

  /* ---- reveal + in-view ---- */
  function animateRing(ring) {
    const pct = +ring.dataset.ring || 0;
    $(".fg", ring).style.strokeDashoffset = 289 * (1 - pct / 100);
    const num = $("[data-count]", ring);
    if (reduce) { num.textContent = pct; return; }
    const t0 = performance.now(), dur = 1800;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      num.textContent = Math.round(pct * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const t = e.target;
        t.classList.add("in-view");
        if (t.matches(".rv, .step")) t.classList.add("in");
        if (t.matches(".ring")) animateRing(t);
        io.unobserve(t);
      });
    },
    { threshold: 0.2, rootMargin: "0px 0px -6% 0px" },
  );
  $$(".rv, .step, .win-body, .ext-grid, .analytics, .ring").forEach((el) => io.observe(el));

  /* ---- hero tilt follows the pointer ---- */
  const stage = $("#stage"), tilt = $("#tilt");
  if (stage && !reduce && matchMedia("(pointer:fine)").matches) {
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.setProperty("--ry", `${x * 6}deg`);
      tilt.style.setProperty("--rx", `${4 - y * 4}deg`);
    });
    stage.addEventListener("pointerleave", () => {
      tilt.style.setProperty("--ry", "0deg");
      tilt.style.setProperty("--rx", "6deg");
    });
  }

  /* ---- spotlight on module cards ---- */
  $$(".mod").forEach((m) =>
    m.addEventListener("pointermove", (e) => {
      const r = m.getBoundingClientRect();
      m.style.setProperty("--mx", `${e.clientX - r.left}px`);
      m.style.setProperty("--my", `${e.clientY - r.top}px`);
    }),
  );

  /* ---- pillars: tabs with auto-advance ---- */
  const tabs = $$(".pil-tab"), panes = $$(".pil-pane");
  let typeTimer;
  function typeIn(pane) {
    const el = $("[data-type]", pane);
    if (!el) return;
    clearInterval(typeTimer);
    const text = el.dataset.type;
    if (reduce) { el.textContent = text; return; }
    let i = 0;
    el.textContent = "";
    el.classList.add("caret");
    typeTimer = setInterval(() => {
      el.textContent = text.slice(0, ++i);
      if (i >= text.length) { clearInterval(typeTimer); el.classList.remove("caret"); }
    }, 22);
  }
  function show(i) {
    tabs.forEach((t, k) => {
      const on = k === i;
      t.classList.toggle("on", on);
      t.setAttribute("aria-selected", on);
      const bar = $(".bar", t);
      bar.style.animation = "none";
      void bar.offsetWidth;
      bar.style.animation = "";
    });
    panes.forEach((p, k) => p.classList.toggle("on", k === i));
    typeIn(panes[i]);
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => show(i));
    t.addEventListener("pointerenter", () => tabs.forEach((x) => x.classList.add("paused")));
    t.addEventListener("pointerleave", () => tabs.forEach((x) => x.classList.remove("paused")));
    $(".bar", t).addEventListener("animationend", () => {
      if (t.classList.contains("on")) show((i + 1) % tabs.length);
    });
  });
  typeIn(panes[0]);

  /* ---- waitlist (front-end only: set WAITLIST_ENDPOINT to connect a backend) ---- */
  const WAITLIST_ENDPOINT = "";
  const form = $("#wl"), msg = $("#wlMsg"), email = $("#email");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const v = email.value.trim();
    msg.classList.remove("err");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
      msg.textContent = "Please enter a valid email address.";
      msg.classList.add("err");
      email.focus();
      return;
    }
    try {
      if (WAITLIST_ENDPOINT) {
        const r = await fetch(WAITLIST_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: v }),
        });
        if (!r.ok) throw new Error(String(r.status));
      }
      msg.textContent = "You're on the list. We'll be in touch soon.";
      form.reset();
    } catch {
      msg.textContent = "Something went wrong. Please try again.";
      msg.classList.add("err");
    }
  });
})();
