/* Mahir Thakkar — portfolio interactions */
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Boot ---------- */
  const boot = $("#boot");
  const seen = sessionStorage.getItem("mt-booted");
  if (reduceMotion || seen) {
    boot.classList.add("is-done");
  } else {
    document.body.classList.add("is-booting");
    const line = $("[data-boot]");
    const steps = ["> initializing mahir.thakkar", "> loading modules ▸ cad · robotics · chess", "> ready"];
    steps.forEach((t, i) => setTimeout(() => (line.textContent = t), i * 330));
    setTimeout(() => {
      boot.classList.add("is-done");
      document.body.classList.remove("is-booting");
      sessionStorage.setItem("mt-booted", "1");
    }, 1050);
  }

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );
  $$(".reveal").forEach((el, i) => {
    // light stagger for siblings
    const sibs = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
    el.style.transitionDelay = `${Math.min(sibs.indexOf(el), 6) * 70}ms`;
    io.observe(el);
  });

  /* ---------- Count-up numbers ---------- */
  const countIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const end = parseFloat(el.dataset.count);
        const dec = parseInt(el.dataset.dec || "0", 10);
        if (reduceMotion) { el.textContent = end.toFixed(dec); return; }
        const dur = 1400;
        const t0 = performance.now();
        const tick = (t) => {
          const p = Math.min((t - t0) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = (end * eased).toFixed(dec);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        countIO.unobserve(el);
      });
    },
    { threshold: 0.6 }
  );
  $$("[data-count]").forEach((el) => countIO.observe(el));

  /* ---------- Role text scramble ---------- */
  const roles = [
    "Mechatronics & Robotics",
    "Building MechaCAD",
    "FIDE-rated chess player",
    "Marathon finisher",
    "Python · Arduino · CAD",
  ];
  const roleEl = $("#role");
  const glyphs = "!<>-_\\/[]{}—=+*^?#01";
  let roleIdx = 0;
  function scrambleTo(text) {
    const from = roleEl.textContent;
    const len = Math.max(from.length, text.length);
    const queue = [];
    for (let i = 0; i < len; i++) {
      const start = Math.floor(Math.random() * 18);
      const end = start + Math.floor(Math.random() * 18) + 6;
      queue.push({ from: from[i] || "", to: text[i] || "", start, end, ch: "" });
    }
    let frame = 0;
    const update = () => {
      let out = "";
      let done = 0;
      for (const q of queue) {
        if (frame >= q.end) { done++; out += q.to; }
        else if (frame >= q.start) {
          if (!q.ch || Math.random() < 0.3) q.ch = glyphs[Math.floor(Math.random() * glyphs.length)];
          out += `<span style="color:var(--accent);opacity:.7">${q.ch}</span>`;
        } else out += q.from;
      }
      roleEl.innerHTML = out;
      if (done < queue.length) { frame++; requestAnimationFrame(update); }
    };
    update();
  }
  if (!reduceMotion) {
    setInterval(() => {
      roleIdx = (roleIdx + 1) % roles.length;
      scrambleTo(roles[roleIdx]);
    }, 3200);
  }

  /* ---------- IST clock ---------- */
  const clock = $("#clock");
  const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const tickClock = () => (clock.textContent = fmt.format(new Date()));
  tickClock();
  setInterval(tickClock, 1000);
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Pointer effects ---------- */
  const hero = $("#hero");
  const cross = $("#crosshair");
  const cx = $("#cx");
  const cy = $("#cy");
  const pad = (n) => String(Math.max(0, Math.round(n))).padStart(4, "0");
  let pointer = { x: 0, y: 0 }; // normalised -1..1 for gears

  if (finePointer) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      cross.style.setProperty("--cx", `${x}px`);
      cross.style.setProperty("--cy", `${y}px`);
      cx.textContent = pad(x);
      cy.textContent = pad(y);
    });
    window.addEventListener("pointermove", (e) => {
      document.documentElement.style.setProperty("--mx", `${e.clientX}px`);
      document.documentElement.style.setProperty("--my", `${e.clientY}px`);
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    });
    $$(".project").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--px", `${e.clientX - r.left}px`);
        card.style.setProperty("--py", `${e.clientY - r.top}px`);
      });
    });
  }

  /* ---------- Nav ---------- */
  const nav = $("#nav");
  const toggle = $("#navToggle");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 20);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  $$(".nav__links a").forEach((a) =>
    a.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    })
  );

  const links = $$(".nav__links a[href^='#']");
  const sectionIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === `#${e.target.id}`));
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  $$("main section[id]").forEach((s) => sectionIO.observe(s));

  /* ---------- Copy email ---------- */
  const copyBtn = $("#copyEmail");
  const hint = $("#copyHint");
  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      hint.textContent = "copied ✓";
    } catch {
      window.location.href = `mailto:${email}`;
      return;
    }
    setTimeout(() => (hint.textContent = "click to copy"), 2000);
  });

  /* ---------- Blueprint path lengths ---------- */
  $$(".bp-draw").forEach((p) => {
    try { p.style.setProperty("--len", Math.ceil(p.getTotalLength()) + 2); } catch { /* noop */ }
  });

  /* ---------- 3D wireframe gear train ---------- */
  const canvas = $("#gears");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, dpr = 1;

  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  new ResizeObserver(resize).observe(canvas);

  // Build a gear as a set of 3D line segments, centred at origin, in the XY plane.
  function buildGear(teeth, pitchR, depth, toothH, holeR, spokes) {
    const segs = [];
    const rRoot = pitchR - toothH * 0.55;
    const rTip = pitchR + toothH * 0.45;
    const pitch = (Math.PI * 2) / teeth;
    const prof = [];
    for (let i = 0; i < teeth; i++) {
      const a = i * pitch;
      prof.push([a - pitch * 0.3, rRoot], [a - pitch * 0.16, rTip], [a + pitch * 0.16, rTip], [a + pitch * 0.3, rRoot]);
    }
    const P = (ang, r, z) => [Math.cos(ang) * r, Math.sin(ang) * r, z];
    const zf = depth / 2, zb = -depth / 2;
    // outer profile, front & back + connectors
    for (let i = 0; i < prof.length; i++) {
      const [a1, r1] = prof[i];
      const [a2, r2] = prof[(i + 1) % prof.length];
      segs.push([P(a1, r1, zf), P(a2, r2, zf), 1]);
      segs.push([P(a1, r1, zb), P(a2, r2, zb), 0.55]);
      segs.push([P(a1, r1, zf), P(a1, r1, zb), 0.45]);
    }
    // rings: inner rim, hub, bore
    const ring = (r, n, z, w) => {
      for (let i = 0; i < n; i++) {
        const a1 = (i / n) * Math.PI * 2, a2 = ((i + 1) / n) * Math.PI * 2;
        segs.push([P(a1, r, z), P(a2, r, z), w]);
      }
    };
    const rimR = rRoot * 0.78;
    const hubR = holeR * 1.9;
    ring(rimR, 48, zf, 0.7);
    ring(hubR, 32, zf, 0.8);
    ring(hubR, 32, zb, 0.35);
    ring(holeR, 24, zf, 0.9);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      segs.push([P(a, hubR, zf), P(a, hubR, zb), 0.35]);
    }
    // spokes (double line)
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * Math.PI * 2 + pitch / 2;
      const off = 0.09;
      segs.push([P(a - off, hubR, zf), P(a - off * 0.45, rimR, zf), 0.7]);
      segs.push([P(a + off, hubR, zf), P(a + off * 0.45, rimR, zf), 0.7]);
    }
    return segs;
  }

  const N1 = 16, N2 = 10;
  const R1 = 1.0, R2 = (R1 * N2) / N1;
  const gearA = buildGear(N1, R1, 0.26, 0.2, 0.16, 5);
  const gearB = buildGear(N2, R2, 0.26, 0.2, 0.11, 4);
  const centerDist = R1 + R2;
  const offA = [-centerDist * (R2 / (R1 + R2)) - 0.02, 0.12, 0];
  const offB = [offA[0] + centerDist, offA[1] - 0.0, 0];
  // axle lines
  const axle = (c, len) => [[ [c[0], c[1], -len], [c[0], c[1], len], 0.5 ]];

  const rotZ = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]]; };
  const rotX = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; };
  const rotY = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c]; };

  let spin = 0;
  let tiltX = -0.55, tiltY = 0.45;
  let last = performance.now();
  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);

  function project(p) {
    const cam = 4.6;
    const scale = Math.min(W, H) * 0.265;
    const z = p[2] + cam;
    const f = cam / z;
    return [W / 2 + p[0] * scale * f, H / 2 + p[1] * scale * f, p[2]];
  }

  function drawSet(segs, angle, offset, color) {
    for (const [a, b, w] of segs) {
      let pa = rotZ(a, angle), pb = rotZ(b, angle);
      pa = [pa[0] + offset[0], pa[1] + offset[1], pa[2] + offset[2]];
      pb = [pb[0] + offset[0], pb[1] + offset[1], pb[2] + offset[2]];
      pa = rotY(rotX(pa, tiltX), tiltY);
      pb = rotY(rotX(pb, tiltX), tiltY);
      const A = project(pa), B = project(pb);
      const depth = 1 - ((A[2] + B[2]) / 2 + 1.6) / 3.2; // nearer = brighter
      const alpha = Math.max(0.08, Math.min(1, 0.25 + depth * 0.9)) * w;
      ctx.strokeStyle = `rgba(${color},${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(A[0], A[1]);
      ctx.lineTo(B[0], B[1]);
      ctx.stroke();
    }
  }

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (visible) {
      if (!reduceMotion) spin += dt * 0.35;
      // ease tilt toward pointer
      const tx = -0.55 + pointer.y * 0.25;
      const ty = 0.45 + pointer.x * 0.35;
      tiltX += (tx - tiltX) * 0.05;
      tiltY += (ty - tiltY) * 0.05;

      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;
      ctx.lineCap = "round";
      const angA = spin;
      const angB = -spin * (N1 / N2) + Math.PI / N2; // meshed phase
      drawSet(gearA, angA, offA, "92,242,208");
      drawSet(gearB, angB, offB, "160,174,255");
      drawSet(axle(offA, 0.7), 0, [0, 0, 0], "233,236,242");
      drawSet(axle(offB, 0.55), 0, [0, 0, 0], "233,236,242");
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
