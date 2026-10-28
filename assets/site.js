/* global THREE */
// HELM marketing site: hero scene, scroll and tilt motion, quiz preview, tour tabs, waitlist form.
(() => {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Hero: the three-bar mark as monoliths on a navigation-chart floor ---------- */
  function hero() {
    const canvas = $("#scene");
    if (!canvas || typeof THREE === "undefined") return;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x0d0d0c, 1);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0d0d0c, 12, 30);
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 3.4, 15.5);
    camera.lookAt(0, 1.4, 0);

    const rig = new THREE.Group();
    rig.scale.setScalar(0.86);
    scene.add(rig);

    // Lights: warm key from above right, cool rim from behind, faint fill.
    scene.add(new THREE.HemisphereLight(0x8a857c, 0x0d0d0c, 0.55));
    const key = new THREE.DirectionalLight(0xfff1dd, 2.1);
    key.position.set(6, 9, 7);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x9fb4c8, 1.4);
    rim.position.set(-6, 4, -8);
    scene.add(rim);
    const under = new THREE.PointLight(0xd0705f, 0.0, 6);
    under.position.set(0, 0.2, 0.6);
    scene.add(under);

    // Monoliths: proportions from the HELM mark (88 wide, 404 and 182 tall, 42 gaps).
    const u = 1 / 100;
    const stone = new THREE.MeshStandardMaterial({ color: 0xe6e1d8, roughness: 0.38, metalness: 0.08 });
    const edgeMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12 });
    const bar = (h, x) => {
      const g = new THREE.BoxGeometry(88 * u, h * u, 88 * u);
      const m = new THREE.Mesh(g, stone);
      m.position.set(x, (h * u) / 2, 0);
      m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), edgeMat));
      rig.add(m);
      return m;
    };
    const left = bar(404, -1.3);
    const mid = bar(182, 0);
    const right = bar(404, 1.3);
    const midBase = 1.1 + (182 * u) / 2;
    mid.position.y = midBase;

    // Contact shadow under the bars.
    const sh = document.createElement("canvas");
    sh.width = sh.height = 128;
    const sx = sh.getContext("2d");
    const grd = sx.createRadialGradient(64, 64, 4, 64, 64, 64);
    grd.addColorStop(0, "rgba(0,0,0,0.75)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    sx.fillStyle = grd;
    sx.fillRect(0, 0, 128, 128);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 2.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.005;
    rig.add(shadow);

    // Navigation-chart floor: range rings, bearing lines every 10°, a tick ring every 5°.
    const chart = new THREE.Group();
    const line = (pts, opacity) => {
      const g = new THREE.BufferGeometry().setFromPoints(pts);
      return new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xa29e96, transparent: true, opacity }));
    };
    const ring = (r, opacity, seg = 160) => {
      const pts = [];
      for (let i = 0; i <= seg; i++) {
        const a = (i / seg) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
      }
      return line(pts, opacity);
    };
    [2.4, 4, 6, 8.5, 11.5, 15].forEach((r, i) => chart.add(ring(r, i === 1 ? 0.32 : 0.16)));
    for (let d = 0; d < 360; d += 10) {
      const a = (d * Math.PI) / 180;
      const r0 = d % 90 === 0 ? 2.4 : 4;
      chart.add(line([new THREE.Vector3(Math.cos(a) * r0, 0, Math.sin(a) * r0), new THREE.Vector3(Math.cos(a) * 15, 0, Math.sin(a) * 15)], d % 90 === 0 ? 0.22 : 0.07));
    }
    const ticks = [];
    for (let d = 0; d < 360; d += 5) {
      const a = (d * Math.PI) / 180;
      const len = d % 30 === 0 ? 0.42 : 0.2;
      ticks.push(new THREE.Vector3(Math.cos(a) * 6, 0, Math.sin(a) * 6), new THREE.Vector3(Math.cos(a) * (6 - len), 0, Math.sin(a) * (6 - len)));
    }
    chart.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(ticks), new THREE.LineBasicMaterial({ color: 0xece9e3, transparent: true, opacity: 0.35 })));
    rig.add(chart);

    // The globe from HELM's page headers: meridians and parallels around the mark.
    const globe = new THREE.Group();
    const R = 3.5;
    for (let i = 0; i < 9; i++) {
      const pivot = new THREE.Group();
      pivot.rotation.y = (i / 9) * Math.PI;
      const pts = [];
      for (let k = 0; k <= 120; k++) {
        const a = (k / 120) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * R, Math.sin(a) * R, 0));
      }
      pivot.add(line(pts, 0.13));
      globe.add(pivot);
    }
    [-0.6, -0.3, 0, 0.3, 0.6].forEach((t) => {
      const y = t * R;
      const r = Math.sqrt(R * R - y * y);
      const p = ring(r, 0.11, 120);
      p.position.y = y;
      globe.add(p);
    });
    globe.position.y = 2.05;
    globe.rotation.z = 0.32;
    rig.add(globe);

    // Layout: put the mark right of the copy on wide screens, above it on phones.
    let w = 0;
    let h = 0;
    const layout = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const wide = w >= 900;
      const tx = wide ? w * 0.72 : w * 0.5;
      const ty = wide ? h * 0.5 : 150;
      // On phones, size the mark to about 190px tall in the band above the headline.
      camera.fov = wide ? 32 : (2 * Math.atan((0.108 * h) / 190) * 180) / Math.PI;
      camera.setViewOffset(w, h, w / 2 - tx, h / 2 - ty, w, h);
      camera.updateProjectionMatrix();
    };
    layout();
    window.addEventListener("resize", layout);

    // Pointer and scroll steer the rig a little.
    let px = 0;
    let py = 0;
    window.addEventListener("pointermove", (e) => {
      px = e.clientX / window.innerWidth - 0.5;
      py = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });

    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) tick(); }).observe(canvas);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });

    let raf = 0;
    let ry = -0.22;
    let rx = 0;
    const t0 = performance.now();
    function frame(now) {
      raf = 0;
      const t = (now - t0) / 1000;
      const scroll = Math.min(window.scrollY / Math.max(h, 1), 1);
      ry += ((-0.22 + px * 0.35 + scroll * 0.7 + Math.sin(t * 0.15) * 0.07) - ry) * 0.04;
      rx += ((py * 0.06) - rx) * 0.04;
      rig.rotation.y = ry;
      rig.rotation.x = rx;
      mid.position.y = midBase + Math.sin(t * 1.1) * 0.16;
      mid.rotation.y = Math.sin(t * 0.5) * 0.06;
      under.intensity = 0.9 + Math.sin(t * 1.1) * 0.35;
      globe.rotation.y = t * 0.08;
      chart.rotation.y = -t * 0.01;
      left.rotation.y = right.rotation.y = 0;
      renderer.render(scene, camera);
      if (!reduce) tick();
    }
    function tick() {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
    }
    tick();
  }
  if (document.readyState === "complete") hero();
  else window.addEventListener("load", hero);

  /* ---------- Stage: the product shot settles flat as it scrolls in ---------- */
  const stage = $("#stage");
  if (stage && !reduce) {
    let pending = false;
    const update = () => {
      pending = false;
      const r = stage.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(Math.max((vh - r.top) / (vh * 0.75), 0), 1);
      const e = 1 - Math.pow(1 - p, 3);
      stage.style.setProperty("--tilt", `${(22 * (1 - e)).toFixed(2)}deg`);
      stage.style.setProperty("--scale", (0.92 + 0.08 * e).toFixed(4));
    };
    window.addEventListener("scroll", () => { if (!pending) { pending = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ---------- Tilt: framed shots follow the pointer ---------- */
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    $$("[data-tilt]").forEach((el) => {
      const base = getComputedStyle(el);
      const ry0 = base.getPropertyValue("--ry").trim() || "-6deg";
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
        el.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
      });
      el.addEventListener("pointerleave", () => {
        el.style.setProperty("--ry", ry0);
        el.style.setProperty("--rx", "3deg");
      });
    });
  }

  /* ---------- Quiz preview: answers -> pages, agents, apps ---------- */
  const form = $("#quiz-form");
  const AGENTS = {
    brief: ["Morning Brief", "6:45 AM"],
    shutdown: ["Evening Shutdown", "9:30 PM"],
    triage: ["Inbox Triage", "every 15 min"],
    sentinel: ["Deadline Sentinel", "hourly"],
    review: ["Weekly Review", "Sun 7 PM"],
    news: ["News Brief", "6:15 AM"],
    career: ["Career Scout", "Mon · Thu 5 PM"],
    ventures: ["Venture Ops", "daily 8 AM"],
    markets: ["Markets Brief", "2:30 PM weekdays"],
    doctor: ["Connector Doctor", "Sun 10 AM"],
    ask: ["Ask HELM", "on demand"],
  };
  function build() {
    if (!form) return;
    const pick = (name) => $$(`input[name="${name}"]:checked`, form).map((i) => i.value);
    const life = pick("life");
    const apps = pick("apps");
    const hand = pick("hand");
    const hobbies = pick("hobby");
    const mail = apps.some((a) => ["Gmail", "Outlook", "Slack"].includes(a));

    const pages = ["Today"];
    if (mail) pages.push("Inbox");
    if (life.includes("school") || apps.includes("Canvas")) pages.push("Academics");
    if (life.includes("business")) pages.push("Ventures");
    if (life.includes("work") || life.includes("jobsearch")) pages.push("Career");
    if (life.includes("training") || apps.includes("Apple Health") || apps.includes("Strava")) pages.push("Health");
    if (life.includes("markets")) pages.push("Markets");
    if (hand.includes("news")) pages.push("News");
    if (hobbies.length) pages.push("Hobbies", ...hobbies);
    pages.push("Approvals", "Tools");

    const agents = [];
    if (hand.includes("brief")) agents.push("brief", "shutdown");
    if (hand.includes("inbox") && mail) agents.push("triage");
    if (hand.includes("deadlines") || life.includes("school")) agents.push("sentinel");
    if (hand.includes("review")) agents.push("review");
    if (hand.includes("news")) agents.push("news");
    if (life.includes("jobsearch")) agents.push("career");
    if (life.includes("business")) agents.push("ventures");
    if (life.includes("markets")) agents.push("markets");
    agents.push("ask", "doctor");

    const reads = [...apps];
    if (hand.includes("news")) reads.push("News feeds");
    if (life.includes("jobsearch")) reads.push("LinkedIn");
    if (life.includes("markets")) reads.push("Public market data");

    const tags = (el, list) => { el.innerHTML = ""; list.forEach((t, i) => { const li = document.createElement("li"); li.textContent = t; li.style.animationDelay = `${i * 25}ms`; el.append(li); }); };
    tags($("#plan-pages"), pages);
    tags($("#plan-apps"), reads.length ? reads : ["Pick an app above"]);
    const al = $("#plan-agents");
    al.innerHTML = "";
    agents.forEach((k, i) => {
      const li = document.createElement("li");
      const n = document.createElement("span");
      n.textContent = AGENTS[k][0];
      const w = document.createElement("span");
      w.className = "num";
      w.textContent = AGENTS[k][1];
      li.append(n, w);
      li.style.animationDelay = `${i * 30}ms`;
      al.append(li);
    });
    $("#plan-sum").textContent = `${pages.length} pages · ${agents.length} agents · ${reads.length} apps`;
    $("#plan-label").textContent = owner() === "Your" ? "Your HELM" : `${owner()}'s HELM`;
    const hidden = $("#quiz-answers");
    if (hidden) hidden.value = JSON.stringify({ life, apps, hand, hobbies });
    return { pages, agents, reads };
  }
  const owner = () => ($("#q0-name")?.value.trim().replace(/\s+/g, " ") || "Your").slice(0, 24);

  /* Trial stepper: one question at a time, then a short "build" for show. Nothing is saved or sent. */
  if (form) {
    const steps = $$(".q", form);
    const back = $("#trial-back");
    const next = $("#trial-next");
    const plan = $(".plan");
    const state = $("#plan-state");
    const buildBox = $("#plan-build");
    const log = $("#build-log");
    const hello = $("#plan-hello");
    const restart = $("#trial-restart");
    let at = 0;
    let timers = [];

    const reset = () => {
      timers.forEach(clearTimeout);
      timers = [];
      plan.classList.remove("is-building");
      state.classList.remove("is-ready");
      state.textContent = "Draft";
      buildBox.hidden = true;
      log.innerHTML = "";
      hello.textContent = "";
      restart.hidden = true;
    };
    const show = (i, focus) => {
      at = Math.max(0, Math.min(i, steps.length - 1));
      steps.forEach((s, k) => s.classList.toggle("is-current", k === at));
      $("#trial-step").textContent = `Step ${at + 1} of ${steps.length}`;
      $("#trial-fill").style.width = `${((at + 1) / steps.length) * 100}%`;
      back.disabled = at === 0;
      next.textContent = at === steps.length - 1 ? "Build my HELM" : "Next";
      if (focus) steps[at].querySelector("input")?.focus({ preventScroll: true });
    };
    const assemble = () => {
      reset();
      const { pages, agents, reads } = build();
      const lines = [
        `Creating ${owner() === "Your" ? "your" : `${owner()}'s`} workspace`,
        `Laying out Today and ${pages.length - 1} more pages`,
        ...reads.slice(0, 3).map((a) => `Asking to read ${a} (read-only)`),
        `Staffing ${agents.length} agents, each with a schedule and budget`,
        "Turning on Approvals for every write",
      ];
      plan.classList.add("is-building");
      buildBox.hidden = false;
      state.textContent = "Building";
      const step = reduce ? 0 : 420;
      lines.forEach((text, i) => {
        timers.push(setTimeout(() => {
          const prev = log.lastElementChild;
          if (prev) prev.classList.add("is-done");
          const li = document.createElement("li");
          li.textContent = text;
          log.append(li);
        }, i * step));
      });
      timers.push(setTimeout(() => {
        log.lastElementChild?.classList.add("is-done");
        plan.classList.remove("is-building");
        state.textContent = "Ready";
        state.classList.add("is-ready");
        const h = new Date().getHours();
        const part = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
        hello.textContent = owner() === "Your" ? `${part}.` : `${part}, ${owner()}.`;
        restart.hidden = false;
      }, lines.length * step + (reduce ? 0 : 200)));
    };

    form.classList.add("is-stepped");
    form.addEventListener("change", () => { reset(); build(); });
    $("#q0-name").addEventListener("input", () => { reset(); build(); });
    form.addEventListener("submit", (e) => e.preventDefault());
    back.addEventListener("click", () => show(at - 1, true));
    next.addEventListener("click", () => (at === steps.length - 1 ? assemble() : show(at + 1, true)));
    form.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target instanceof HTMLInputElement && e.target.type === "text") { e.preventDefault(); next.click(); }
    });
    restart.addEventListener("click", () => { reset(); show(0, true); });
    show(0, false);
    build();
  }

  /* ---------- Tour tabs ---------- */
  const tabs = $$('.tour__tabs [role="tab"]');
  const frame = $("#tour-frame");
  const img = $("#tour-img");
  const ALT = {
    "today-brief": "HELM's Today page: the Morning Brief, timeline, and items due in 72 hours.",
    inbox: "HELM's Inbox: four lanes of mail with a reader open on a client's message.",
    approvals: "HELM's Approvals: reply drafts and a calendar block, each with Reject, Edit, and Approve.",
    academics: "HELM's Academics page: this week's work by day and a four-week load calendar.",
    health: "HELM's Health page: sleep, heart rate variability, and activity against a 30-day baseline.",
    hobbies: "HELM's Hobbies page: cards for outdoors, guitar, language, and more, each with weekly minutes.",
    news: "HELM's News page: a ranked brief with summaries and a why-it-matters line.",
    connectors: "HELM's Connectors page: Connector Doctor, add-by-URL, and calendar feeds.",
    tools: "HELM's Tools page: a grid of built-in tools from Task Queue to Periodic Table.",
  };
  // Warm the cache so swaps are instant.
  tabs.forEach((t) => { const i = new Image(); i.src = `assets/shots/${t.dataset.shot}.webp`; });
  function select(tab, focus) {
    tabs.forEach((t) => { const on = t === tab; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; });
    $("#tour-panel").setAttribute("aria-labelledby", tab.id);
    if (focus) tab.focus();
    tab.scrollIntoView({ block: "nearest", inline: "nearest", behavior: reduce ? "auto" : "smooth" });
    const swap = () => {
      img.src = `assets/shots/${tab.dataset.shot}.webp`;
      img.alt = ALT[tab.dataset.shot] || "";
      $("#tour-title").textContent = tab.dataset.title;
      $("#tour-text").textContent = tab.dataset.text;
      frame.classList.remove("is-swapping");
    };
    if (reduce) { swap(); return; }
    frame.classList.add("is-swapping");
    setTimeout(swap, 220);
  }
  tabs.forEach((t, i) => {
    t.tabIndex = i === 0 ? 0 : -1;
    t.addEventListener("click", () => select(t, false));
    t.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      select(tabs[(i + d + tabs.length) % tabs.length], true);
    });
  });

  /* ---------- Waitlist (Netlify Forms) ---------- */
  const invite = $("#invite-form");
  if (invite) {
    invite.addEventListener("submit", async (e) => {
      e.preventDefault();
      const status = $("#invite-status");
      const btn = $("#invite-btn");
      status.classList.remove("is-error");
      if (!invite.checkValidity()) { invite.reportValidity(); return; }
      btn.disabled = true;
      btn.textContent = "Joining…";
      try {
        const body = new URLSearchParams(new FormData(invite)).toString();
        const res = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
        if (!res.ok) throw new Error(String(res.status));
        status.textContent = "You're on the list. Watch your inbox for your quiz link.";
        btn.textContent = "You're in";
        invite.reset();
      } catch {
        status.classList.add("is-error");
        status.textContent = "That didn't go through. Check your connection and try again.";
        btn.disabled = false;
        btn.textContent = "Join the waitlist";
      }
    });
  }
})();
