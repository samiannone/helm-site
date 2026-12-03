// The hero: HELM's glass in the middle, and everything it connects to coming out of it in a ring,
// flying wide, settling into two lines that run along the top and bottom, and going back in.
// Twenty seconds, and the last frame is the first. Every position is a function of the time alone.
// The stage is drawn 1080 units tall and as wide as the screen makes it, then scaled to fit.
// Paused off screen; one still frame (the two lines) under reduced motion.
(() => {
  const stage = document.querySelector("[data-loop]");
  const data = window.HELM_TILES;
  if (!stage || !data || !data.length) return;

  const LOOP = 20;
  const H = 1080;
  const TILE = 116;
  const GLOWS = [24, 332, 262, 200, 160, 48];
  let W = 1920;

  const clamp = (v) => Math.min(1, Math.max(0, v));
  const smooth = (v) => { const x = clamp(v); return x * x * (3 - 2 * x); };
  const easeOut = (v) => 1 - (1 - clamp(v)) ** 3;
  const easeIn = (v) => clamp(v) ** 3;
  const mod = (a, n) => ((a % n) + n) % n;
  const mix = (a, b, k) => a + (b - a) * k;

  // Where tile i of n is, t seconds into the loop.
  function tileAt(i, n, t) {
    const cx = W / 2;
    const cy = H / 2;
    // Two rings, turning slowly; on a narrow screen they pull in to fit.
    const outer = Math.min(470, W / 2 - 74);
    const inner = i < 24;
    const count = inner ? 24 : n - 24;
    const k = inner ? i : i - 24;
    const angle = (k / count) * Math.PI * 2 + (inner ? 0.28 : -0.2) * t - Math.PI / 2;
    const out = easeOut((t - 1.2 - (i / n) * 0.9) / 1.5);
    const fling = easeIn((t - 4.2) / 2.0);
    const radius = (inner ? outer * 0.7 : outer) * out * (1 + 4.4 * fling);
    const rx = cx + Math.cos(angle) * radius;
    const ry = cy + Math.sin(angle) * radius;

    // Two lines: even tiles along the top going left, odd along the bottom going right.
    const top = i % 2 === 0;
    const gap = 196;
    const span = Math.ceil(n / 2) * gap;
    const travel = 96 * t;
    const lx = mod(Math.floor(i / 2) * gap + (top ? -travel : travel), span) - gap * 0.5 - (span - W) / 2;
    const ly = top ? 138 : H - 138;

    const toRow = smooth((t - 6.0) / 2.4);
    const home = easeIn((t - 16.4 - (1 - i / n) * 0.8) / 2.3);
    return {
      x: mix(mix(rx, lx, toRow), cx, home),
      y: mix(mix(ry, ly, toRow), cy, home),
      s: mix(mix(0.5 * out, 1, toRow), 0, home) * (1 + 0.5 * fling * (1 - toRow)),
      o: Math.min(clamp(out * 6), clamp((1 - home) * 5)),
    };
  }

  const field = document.createElement("div");
  field.className = "loop__field";
  const glows = GLOWS.map((h) => {
    const el = document.createElement("div");
    el.className = "loop__glow";
    el.style.background = `radial-gradient(closest-side, hsl(${h} 95% 62% / 0.34), transparent)`;
    field.appendChild(el);
    return el;
  });
  const tiles = data.map((d) => {
    const el = document.createElement("div");
    el.className = "loop__tile";
    el.style.background = d.b;
    el.style.color = d.f;
    // Our own data (assets/loop-tiles.js), not anything a visitor typed.
    el.innerHTML = d.d
      ? `<svg viewBox="0 0 24 24" class="loop__logo"><path d="${d.d}"/></svg>`
      : `<svg viewBox="0 0 24 24" class="loop__icon">${d.s || ""}</svg>`;
    field.appendChild(el);
    return el;
  });
  stage.insertBefore(field, stage.firstChild);
  const glass = stage.querySelector(".loop__glass");

  function fit() {
    const r = stage.getBoundingClientRect();
    if (!r.height) return;
    const scale = r.height / H;
    W = r.width / scale;
    field.style.width = `${W.toFixed(1)}px`;
    field.style.transform = `scale(${scale.toFixed(5)})`;
  }

  function draw(t) {
    const n = tiles.length;
    for (let i = 0; i < n; i++) {
      const p = tileAt(i, n, t);
      const st = tiles[i].style;
      st.transform = `translate3d(${(p.x - TILE / 2).toFixed(2)}px, ${(p.y - TILE / 2).toFixed(2)}px, 0) scale(${p.s.toFixed(4)})`;
      st.opacity = p.o.toFixed(3);
    }
    // Colour drifts behind everything, once round per loop so the join doesn't show.
    const reach = Math.min(620, W * 0.33);
    glows.forEach((el, i) => {
      const a = (t / LOOP) * Math.PI * 2 * (i % 2 ? -1 : 1) + (i / GLOWS.length) * Math.PI * 2;
      el.style.transform = `translate3d(${(W / 2 - 450 + Math.cos(a) * reach).toFixed(1)}px, ${(H / 2 - 450 + Math.sin(a) * 300).toFixed(1)}px, 0)`;
    });
    // The glass swells as everything leaves it and again as everything comes home.
    if (glass) {
      const swell = Math.sin(Math.PI * clamp((t - 1.0) / 1.6)) * 0.06 + Math.sin(Math.PI * clamp((t - 17.6) / 2.2)) * 0.07;
      glass.style.transform = `translate(-50%, -50%) scale(${(1 + swell).toFixed(4)})`;
    }
  }

  fit();
  stage.classList.add("is-live");
  addEventListener("resize", () => { fit(); if (still) draw(10); });

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) { draw(10); return; }

  let raf = 0;
  let at = 0; // seconds into the loop
  let last = 0;
  const frame = (now) => {
    if (last) at = mod(at + Math.min(0.25,(now - last) / 1000), LOOP);
    last = now;
    draw(at);
    raf = requestAnimationFrame(frame);
  };
  const run = (on) => {
    if (on && !raf) { last = 0; raf = requestAnimationFrame(frame); }
    else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
  };
  draw(0);
  let seen = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es) => { seen = es[0].isIntersecting; run(seen && !document.hidden); }).observe(stage);
  } else run(true);
  document.addEventListener("visibilitychange", () => run(seen && !document.hidden));
})();
