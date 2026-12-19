(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* scroll progress + nav state */
  const nav = $("#nav"), pbar = $("#pbar");
  const onScroll = () => {
    const h = document.documentElement;
    pbar.style.transform = `scaleX(${h.scrollTop / (h.scrollHeight - h.clientHeight || 1)})`;
    nav.classList.toggle("scrolled", h.scrollTop > 40);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* mobile menu */
  const menuBtn = $("#menuBtn");
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
  });
  $$(".nav-links a").forEach((a) => a.addEventListener("click", () => { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", false); }));

  /* reveal on scroll; in-view also starts sketch drawing */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const t = e.target;
      t.classList.add("in-view");
      if (t.matches(".rv")) t.classList.add("in");
      io.unobserve(t);
    });
  }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
  $$(".rv, .pcard, .jrow, .ext").forEach((el) => io.observe(el));

  /* hero: highlights, ring, typing */
  const stage = $("#stage"), typed = $("#typed");
  setTimeout(() => stage.classList.add("go"), 900);
  function typeText(el, text, speed = 22) {
    if (reduce) { el.textContent = text; return; }
    let i = 0;
    el.textContent = "";
    el.classList.add("caret");
    const timer = setInterval(() => {
      el.textContent = text.slice(0, ++i);
      if (i >= text.length) { clearInterval(timer); el.classList.remove("caret"); }
    }, speed);
  }
  setTimeout(() => typeText(typed, typed.dataset.text), 1800);

  /* spotlight on module cards */
  $$(".mod").forEach((m) => m.addEventListener("pointermove", (e) => {
    const r = m.getBoundingClientRect();
    m.style.setProperty("--mx", `${e.clientX - r.left}px`);
    m.style.setProperty("--my", `${e.clientY - r.top}px`);
  }));

  /* extension demo: four auto-cycling steps */
  const ext = $("#ext"), stps = $$(".stp"), scenes = $$(".scene");
  let cur = 0, timer;
  function setStep(i) {
    cur = i;
    ext.dataset.step = i;
    stps.forEach((s, k) => {
      s.classList.remove("on", "done");
      if (k < i) s.classList.add("done");
      if (k === i) { void s.offsetWidth; s.classList.add("on"); }
    });
    scenes.forEach((s, k) => s.classList.toggle("on", k === i));
  }
  function loop() {
    clearInterval(timer);
    if (reduce) return;
    timer = setInterval(() => setStep((cur + 1) % stps.length), 3600);
  }
  stps.forEach((s, i) => s.addEventListener("click", () => { setStep(i); loop(); }));
  setStep(0);
  new IntersectionObserver(([e]) => (e.isIntersecting ? loop() : clearInterval(timer)), { threshold: 0.2 }).observe(ext);

  /* waitlist (front-end only: set WAITLIST_ENDPOINT to connect a backend) */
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
        const r = await fetch(WAITLIST_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: v }) });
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
