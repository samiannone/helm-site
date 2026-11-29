// HELM marketing site: video clips, the walkthrough player, the trial quiz, and the waitlist form.
(() => {
  "use strict";
  document.documentElement.classList.add("js");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());


  /* ---------- Clips: play while on screen, pause when not ---------- */
  const clips = $$("video[data-clip]");
  if (reduce) {
    clips.forEach((v) => { v.autoplay = false; v.pause(); v.controls = true; });
  } else if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        const v = e.target;
        if (!v.hasAttribute("data-clip")) return;
        if (e.isIntersecting) {
          if (v.preload === "none") v.preload = "auto";
          v.play().catch(() => {});
        } else v.pause();
      });
    }, { rootMargin: "120px 0px", threshold: 0.2 });
    clips.forEach((v) => io.observe(v));
  }

  /* ---------- The walkthrough: a silent loop until someone presses play ---------- */
  const film = $("#film");
  const filmBtn = $("#film-play");
  if (film && filmBtn) {
    filmBtn.addEventListener("click", () => {
      film.removeAttribute("data-clip");
      film.loop = false;
      film.muted = false;
      film.controls = true;
      film.poster = film.dataset.poster || film.poster;
      film.src = film.dataset.full;
      film.closest(".film")?.classList.add("is-playing");
      film.play().catch(() => {});
      film.focus({ preventScroll: true });
    });
  }

  /* ---------- The walkthrough settles flat as it scrolls into view ---------- */
  const filmWrap = $("#film-wrap");
  if (filmWrap && !reduce) {
    let queued = false;
    const settle = () => {
      queued = false;
      const r = filmWrap.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(Math.max((vh - r.top) / (vh * 0.9), 0), 1);
      const e = 1 - Math.pow(1 - p, 3);
      filmWrap.style.setProperty("--tilt", `${(14 * (1 - e)).toFixed(2)}deg`);
      filmWrap.style.setProperty("--scale", (0.95 + 0.05 * e).toFixed(4));
    };
    window.addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(settle); } }, { passive: true });
    window.addEventListener("resize", settle);
    settle();
  }

  /* ---------- The phones straighten once they are in view ---------- */
  const phones = $("#phones");
  if (phones && "IntersectionObserver" in window) {
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { phones.classList.add("is-in"); seen.disconnect(); }
    }, { threshold: 0.35 });
    seen.observe(phones);
  }

  /* ---------- Nav: a hairline once the page has scrolled ---------- */
  const nav = $(".nav");
  if (nav) {
    const edge = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
    window.addEventListener("scroll", edge, { passive: true });
    edge();
  }

  /* ---------- Quiz preview: answers -> pages, agents, apps ---------- */
  const form = $("#quiz-form");
  const AGENTS = {
    brief: ["Morning Brief", "6:45 am"],
    shutdown: ["Evening Shutdown", "9:30 pm"],
    triage: ["Inbox Triage", "every 15 min"],
    sentinel: ["Deadline Sentinel", "hourly"],
    review: ["Weekly Review", "Sun 7 pm"],
    news: ["News Brief", "6:15 am"],
    career: ["Career Scout", "Mon and Thu 5 pm"],
    ventures: ["Venture Ops", "daily 8 am"],
    markets: ["Markets Brief", "weekdays 2:30 pm"],
    doctor: ["Connector Doctor", "Sun 10 am"],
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
      w.className = "when";
      w.textContent = AGENTS[k][1];
      li.append(n, w);
      li.style.animationDelay = `${i * 30}ms`;
      al.append(li);
    });
    $("#plan-sum").textContent = `${pages.length} pages, ${agents.length} agents, ${reads.length} apps`;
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

    const glass = $("#plan-glass");
    const mood = (state) => window.helmLiquid?.setState(glass, state);
    const reset = () => {
      mood("idle");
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
      mood("thinking");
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
        mood("speaking");
        timers.push(setTimeout(() => mood("idle"), 1600));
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
