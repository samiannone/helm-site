// HELM's living form, ported from the app (packages/ui/src/motion/liquid): clear glass holding ink
// and the HELM mark, drawn by one fragment shader. Every form on the page shares one WebGL context
// and is copied onto its own 2D canvas. Paused off screen, one still frame under reduced motion,
// and the flat mark left in place where WebGL isn't available.
(() => {
  "use strict";

  const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.0,1.0);}";

  const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime, uSpin, uOrbit, uSplit, uCalm, uRipple, uPulse, uTint, uShadow, uZoom;
uniform float uShapeA, uShapeB, uBlend, uMark, uSway, uFill, uSlosh;
uniform vec2 uLamp;
uniform vec3 uInk, uGlint, uSignal;

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
vec3 turn(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
}
float swell(vec3 p, float t) {
  vec3 q = p * 1.7 + vec3(0.0, t * 0.3, 0.0);
  q += 0.7 * sin(q.yzx * 1.25 + t * 0.45);
  q += 0.35 * sin(q.zxy * 2.3 - t * 0.3);
  return sin(q.x) * sin(q.y) * sin(q.z);
}
float solid(vec3 q, float id) {
  if (id < 0.5) return length(q) - 0.74;
  if (id < 1.5) {
    vec3 d = abs(q) - 0.4;
    return length(max(d, 0.0)) + min(max(d.x, max(d.y, d.z)), 0.0) - 0.14;
  }
  if (id < 2.5) return (abs(q.x) + abs(q.y) + abs(q.z) - 0.92) * 0.577 - 0.03;
  if (id < 3.5) {
    q.y -= clamp(q.y, -0.26, 0.26);
    return length(q) - 0.46;
  }
  if (id < 4.5) return (length(q / vec3(0.82, 0.82, 0.42)) - 1.0) * 0.42;
  vec2 c = vec2(length(q.xz) - 0.4, abs(q.y) - 0.42);
  return min(max(c.x, c.y), 0.0) + length(max(c, 0.0)) - 0.1;
}
float give(float id) {
  return id < 0.5 ? 1.0 : 0.1;
}
float shell(vec3 q) {
  q.y *= 1.0 + 0.08 * uSplit;
  float d = mix(solid(q, uShapeA), solid(q, uShapeB), uBlend);
  float soft = mix(give(uShapeA), give(uShapeB), uBlend);
  d += soft * uCalm * 0.15 * swell(q * 0.62, uTime);
  if (uRipple > 0.002) d += (0.4 + 0.6 * soft) * uRipple * 0.035 * swell(q * 1.9 + 3.0, uTime * 2.2);
  if (uPulse > 0.002) d -= uPulse * (0.04 + 0.022 * sin(q.y * 6.0 - uTime * 7.0));
  return d;
}
vec3 frame(vec3 p) {
  float lean = 0.36 * (1.0 - mix(give(uShapeA), give(uShapeB), uBlend)) / 0.9;
  float c = cos(lean), s = sin(lean);
  p = vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z);
  return turn(p, uSpin);
}
float tall(float id) {
  if (id < 0.5) return 0.7;
  if (id < 1.5) return 0.52;
  if (id < 2.5) return 0.8;
  if (id < 3.5) return 0.68;
  if (id < 4.5) return 0.78;
  return 0.5;
}
float surface(vec3 w) {
  float h = mix(tall(uShapeA), tall(uShapeB), uBlend);
  return mix(-h, h, clamp(uFill, 0.0, 1.0)) + uSlosh * w.x + 0.012 * sin(w.x * 7.0 + uTime * 1.8) + 0.008 * sin(w.z * 9.0 - uTime * 2.3);
}
float fit(float id) {
  if (id < 0.5) return 1.0;
  if (id < 1.5) return 0.84;
  if (id < 2.5) return 0.72;
  if (id < 3.5) return 0.94;
  if (id < 4.5) return 1.0;
  return 0.84;
}
float bar(vec3 m, float x, float y, float h) {
  vec3 d = abs(m - vec3(x, y, 0.0)) - vec3(0.0555, h - 0.012, 0.0555);
  return length(max(d, 0.0)) + min(max(d.x, max(d.y, d.z)), 0.0) - 0.012;
}
float mark(vec3 p) {
  float size = mix(fit(uShapeA), fit(uShapeB), uBlend);
  vec3 m = turn(p, uSway) / size;
  float voice = 0.5 * uRipple + uPulse;
  float left = 0.31 * (1.0 + 0.14 * voice * sin(uTime * 9.0));
  float right = 0.31 * (1.0 + 0.14 * voice * sin(uTime * 9.0 + 2.1));
  float mid = 0.14 * (1.0 + 0.3 * voice * sin(uTime * 11.0 + 4.0));
  float d = min(bar(m, -0.1995, 0.0, left), min(bar(m, 0.0, 0.02 * sin(uTime * 1.3), mid), bar(m, 0.1995, 0.0, right)));
  return d * size;
}
float veils(vec3 s) {
  float r = length(s.xz);
  s = turn(s, uOrbit + uSplit * 2.6 * (0.8 - r));
  vec3 w = s * (1.25 - 0.25 * uPulse);
  float t = uTime * (1.0 + 0.8 * uRipple);
  w += 0.85 * sin(w.yzx * 1.4 + t * 0.4);
  w += 0.4 * sin(w.zxy * 2.6 - t * 0.3);
  float f = w.y * 0.95 + 0.5 * sin(w.x * 1.2 - t * 0.25);
  float g = abs(fract(f) - 0.5);
  return smoothstep(0.13, 0.0, g);
}
float map(vec3 p) {
  return shell(frame(p));
}
vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.004, -0.004);
  return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
}
void main() {
  float side = min(uRes.x, uRes.y);
  vec2 uv = (gl_FragCoord.xy * 2.0 - uRes) / side / uZoom;
  uv.y -= 0.08 * uShadow;
  vec3 ro = vec3(0.0, 0.0, 3.4);
  vec3 rd = normalize(vec3(uv * 0.62, -1.75));

  float b = dot(ro, rd);
  float disc = b * b - (dot(ro, ro) - 1.5);
  float near = 1e5;
  float hit = 0.0;
  float t = -b - sqrt(max(disc, 0.0));
  if (disc > 0.0) {
    for (int i = 0; i < 56; i++) {
      float d = map(ro + rd * t);
      near = min(near, d);
      if (d < 0.0015) { hit = 1.0; break; }
      t += d * 0.7;
      if (t > 5.2) break;
    }
  }
  float px = 2.4 / side / uZoom;
  float cover = max(hit, 1.0 - smoothstep(0.0, px * 2.0, near));

  vec2 sp = vec2(uv.x / (0.5 + 0.25 * uSplit), (uv.y + 0.86) / 0.07);
  float fall = exp(-dot(sp, sp)) * smoothstep(1.0, 0.7, abs(uv.x));
  float shade = uShadow * 0.2 * fall;
  float gather = uShadow * 0.5 * exp(-dot(sp * 2.4, sp * 2.4));
  vec4 under = vec4(uGlint * gather * shade * 2.0, shade);
  if (cover < 0.003) { gl_FragColor = under; return; }

  vec3 p = ro + rd * t;
  vec3 n = normalAt(p);
  vec3 key = normalize(vec3(-0.5 + 0.75 * uLamp.x, 0.78 + 0.6 * uLamp.y, 0.55));
  float facing = max(dot(n, -rd), 0.0);
  float fres = pow(1.0 - facing, 2.2);
  vec3 refl = reflect(rd, n);

  vec3 bent = refract(rd, n, mix(0.9, 0.72, mix(give(uShapeA), give(uShapeB), uBlend)));
  float reach = 1e5;
  float solidMark = 0.0;
  vec3 mcol = vec3(0.0);
  if (uMark > 0.01) {
    float mt = 0.0;
    float closest = 1e5;
    float got = 0.0;
    for (int i = 0; i < 24; i++) {
      float d = mark(p + bent * mt);
      closest = min(closest, d);
      if (d < 0.002) { got = 1.0; break; }
      mt += d;
      if (mt > 1.7) break;
    }
    solidMark = max(got, 1.0 - smoothstep(0.0, px * 1.4, closest)) * uMark;
    if (solidMark > 0.003) {
      reach = mt;
      vec3 mp = p + bent * mt;
      vec2 e = vec2(0.003, -0.003);
      vec3 mn = normalize(e.xyy * mark(mp + e.xyy) + e.yyx * mark(mp + e.yyx) + e.yxy * mark(mp + e.yxy) + e.xxx * mark(mp + e.xxx));
      mcol = mix(mix(uInk, uSignal, uTint), uGlint, 0.2 * max(dot(mn, key), 0.0));
      solidMark *= mix(0.74, 0.96, max(dot(mn, -bent), 0.0));
    }
  }

  float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  float sum = 0.0;
  float pooled = 0.0;
  float skin = 0.0;
  for (int i = 0; i < 24; i++) {
    float along = 0.03 + 0.064 * (float(i) + jit);
    if (along > reach) break;
    vec3 w = p + bent * along;
    vec3 s = frame(w);
    float inside = shell(s);
    float depth = smoothstep(-0.03, -0.24, inside);
    if (uFill < 0.0) {
      sum += veils(s) * depth;
    } else {
      float under = surface(w) - w.y;
      float wet = step(0.0, under) * step(inside, -0.01);
      pooled += wet * (0.55 + 0.9 * veils(s));
      skin += step(inside, -0.01) * smoothstep(0.022, 0.0, abs(under));
    }
  }
  float ink = (1.0 - exp(-sum * (0.085 + 0.04 * uRipple + 0.04 * uPulse))) * mix(1.0, 0.6, uMark);
  if (uFill >= 0.0) ink = (1.0 - exp(-pooled * 0.13)) * 0.85 + min(skin, 1.0) * 0.4;

  vec3 tintc = mix(uInk, uSignal, uTint);
  float rim = 0.5 * pow(fres, 4.0) + 0.1 * fres;
  float lee = pow(max(dot(n, key) * 0.5 + 0.5, 0.0), 2.0) * (1.0 - fres) * 0.07;
  float veil = clamp(rim + lee + ink * 0.72, 0.0, 0.95);
  vec3 col = mcol * solidMark * (1.0 - veil) + tintc * veil;
  float a = solidMark * (1.0 - veil) + veil;

  vec3 off = refl - key;
  float lamp = exp(-(off.x * off.x * 30.0 + off.y * off.y * 90.0 + off.z * off.z * 30.0)) * 0.9;
  float far = smoothstep(0.35, 0.75, fres) * smoothstep(0.95, 0.6, fres) * pow(max(dot(n, normalize(vec3(0.6, -0.7, 0.2))), 0.0), 1.5) * 0.9;
  float nearEdge = smoothstep(0.45, 0.7, fres) * smoothstep(0.92, 0.7, fres) * pow(max(dot(n, normalize(vec3(-0.6, 0.75, 0.1))), 0.0), 3.0) * 0.7;
  float shimmer = 0.6 + 0.4 * swell(frame(p) * 1.4 + 9.0, uTime * 1.6);
  float pool = pow(max(dot(n, normalize(vec3(0.45, -0.7, 0.4))), 0.0), 4.0) * (1.0 - fres) * 0.3 * shimmer;
  float light = clamp(lamp + far + nearEdge + pool, 0.0, 1.0);
  col = col * (1.0 - light) + uGlint * light;
  a = a * (1.0 - light) + light;

  vec4 drop = vec4(col, a) * cover;
  gl_FragColor = drop + under * (1.0 - drop.a);
}`;

  /* ---------- Pose: where a state is heading, eased every frame (pose.ts) ---------- */
  const SHAPES = ["bead", "block", "gem", "pill", "lens", "column"];
  const REST = { split: 0, calm: 0.9, ripple: 0, pulse: 0, tint: 0, spin: 0.22, orbit: 0.3 };

  function poseFor(state, excited) {
    const pose =
      state === "thinking" ? { ...REST, split: 1, calm: 1.1, spin: 0.35, orbit: 1.3 }
      : state === "speaking" ? { ...REST, split: 0.08, calm: 1, pulse: 0.5, spin: 0.3 }
      : REST;
    return excited ? { ...pose, split: Math.max(pose.split, 0.34), spin: pose.spin + 0.35, orbit: pose.orbit + 0.6 } : pose;
  }
  function settled(state, shape) {
    const cut = Math.max(0, SHAPES.indexOf(shape));
    return { ...poseFor(state, false), time: 7.4, turn: 0.5, around: 3.7, shapeA: cut, shapeB: cut, blend: 1, fill: -1, slosh: 0, lampX: 0, lampY: 0 };
  }
  const swayAt = (time) => 0.42 * Math.sin(time * 0.4);
  const ease = (from, to, dt, rate) => from + (to - from) * (1 - Math.exp(-dt * rate));
  const clamp1 = (v) => Math.max(-1, Math.min(1, v));

  function advance(sim, state, dt, lamp, excited) {
    const to = poseFor(state, excited);
    sim.lampX = ease(sim.lampX, clamp1(lamp ? lamp.x : 0), dt, 5);
    sim.lampY = ease(sim.lampY, clamp1(lamp ? lamp.y : 0), dt, 5);
    for (const k of ["split", "calm", "tint", "spin", "orbit"]) sim[k] = ease(sim[k], to[k], dt, k === "split" ? 3.2 : k === "calm" ? 4 : k === "tint" ? 5 : 2);
    sim.ripple = ease(sim.ripple, to.ripple, dt, 12);
    sim.pulse = ease(sim.pulse, to.pulse, dt, 12);
    sim.time += dt;
    sim.turn += dt * sim.spin;
    sim.around += dt * sim.orbit;
  }

  /* ---------- Palette: read from the page's tokens (palette.ts) ---------- */
  let probe;
  function rgbOf(css) {
    probe = probe || document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!probe || !css) return null;
    probe.canvas.width = probe.canvas.height = 1;
    probe.fillStyle = "black";
    probe.fillStyle = css;
    probe.fillRect(0, 0, 1, 1);
    const d = probe.getImageData(0, 0, 1, 1).data;
    return [d[0] / 255, d[1] / 255, d[2] / 255];
  }
  const luma = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  function readPalette(el) {
    const style = getComputedStyle(el);
    const token = (name, fallback) => rgbOf(style.getPropertyValue(name).trim()) || fallback;
    const ink = token("--ink", [0.07, 0.07, 0.07]);
    const bg = token("--bg", [1, 1, 1]);
    const light = luma(ink) > luma(bg) ? ink : bg;
    return { ink, glint: light.map((v) => 0.5 + v / 2), signal: token("--signal", ink) };
  }

  /* ---------- Pointer: one listener for every form (pointer.ts) ---------- */
  let pointer = null;
  window.addEventListener("pointermove", (e) => { pointer = e.pointerType === "touch" ? null : { x: e.clientX, y: e.clientY }; }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { pointer = null; });

  /* ---------- Renderer: one WebGL context shared by every form (renderer.ts) ---------- */
  const UNIFORMS = ["uRes", "uTime", "uSpin", "uOrbit", "uSplit", "uCalm", "uRipple", "uPulse", "uTint", "uShadow", "uZoom", "uShapeA", "uShapeB", "uBlend", "uMark", "uSway", "uFill", "uSlosh", "uLamp", "uInk", "uGlint", "uSignal"];
  let shared;
  function renderer() {
    if (shared !== undefined) return shared;
    shared = null;
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
    if (!gl) return shared;
    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const vert = compile(gl.VERTEX_SHADER, VERT);
    const frag = compile(gl.FRAGMENT_SHADER, FRAG);
    const program = gl.createProgram();
    if (!vert || !frag || !program) return shared;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.bindAttribLocation(program, 0, "a");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return shared;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.disable(gl.BLEND);
    const at = Object.fromEntries(UNIFORMS.map((n) => [n, gl.getUniformLocation(program, n)]));
    canvas.addEventListener("webglcontextlost", () => { shared = undefined; });
    shared = {
      draw(target, side, sim, palette, shadow, mark) {
        if (gl.isContextLost()) { shared = undefined; return false; }
        if (canvas.width < side || canvas.height < side) canvas.width = canvas.height = Math.max(side, canvas.width);
        gl.viewport(0, 0, side, side);
        gl.uniform2f(at.uRes, side, side);
        gl.uniform1f(at.uTime, sim.time);
        gl.uniform1f(at.uSpin, sim.turn);
        gl.uniform1f(at.uOrbit, sim.around);
        gl.uniform1f(at.uSplit, sim.split);
        gl.uniform1f(at.uCalm, sim.calm);
        gl.uniform1f(at.uRipple, sim.ripple);
        gl.uniform1f(at.uPulse, sim.pulse);
        gl.uniform1f(at.uTint, sim.tint);
        gl.uniform1f(at.uShadow, shadow ? 1 : 0);
        gl.uniform1f(at.uZoom, shadow ? 1 : 1.15);
        gl.uniform1f(at.uShapeA, sim.shapeA);
        gl.uniform1f(at.uShapeB, sim.shapeB);
        gl.uniform1f(at.uBlend, sim.blend);
        gl.uniform1f(at.uMark, mark ? 1 : 0);
        gl.uniform1f(at.uSway, swayAt(sim.time));
        gl.uniform1f(at.uFill, sim.fill);
        gl.uniform1f(at.uSlosh, sim.slosh);
        gl.uniform2f(at.uLamp, sim.lampX, sim.lampY);
        gl.uniform3fv(at.uInk, palette.ink);
        gl.uniform3fv(at.uGlint, palette.glint);
        gl.uniform3fv(at.uSignal, palette.signal);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        target.clearRect(0, 0, side, side);
        target.drawImage(canvas, 0, canvas.height - side, side, side, 0, 0, side, side);
        return true;
      },
    };
    return shared;
  }

  /* ---------- Forms: <span data-liquid="bead" data-size="180"> ---------- */
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MAX_SIDE = 640;
  const forms = [];

  function mount(host) {
    if (!renderer()) return null;
    const size = Number(host.dataset.size) || 160;
    const form = {
      host,
      shape: host.dataset.liquid || "bead",
      mark: host.dataset.mark !== "off",
      shadow: host.dataset.shadow === "off" ? false : size >= 120,
      state: host.dataset.state || "idle",
      excited: false,
      visible: false,
      size,
    };
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    form.canvas = canvas;
    form.ctx = ctx;
    form.palette = readPalette(host);
    form.sim = settled(form.state, form.shape);
    host.classList.add("is-live");
    host.append(canvas);
    if (host.hasAttribute("data-interactive")) {
      host.addEventListener("pointerenter", (e) => { form.excited = e.pointerType !== "touch"; });
      host.addEventListener("pointerleave", () => { form.excited = false; });
    }
    forms.push(form);
    return form;
  }

  function paint(form) {
    const side = Math.max(16, Math.min(MAX_SIDE, Math.round(form.size * Math.min(window.devicePixelRatio || 1, 2))));
    if (form.canvas.width !== side) form.canvas.width = form.canvas.height = side;
    const r = renderer();
    if (!r || !r.draw(form.ctx, side, form.sim, form.palette, form.shadow, form.mark)) {
      form.host.classList.remove("is-live");
      form.canvas.remove();
      forms.splice(forms.indexOf(form), 1);
    }
  }

  let raf = 0;
  let last = 0;
  function tick(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    let any = false;
    for (const f of forms.slice()) {
      if (!f.visible) continue;
      any = true;
      const box = f.host.getBoundingClientRect();
      const lamp = pointer ? { x: (pointer.x - (box.left + box.width / 2)) / 420, y: (box.top + box.height / 2 - pointer.y) / 420 } : null;
      advance(f.sim, f.state, dt, lamp, f.excited);
      paint(f);
    }
    if (any && !document.hidden) raf = requestAnimationFrame(tick);
    else last = 0;
  }
  const wake = () => { if (!raf && !reduce) raf = requestAnimationFrame(tick); };

  function start() {
    document.querySelectorAll("[data-liquid]").forEach(mount);
    if (reduce) { forms.forEach(paint); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        const f = forms.find((x) => x.host === e.target);
        if (f) f.visible = e.isIntersecting;
      });
      wake();
    });
    forms.forEach((f) => io.observe(f.host));
    document.addEventListener("visibilitychange", wake);
  }

  /** Let the page set a form's state ("idle", "thinking", "speaking"). */
  window.helmLiquid = {
    setState(host, state) {
      const f = forms.find((x) => x.host === host);
      if (!f) return;
      f.state = state;
      if (reduce) { f.sim = settled(state, f.shape); paint(f); } else wake();
    },
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
