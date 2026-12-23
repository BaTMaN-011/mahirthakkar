/* Mahir Thakkar — portfolio interactions */
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const EMAIL = "mahirht2009@gmail.com";
  const LINKS = {
    linkedin: "https://www.linkedin.com/in/mahir-thakkar-4ab30a368/",
    github: "https://github.com/BaTMaN-011",
    cv: "Mahir_Thakkar_CV.pdf",
  };
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };

  /* ---------- Boot ---------- */
  const boot = $("#boot");
  let seen = null;
  try { seen = sessionStorage.getItem("mt-booted"); } catch { /* noop */ }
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
      try { sessionStorage.setItem("mt-booted", "1"); } catch { /* noop */ }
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
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  $$(".reveal").forEach((el) => {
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
        countIO.unobserve(el);
        if (reduceMotion) { el.textContent = end.toFixed(dec); return; }
        const t0 = performance.now();
        const tick = (t) => {
          const p = Math.min((t - t0) / 1400, 1);
          el.textContent = (end * (1 - Math.pow(1 - p, 3))).toFixed(dec);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    },
    { threshold: 0.6 }
  );
  $$("[data-count]").forEach((el) => countIO.observe(el));

  /* ---------- Role text scramble ---------- */
  const roles = ["Mechatronics & Robotics", "Building MechaCAD", "FIDE-rated chess player", "Marathon finisher", "Python · Arduino · CAD"];
  const roleEl = $("#role");
  const glyphs = "!<>-_\\/[]{}—=+*^?#01";
  let roleIdx = 0;
  function scrambleTo(text) {
    const from = roleEl.textContent;
    const len = Math.max(from.length, text.length);
    const queue = [];
    for (let i = 0; i < len; i++) {
      const start = Math.floor(Math.random() * 18);
      queue.push({ from: from[i] || "", to: text[i] || "", start, end: start + Math.floor(Math.random() * 18) + 6, ch: "" });
    }
    let frame = 0;
    const update = () => {
      roleEl.textContent = "";
      let done = 0;
      for (const q of queue) {
        if (frame >= q.end) { done++; roleEl.append(q.to); }
        else if (frame >= q.start) {
          if (!q.ch || Math.random() < 0.3) q.ch = glyphs[Math.floor(Math.random() * glyphs.length)];
          const s = document.createElement("span");
          s.style.cssText = "color:var(--accent);opacity:.7";
          s.textContent = q.ch;
          roleEl.append(s);
        } else roleEl.append(q.from);
      }
      if (done < queue.length) { frame++; requestAnimationFrame(update); }
    };
    update();
  }
  if (!reduceMotion) {
    setInterval(() => {
      if (document.hidden) return;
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
  const pad4 = (n) => String(Math.max(0, Math.round(n))).padStart(4, "0");
  const pointer = { x: 0, y: 0 };

  if (finePointer) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      cross.style.setProperty("--cx", `${x}px`);
      cross.style.setProperty("--cy", `${y}px`);
      cx.textContent = pad4(x);
      cy.textContent = pad4(y);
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

  /* ---------- Theme ---------- */
  const themeBtn = $("#themeToggle");
  const metaTheme = $('meta[name="theme-color"]');
  const themeListeners = [];
  function currentTheme() { return document.documentElement.dataset.theme === "light" ? "light" : "dark"; }
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    store.set("mt-theme", t);
    themeBtn.setAttribute("aria-label", t === "light" ? "Switch to dark mode" : "Switch to light mode");
    metaTheme.setAttribute("content", t === "light" ? "#f4f5f8" : "#05060a");
    themeListeners.forEach((fn) => fn(t));
  }
  setTheme(currentTheme());
  themeBtn.addEventListener("click", () => setTheme(currentTheme() === "light" ? "dark" : "light"));

  /* ---------- Copy email ---------- */
  const copyBtn = $("#copyEmail");
  const hint = $("#copyHint");
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      return true;
    } catch {
      return false;
    }
  }
  copyBtn.addEventListener("click", async () => {
    if (!(await copyEmail())) { window.location.href = `mailto:${EMAIL}`; return; }
    hint.textContent = "copied ✓";
    setTimeout(() => (hint.textContent = "click to copy"), 2000);
  });

  /* ---------- Blueprint path lengths ---------- */
  $$(".bp-draw").forEach((p) => {
    try { p.style.setProperty("--len", Math.ceil(p.getTotalLength()) + 2); } catch { /* noop */ }
  });

  /* =========================================================
     3D wireframe gear train (hero)
     ========================================================= */
  (() => {
    const canvas = $("#gears");
    const ctx = canvas.getContext("2d");
    let W = 0, H = 0;
    let colors = {};
    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      colors = { a: cs.getPropertyValue("--gear-a").trim(), b: cs.getPropertyValue("--gear-b").trim(), axle: cs.getPropertyValue("--gear-axle").trim() };
    };
    readColors();
    themeListeners.push(readColors);

    function resize() {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    new ResizeObserver(resize).observe(canvas);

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
      for (let i = 0; i < prof.length; i++) {
        const [a1, r1] = prof[i];
        const [a2, r2] = prof[(i + 1) % prof.length];
        segs.push([P(a1, r1, zf), P(a2, r2, zf), 1]);
        segs.push([P(a1, r1, zb), P(a2, r2, zb), 0.55]);
        segs.push([P(a1, r1, zf), P(a1, r1, zb), 0.45]);
      }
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
    const offB = [offA[0] + centerDist, offA[1], 0];
    const axle = (c, len) => [[[c[0], c[1], -len], [c[0], c[1], len], 0.5]];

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
      const f = cam / (p[2] + cam);
      return [W / 2 + p[0] * scale * f, H / 2 + p[1] * scale * f, p[2]];
    }

    function drawSet(segs, angle, offset, color) {
      for (const [a, b, w] of segs) {
        let pa = rotZ(a, angle), pb = rotZ(b, angle);
        pa = rotY(rotX([pa[0] + offset[0], pa[1] + offset[1], pa[2] + offset[2]], tiltX), tiltY);
        pb = rotY(rotX([pb[0] + offset[0], pb[1] + offset[1], pb[2] + offset[2]], tiltX), tiltY);
        const A = project(pa), B = project(pb);
        const depth = 1 - ((A[2] + B[2]) / 2 + 1.6) / 3.2;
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
      if (visible && !document.hidden) {
        if (!reduceMotion) spin += dt * 0.35;
        tiltX += (-0.55 + pointer.y * 0.25 - tiltX) * 0.05;
        tiltY += (0.45 + pointer.x * 0.35 - tiltY) * 0.05;
        ctx.clearRect(0, 0, W, H);
        ctx.lineWidth = 1;
        ctx.lineCap = "round";
        drawSet(gearA, spin, offA, colors.a);
        drawSet(gearB, -spin * (N1 / N2) + Math.PI / N2, offB, colors.b);
        drawSet(axle(offA, 0.7), 0, [0, 0, 0], colors.axle);
        drawSet(axle(offB, 0.55), 0, [0, 0, 0], colors.axle);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();

  /* =========================================================
     Robot car simulator — same logic as the real car:
     drive while sweeping → obstacle inside threshold → stop,
     look left, look right → turn to the clearer side.
     ========================================================= */
  const sim = (() => {
    const cv = $("#simCanvas");
    const c = cv.getContext("2d");
    const stateEl = $("#simState");
    const hintEl = $("#simHint");
    const pauseBtn = $("#simPause");

    const THRESH = 64;      // stop distance (1 px ≈ 1 cm)
    const RANGE = 240;      // max sensor range drawn
    const SPEED = 72;       // px / s
    const TURN_RATE = 2.6;  // rad / s
    const SERVO_RATE = 6;   // rad / s
    const CAR_R = 17;       // collision radius
    const CONE = (7.5 * Math.PI) / 180;
    const INSET = 10;

    let W = 0, H = 0, ready = false;
    let car, blocks, state, scan, turnTarget, reading = RANGE, trail = [];
    let running = !reduceMotion, visible = false, last = performance.now();
    let drag = null, hover = null, hitIdx = -1, touched = false;

    function layout() {
      car = { x: W * 0.22, y: H * 0.72, a: -1.05, servo: 0, sweep: 0 };
      blocks = [
        { x: W * 0.46, y: H * 0.18, w: 74, h: 48 },
        { x: W * 0.64, y: H * 0.56, w: 56, h: 86 },
        { x: W * 0.14, y: H * 0.24, w: 62, h: 42 },
      ];
      state = "DRIVE"; scan = null; trail = [];
    }

    function resize() {
      const r = cv.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const oldW = W, oldH = H;
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!ready) { layout(); ready = true; }
      else if (oldW && oldH) {
        const sx = W / oldW, sy = H / oldH;
        car.x *= sx; car.y *= sy;
        blocks.forEach((b) => { b.x *= sx; b.y *= sy; clampBlock(b); });
        trail = [];
      }
      if (!running) draw();
    }

    const clampBlock = (b) => {
      b.x = Math.max(INSET, Math.min(W - INSET - b.w, b.x));
      b.y = Math.max(INSET + 18, Math.min(H - INSET - b.h - 34, b.y));
    };

    function rayBox(ox, oy, dx, dy, b) {
      let tmin = -Infinity, tmax = Infinity;
      for (const [o, d, lo, hi] of [[ox, dx, b.x, b.x + b.w], [oy, dy, b.y, b.y + b.h]]) {
        if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) return Infinity; continue; }
        let t1 = (lo - o) / d, t2 = (hi - o) / d;
        if (t1 > t2) [t1, t2] = [t2, t1];
        tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
      }
      if (tmax < 0 || tmin > tmax) return Infinity;
      return Math.max(0, tmin);
    }
    function rayWalls(ox, oy, dx, dy) {
      let t = Infinity;
      if (dx > 0) t = Math.min(t, (W - INSET - ox) / dx);
      if (dx < 0) t = Math.min(t, (INSET - ox) / dx);
      if (dy > 0) t = Math.min(t, (H - INSET - oy) / dy);
      if (dy < 0) t = Math.min(t, (INSET - oy) / dy);
      return Math.max(0, t);
    }
    const sensorPos = () => [car.x + Math.cos(car.a) * 15, car.y + Math.sin(car.a) * 15];
    function cast(angle) {
      const [ox, oy] = sensorPos();
      let best = RANGE, idx = -1;
      for (const off of [-CONE, 0, CONE]) {
        const dx = Math.cos(angle + off), dy = Math.sin(angle + off);
        let t = rayWalls(ox, oy, dx, dy);
        let hit = -1;
        blocks.forEach((b, i) => { const bt = rayBox(ox, oy, dx, dy, b); if (bt < t) { t = bt; hit = i; } });
        if (t < best) { best = t; idx = hit; }
      }
      hitIdx = idx;
      return best;
    }

    function circleHits(x, y) {
      if (x - CAR_R < INSET || x + CAR_R > W - INSET || y - CAR_R < INSET || y + CAR_R > H - INSET) return true;
      return blocks.some((b) => {
        const nx = Math.max(b.x, Math.min(x, b.x + b.w));
        const ny = Math.max(b.y, Math.min(y, b.y + b.h));
        return (x - nx) ** 2 + (y - ny) ** 2 < CAR_R * CAR_R;
      });
    }

    const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    const approach = (v, target, step) => (Math.abs(target - v) <= step ? target : v + Math.sign(target - v) * step);

    function startScan() {
      state = "SCAN";
      scan = { phase: 0, hold: 0, left: 0, right: 0 };
    }

    function step(dt) {
      if (state === "DRIVE") {
        car.sweep += dt;
        car.servo = Math.sin(car.sweep * 3.2) * 0.38;
        reading = cast(car.a + car.servo);
        if (reading < THRESH) { startScan(); return; }
        const nx = car.x + Math.cos(car.a) * SPEED * dt;
        const ny = car.y + Math.sin(car.a) * SPEED * dt;
        if (circleHits(nx, ny) && !circleHits(car.x, car.y)) { startScan(); return; }
        car.x = nx; car.y = ny;
        trail.push([car.x, car.y]);
        if (trail.length > 260) trail.shift();
      } else if (state === "SCAN") {
        const targets = [-1.35, 1.35, 0];
        const tgt = targets[scan.phase];
        car.servo = approach(car.servo, tgt, SERVO_RATE * dt);
        reading = cast(car.a + car.servo);
        if (car.servo === tgt) {
          scan.hold += dt;
          if (scan.hold > 0.22) {
            if (scan.phase === 0) scan.left = reading;
            if (scan.phase === 1) scan.right = reading;
            scan.phase++; scan.hold = 0;
            if (scan.phase > 2) {
              const { left, right } = scan;
              let delta;
              if (Math.max(left, right) < THRESH * 1.1) delta = Math.PI * (Math.random() < 0.5 ? -1 : 1);
              else delta = (left > right ? -1 : 1) * (0.95 + Math.random() * 0.45);
              turnTarget = wrap(car.a + delta);
              state = "TURN";
            }
          }
        }
      } else if (state === "TURN") {
        const diff = wrap(turnTarget - car.a);
        const s = TURN_RATE * dt;
        if (Math.abs(diff) <= s) { car.a = turnTarget; state = "DRIVE"; car.sweep = 0; }
        else car.a = wrap(car.a + Math.sign(diff) * s);
        reading = cast(car.a);
      }
    }

    function roundRect(x, y, w, h, r) {
      c.beginPath();
      c.moveTo(x + r, y);
      c.arcTo(x + w, y, x + w, y + h, r);
      c.arcTo(x + w, y + h, x, y + h, r);
      c.arcTo(x, y + h, x, y, r);
      c.arcTo(x, y, x + w, y, r);
      c.closePath();
    }

    function draw() {
      if (!ready) return;
      c.clearRect(0, 0, W, H);

      // arena
      c.setLineDash([4, 6]);
      c.strokeStyle = "rgba(185,196,255,0.22)";
      c.lineWidth = 1;
      c.strokeRect(INSET, INSET, W - INSET * 2, H - INSET * 2);
      c.setLineDash([]);

      // trail
      for (let i = 0; i < trail.length; i += 3) {
        c.fillStyle = `rgba(92,242,208,${(i / trail.length) * 0.35})`;
        c.fillRect(trail[i][0] - 1, trail[i][1] - 1, 2, 2);
      }

      // sensor cone
      const [sx, sy] = sensorPos();
      const ang = car.a + car.servo;
      const len = Math.min(reading, RANGE);
      const alert = reading < THRESH * 1.6;
      const g = c.createRadialGradient(sx, sy, 0, sx, sy, Math.max(len, 1));
      g.addColorStop(0, alert ? "rgba(255,138,122,0.34)" : "rgba(92,242,208,0.32)");
      g.addColorStop(1, alert ? "rgba(255,138,122,0.04)" : "rgba(92,242,208,0.03)");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(sx, sy);
      c.arc(sx, sy, len, ang - CONE * 1.6, ang + CONE * 1.6);
      c.closePath();
      c.fill();
      c.strokeStyle = alert ? "rgba(255,138,122,0.8)" : "rgba(92,242,208,0.75)";
      c.beginPath();
      c.moveTo(sx, sy);
      c.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
      c.stroke();
      if (reading < RANGE) {
        c.fillStyle = alert ? "#ff8a7a" : "#5cf2d0";
        c.beginPath();
        c.arc(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len, 2.6, 0, Math.PI * 2);
        c.fill();
      }

      // blocks
      c.font = "10px 'JetBrains Mono', monospace";
      blocks.forEach((b, i) => {
        const seen = i === hitIdx && alert;
        const isHover = hover === i || (drag && drag.i === i);
        c.fillStyle = seen ? "rgba(255,138,122,0.14)" : isHover ? "rgba(185,196,255,0.12)" : "rgba(185,196,255,0.05)";
        c.strokeStyle = seen ? "#ff8a7a" : isHover ? "#e2e7ff" : "rgba(185,196,255,0.75)";
        c.lineWidth = isHover ? 1.6 : 1.2;
        roundRect(b.x, b.y, b.w, b.h, 3);
        c.fill();
        c.stroke();
        // hatch
        c.save();
        c.beginPath();
        c.rect(b.x, b.y, b.w, b.h);
        c.clip();
        c.strokeStyle = seen ? "rgba(255,138,122,0.22)" : "rgba(185,196,255,0.12)";
        c.lineWidth = 1;
        for (let k = -b.h; k < b.w; k += 9) {
          c.beginPath();
          c.moveTo(b.x + k, b.y + b.h);
          c.lineTo(b.x + k + b.h, b.y);
          c.stroke();
        }
        c.restore();
        c.fillStyle = seen ? "#ff8a7a" : "rgba(185,196,255,0.55)";
        c.fillText(`${Math.round(b.w)}×${Math.round(b.h)}`, b.x, b.y - 5);
      });

      // car (top view)
      c.save();
      c.translate(car.x, car.y);
      c.rotate(car.a + Math.PI / 2);
      c.strokeStyle = "#b9c4ff";
      c.lineWidth = 1.3;
      c.fillStyle = "#0a0e22";
      for (const [wx, wy] of [[-15, -12], [11, -12], [-15, 5], [11, 5]]) {
        roundRect(wx, wy, 4, 10, 1.5);
        c.fill();
        c.stroke();
      }
      roundRect(-11, -16, 22, 32, 4);
      c.fill();
      c.stroke();
      c.strokeStyle = "rgba(185,196,255,0.45)";
      c.strokeRect(-6, -6, 12, 9);
      // servo + sensor
      c.rotate(car.servo);
      c.strokeStyle = "#5cf2d0";
      c.fillStyle = "#0a0e22";
      roundRect(-7, -21, 14, 6, 1.5);
      c.fill();
      c.stroke();
      c.beginPath();
      c.arc(-3.2, -18, 1.8, 0, Math.PI * 2);
      c.arc(3.2, -18, 1.8, 0, Math.PI * 2);
      c.stroke();
      c.restore();

      // status
      const label = state === "SCAN" ? (scan.phase === 0 ? "SCAN ◂ LEFT" : scan.phase === 1 ? "SCAN RIGHT ▸" : "SCAN") : state;
      stateEl.textContent = `${label} · ${Math.round(Math.min(reading, RANGE))} cm`;
      stateEl.classList.toggle("is-alert", state !== "DRIVE");
    }

    function loop(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (visible && running && ready && !document.hidden) {
        step(dt);
        draw();
      }
      requestAnimationFrame(loop);
    }

    // --- interaction ---
    const local = (e) => {
      const r = cv.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const pick = (x, y, slop = 0) => {
      for (let i = blocks.length - 1; i >= 0; i--) {
        const b = blocks[i];
        if (x >= b.x - slop && x <= b.x + b.w + slop && y >= b.y - slop && y <= b.y + b.h + slop) return i;
      }
      return -1;
    };
    cv.addEventListener("touchstart", (e) => {
      const t = e.touches[0];
      const r = cv.getBoundingClientRect();
      if (pick(t.clientX - r.left, t.clientY - r.top, 12) >= 0) e.preventDefault();
    }, { passive: false });
    cv.addEventListener("pointerdown", (e) => {
      const [x, y] = local(e);
      const i = pick(x, y, e.pointerType === "touch" ? 12 : 0);
      if (i < 0) return;
      drag = { i, dx: x - blocks[i].x, dy: y - blocks[i].y };
      cv.setPointerCapture(e.pointerId);
      cv.classList.add("is-grab");
      if (!touched) { touched = true; hintEl.classList.add("is-gone"); }
    });
    cv.addEventListener("pointermove", (e) => {
      const [x, y] = local(e);
      if (drag) {
        const b = blocks[drag.i];
        b.x = x - drag.dx; b.y = y - drag.dy;
        clampBlock(b);
        if (!running) draw();
        return;
      }
      const h = pick(x, y);
      hover = h >= 0 ? h : null;
      cv.classList.toggle("is-hover", h >= 0);
    });
    const endDrag = () => { drag = null; cv.classList.remove("is-grab"); };
    cv.addEventListener("pointerup", endDrag);
    cv.addEventListener("pointercancel", endDrag);
    cv.addEventListener("pointerleave", () => { hover = null; });

    function addBlock() {
      if (blocks.length >= 9) blocks.shift();
      for (let tries = 0; tries < 40; tries++) {
        const b = { w: 36 + Math.random() * 50, h: 30 + Math.random() * 50, x: 0, y: 0 };
        b.x = INSET + Math.random() * (W - INSET * 2 - b.w);
        b.y = INSET + 18 + Math.random() * (H - INSET * 2 - b.h - 52);
        const nx = Math.max(b.x, Math.min(car.x, b.x + b.w));
        const ny = Math.max(b.y, Math.min(car.y, b.y + b.h));
        if (Math.hypot(car.x - nx, car.y - ny) > CAR_R * 3) { blocks.push(b); break; }
      }
      if (!running) draw();
    }
    function setRunning(v) {
      running = v;
      pauseBtn.textContent = running ? "pause" : "play";
      last = performance.now();
    }

    $("#simAdd").addEventListener("click", addBlock);
    pauseBtn.addEventListener("click", () => setRunning(!running));
    $("#simReset").addEventListener("click", () => { layout(); draw(); });
    setRunning(running);

    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !ready) resize(); }).observe(cv);
    new ResizeObserver(resize).observe(cv);
    requestAnimationFrame(loop);

    return { addBlock, reset: () => { layout(); draw(); }, play: () => setRunning(true) };
  })();

  /* =========================================================
     Contact form → FormSubmit (delivers to Gmail)
     ========================================================= */
  (() => {
    const form = $("#contactForm");
    const status = $("#contactStatus");
    const btn = form.querySelector("button[type=submit]");
    const say = (msg, cls = "") => { status.textContent = msg; status.className = `form__status mono ${cls}`; };
    const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      const bad = [];
      if (!data.name.trim()) bad.push("name");
      if (!emailOk(data.email.trim())) bad.push("email");
      if (data.message.trim().length < 5) bad.push("message");
      form.querySelectorAll(".field").forEach((f) => {
        const input = f.querySelector("input, textarea");
        f.classList.toggle("is-bad", bad.includes(input.name));
      });
      if (bad.length) { say(`check your ${bad.join(", ")}`, "is-err"); return; }
      if (data._honey) { say("sent ✓", "is-ok"); form.reset(); return; }

      const msg = { name: data.name.trim(), email: data.email.trim(), message: data.message.trim() };

      // Email copy via FormSubmit. It can take 15s+ to answer, so it is never
      // what the visitor waits on when the inbox save works.
      const emailIt = (timeoutMs) => {
        const ctl = new AbortController();
        const timer = timeoutMs ? setTimeout(() => ctl.abort(), timeoutMs) : 0;
        return fetch(`https://formsubmit.co/ajax/${EMAIL}`, {
          method: "POST",
          keepalive: true,
          signal: ctl.signal,
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            ...msg,
            _replyto: msg.email,
            _subject: `Portfolio message from ${msg.name}`,
            _template: "table",
            _captcha: "false",
          }),
        }).finally(() => clearTimeout(timer));
      };

      btn.disabled = true;
      say("sending…");
      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(msg),
        });
        const out = await res.json().catch(() => ({}));
        if (res.ok) {
          say("sent ✓ — I'll get back to you soon", "is-ok");
          form.reset();
          emailIt().catch(() => {});
          return;
        }
        if (res.status === 400 || res.status === 429) { say(out.error || "couldn't send", "is-err"); return; }
        // Inbox unavailable: fall back to waiting on the email service.
        const r = await emailIt(25000);
        if (!r.ok) throw new Error(r.statusText);
        say("sent ✓ — I'll get back to you soon", "is-ok");
        form.reset();
      } catch {
        say(`couldn't send — email me at ${EMAIL}`, "is-err");
      } finally {
        btn.disabled = false;
      }
    });
  })();

  /* =========================================================
     Guestbook + visitor counter (Vercel functions + Redis)
     ========================================================= */
  const guestbook = (() => {
    const list = $("#gbList");
    const form = $("#gbForm");
    const status = $("#gbStatus");
    const count = $("#gbCount");
    const btn = form.querySelector("button[type=submit]");
    const visitsEl = $("#visits");
    const visitNum = $("#visitNum");
    const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
    let enabled = false;

    const say = (msg, cls = "") => { status.textContent = msg; status.className = `form__status mono ${cls}`; };
    const ago = (ts) => {
      const s = Math.round((ts - Date.now()) / 1000);
      const units = [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]];
      for (const [u, n] of units) if (Math.abs(s) >= n) return rtf.format(Math.round(s / n), u);
      return "just now";
    };

    function note(entry, isNew = false) {
      const li = document.createElement("li");
      li.className = `gb__note${isNew ? " is-new" : ""}`;
      const who = document.createElement("div");
      who.className = "gb__who mono";
      const b = document.createElement("b");
      b.textContent = entry.name;
      const when = document.createElement("span");
      when.textContent = ago(entry.ts);
      who.append(b, when);
      const msg = document.createElement("p");
      msg.className = "gb__msg";
      msg.textContent = entry.message;
      li.append(who, msg);
      return li;
    }

    function empty(text) {
      list.textContent = "";
      const li = document.createElement("li");
      li.className = "gb__empty mono";
      li.textContent = text;
      list.append(li);
    }

    function setEnabled(v) {
      enabled = v;
      form.querySelectorAll("input, textarea, button").forEach((el) => (el.disabled = !v));
    }

    async function load() {
      try {
        const res = await fetch("/api/guestbook", { headers: { Accept: "application/json" } });
        if (!res.ok) throw new Error(String(res.status));
        const data = await res.json();
        setEnabled(true);
        list.textContent = "";
        if (!data.entries.length) { empty("no notes yet — be the first to sign"); return; }
        data.entries.forEach((e) => list.append(note(e)));
      } catch {
        setEnabled(false);
        empty("the guestbook is warming up — check back soon");
      }
    }

    async function visits() {
      try {
        const mine = store.get("mt-visitor");
        const res = await fetch("/api/visits", { method: mine ? "GET" : "POST" });
        if (!res.ok) throw new Error();
        const { count: total } = await res.json();
        if (!mine) store.set("mt-visitor", String(total));
        const n = Number(mine || total);
        visitNum.textContent = `#${n.toLocaleString("en-IN")}`;
        visitsEl.firstChild.textContent = mine ? "welcome back, visitor " : "you're visitor ";
        visitsEl.hidden = false;
        return total;
      } catch {
        return null;
      }
    }

    async function total() {
      try {
        const res = await fetch("/api/visits");
        if (!res.ok) throw new Error();
        return (await res.json()).count;
      } catch {
        return null;
      }
    }

    form.message.addEventListener("input", () => (count.textContent = `${form.message.value.length}/280`));

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!enabled) return;
      const name = form.elements.namedItem("name").value.trim();
      const message = form.message.value.trim();
      if (!name || !message) { say("add a name and a note", "is-err"); return; }
      btn.disabled = true;
      say("signing…");
      try {
        const res = await fetch("/api/guestbook", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ name, message, website: form.website.value }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "something went wrong");
        if (list.querySelector(".gb__empty")) list.textContent = "";
        if (data.entry) list.prepend(note(data.entry, true));
        form.reset();
        count.textContent = "0/280";
        say("signed ✓ thanks!", "is-ok");
      } catch (err) {
        say(err.message, "is-err");
      } finally {
        btn.disabled = false;
      }
    });

    load();
    visits();
    return { total };
  })();

  /* =========================================================
     Command terminal
     ========================================================= */
  (() => {
    const term = $("#term");
    const out = $("#termOut");
    const input = $("#termInput");
    const formEl = $("#termForm");
    const history = [];
    let hIdx = 0;
    let lastFocus = null;
    let greeted = false;

    const line = (parts) => {
      const p = document.createElement("div");
      (Array.isArray(parts) ? parts : [parts]).forEach((part) => {
        if (typeof part === "string") { p.append(part); return; }
        const el = document.createElement(part.href ? "a" : "span");
        if (part.cls) el.className = part.cls;
        if (part.href) { el.href = part.href; if (/^https?:/.test(part.href)) { el.target = "_blank"; el.rel = "noopener"; } if (part.download) el.setAttribute("download", ""); }
        el.textContent = part.t;
        p.append(el);
      });
      out.append(p);
      out.scrollTop = out.scrollHeight;
    };
    const acc = (t) => ({ t, cls: "t-acc" });
    const dim = (t) => ({ t, cls: "t-dim" });
    const ind = (t) => ({ t, cls: "t-ind" });
    const err = (t) => ({ t, cls: "t-err" });
    const gap = () => line("");

    const SECTIONS = { top: "#top", home: "#top", "~": "#top", now: "#now", about: "#about", projects: "#projects", sim: "#sim", beyond: "#beyond", guestbook: "#guestbook", contact: "#contact" };
    function go(id) {
      close();
      setTimeout(() => $(id).scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }), 120);
    }

    const COMMANDS = {
      help: { d: "list commands", run() {
        line(acc("available commands"));
        Object.entries(COMMANDS).filter(([, v]) => !v.hidden).forEach(([k, v]) => line([ind(k.padEnd(12)), dim(v.d)]));
        gap();
        line(dim("tip: ↑/↓ for history, tab to autocomplete, esc to close"));
      } },
      whoami: { d: "who is this guy", run() {
        line([acc("Mahir Thakkar"), " — Class XII science student from Surat, India."]);
        line("I build the software that designs machines, and the machines themselves.");
        line(dim("aiming for: mechatronics & robotics"));
      } },
      ls: { d: "list everything here", run() {
        line([ind("about/  projects/  beyond/  guestbook/  contact/  "), "now.txt  ", acc("Mahir_Thakkar_CV.pdf")]);
      } },
      cd: { d: "go to a section — cd projects", run(arg) {
        const key = (arg || "").replace(/\/$/, "").toLowerCase();
        if (!key) { line(dim("usage: cd <about|projects|sim|beyond|guestbook|contact|top>")); return; }
        if (!SECTIONS[key]) { line(err(`cd: no such section: ${arg}`)); return; }
        go(SECTIONS[key]);
      } },
      projects: { d: "what I've built", run() {
        line([acc("MechaCAD"), dim("  · in development")]);
        line("  CAD & CAE studio in Python — 2D drawing, materials, mass, BOM roll-ups.");
        line([acc("Collision-Avoidance Car"), dim("  · hardware")]);
        line("  4WD Arduino robot: ultrasonic sweep, stop, scan, turn to the clearer side.");
        gap();
        line(dim("try: sim  (drive the car yourself)"));
      } },
      sim: { d: "open the robot car simulator", run() { go("#sim"); sim.play(); } },
      now: { d: "what I'm up to right now", run() {
        $$("#now li").forEach((li) => line([ind(li.children[0].textContent.padEnd(10)), li.children[1].textContent]));
        line(dim($(".now__date").textContent));
      } },
      skills: { d: "toolkit", run() { line($$(".chip").map((c) => c.textContent).join(" · ")); } },
      chess: { d: "♟", run() {
        line("FIDE-rated classical player · peak 1650 on chess.com.");
        line(dim("fancy a game? say so in the guestbook or the contact form."));
      } },
      contact: { d: "how to reach me", run() {
        line(["email     ", acc(EMAIL)]);
        line(["linkedin  ", { t: "in/mahir-thakkar", href: LINKS.linkedin }]);
        line(["github    ", { t: "BaTMaN-011", href: LINKS.github }]);
        gap();
        line(dim("or: cd contact  to send a message right here"));
      } },
      email: { d: "copy my email", async run() {
        line((await copyEmail()) ? acc(`copied ${EMAIL} ✓`) : [dim("copy failed — "), acc(EMAIL)]);
      } },
      linkedin: { d: "open LinkedIn", run() { line(dim("opening linkedin…")); window.open(LINKS.linkedin, "_blank", "noopener"); } },
      github: { d: "open GitHub", run() { line(dim("opening github…")); window.open(LINKS.github, "_blank", "noopener"); } },
      cv: { d: "download my CV", run() {
        const a = document.createElement("a");
        a.href = LINKS.cv; a.download = "";
        document.body.append(a); a.click(); a.remove();
        line(["downloading ", { t: "Mahir_Thakkar_CV.pdf", href: LINKS.cv, download: true }, " ✓"]);
      } },
      theme: { d: "theme light | dark", run(arg) {
        const t = arg === "light" || arg === "dark" ? arg : currentTheme() === "light" ? "dark" : "light";
        setTheme(t);
        line(acc(`theme → ${t}`));
      } },
      visits: { d: "how many people stopped by", async run() {
        line(dim("counting…"));
        const n = await guestbook.total();
        line(n == null ? err("counter offline") : [acc(n.toLocaleString("en-IN")), " visitors so far"]);
      } },
      date: { d: "time in Surat", run() { line(new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "full", timeStyle: "short" }) + " IST"); } },
      echo: { d: "echo text", run(arg) { line(arg || ""); } },
      history: { d: "past commands", run() { history.forEach((h, i) => line([dim(String(i + 1).padStart(3) + "  "), h])); } },
      clear: { d: "clear the screen", run() { out.textContent = ""; } },
      exit: { d: "close the terminal", run() { close(); } },
      sudo: { hidden: true, run() { line(err("permission denied: nice try.")); } },
      rm: { hidden: true, run() { line(err("rm: not today.")); } },
      hello: { hidden: true, run() { line("hey 👋 — type help to look around."); } },
      hi: { hidden: true, run() { COMMANDS.hello.run(); } },
      open: { hidden: true, run(arg) { COMMANDS.cd.run(arg); } },
      man: { hidden: true, run() { COMMANDS.help.run(); } },
    };
    const names = Object.keys(COMMANDS);

    async function exec(raw) {
      const cmd = raw.trim();
      line([acc("mahir@portfolio:~$ "), { t: cmd, cls: "t-cmd" }]);
      if (!cmd) return;
      history.push(cmd);
      hIdx = history.length;
      const [name, ...rest] = cmd.split(/\s+/);
      const c = COMMANDS[name.toLowerCase()];
      if (!c) { line([err(`command not found: ${name}`), dim("  — type help")]); return; }
      await c.run(rest.join(" "));
    }

    function open() {
      if (!term.hidden) return;
      lastFocus = document.activeElement;
      term.hidden = false;
      document.body.classList.add("term-open");
      if (!greeted) {
        greeted = true;
        line(acc("mahir.thakkar — portfolio shell v2.0"));
        line(dim("type help to see what you can do. try: whoami, projects, sim, cv"));
        gap();
      }
      setTimeout(() => input.focus(), 30);
    }
    function close() {
      if (term.hidden) return;
      term.hidden = true;
      document.body.classList.remove("term-open");
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    $("#termOpen").addEventListener("click", open);
    $("#termClose").addEventListener("click", close);
    term.addEventListener("pointerdown", (e) => { if (e.target === term) close(); });
    term.addEventListener("click", (e) => { if (e.target.closest(".term__out") && !window.getSelection().toString()) input.focus(); });

    formEl.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = input.value;
      input.value = "";
      exec(v);
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp") { e.preventDefault(); hIdx = Math.max(0, hIdx - 1); input.value = history[hIdx] || ""; }
      else if (e.key === "ArrowDown") { e.preventDefault(); hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || ""; }
      else if (e.key === "Tab") {
        e.preventDefault();
        const v = input.value.trim().toLowerCase();
        if (!v) return;
        const [first, second] = v.split(/\s+/);
        if (second !== undefined && (first === "cd" || first === "open")) {
          const m = Object.keys(SECTIONS).filter((s) => s.startsWith(second));
          if (m.length === 1) input.value = `${first} ${m[0]}`;
          else if (m.length) line(dim(m.join("  ")));
          return;
        }
        const m = names.filter((n) => n.startsWith(first) && !COMMANDS[n].hidden);
        if (m.length === 1) input.value = m[0] + " ";
        else if (m.length) line(dim(m.join("  ")));
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !term.hidden) { e.preventDefault(); close(); return; }
      const t = e.target;
      const typing = t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.key === "/" || e.key === "`") && term.hidden) { e.preventDefault(); open(); }
    });
  })();
})();
