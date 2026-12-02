/* LIQUIID home hero: the torch reveal.
   One real photo + depth map in a dark heading. Your cap lamp (cursor, finger, or scroll)
   lights the scene; where the beam has been stays faintly lit; once the lamp finds the
   miner the heading comes up and the headline and CTA land. No particles: the only
   atmosphere is a soft, low-frequency haze in the beam. (Three.js r170) */
import * as THREE from "./vendor/three.module.min.js";

var VERT = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";

var FRAG = [
  "precision highp float;",
  "uniform sampler2D tColor, tDepth, tMem;",
  "uniform vec2 uView, uOrigin, uScale, uLamp, uLook;",
  "uniform float uTime, uPower, uReveal, uBeam, uAmb, uLift, uHaze;",
  "varying vec2 vUv;",
  "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }",
  "float vnoise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);",
  "  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y); }",
  "float fbm(vec2 p){ float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++){ v += a * vnoise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return v; }",
  "void main(){",
  "  vec2 uv = uOrigin + vUv * uScale;",
  "  float d0 = texture2D(tDepth, uv).r;",
  "  uv += uLook * (d0 - 0.45) * 0.016;",
  "  uv = clamp(uv, 0.001, 0.999);",
  "  vec3 alb = texture2D(tColor, uv).rgb;",
  "  float d = texture2D(tDepth, uv).r;",
  /* relief from the depth map so the beam wraps the rock and the miner */
  "  vec2 px = uScale / uView * 2.5;",
  "  float dx = texture2D(tDepth, uv + vec2(px.x, 0.0)).r - texture2D(tDepth, uv - vec2(px.x, 0.0)).r;",
  "  float dy = texture2D(tDepth, uv + vec2(0.0, px.y)).r - texture2D(tDepth, uv - vec2(0.0, px.y)).r;",
  "  vec3 n = normalize(vec3(-dx * 7.0, -dy * 7.0, 1.0));",
  "  vec2 aspect = vec2(uView.x / max(uView.y, 1.0), 1.0);",
  "  vec2 q = (vUv - uLamp) * aspect;",
  "  float r = length(q);",
  "  float core = exp(-pow(r / (uBeam * 0.42), 2.0) * 2.2);",
  "  float skirt = exp(-pow(r / uBeam, 2.0) * 1.6);",
  "  vec3 L = normalize(vec3(-q * 1.5, 0.85));",
  "  float lam = 0.5 + 0.5 * max(dot(n, L), 0.0);",
  "  float near = mix(0.72, 1.22, d);",
  "  float beam = (core * 1.3 + skirt * 0.5) * lam * near * uPower;",
  "  float mem = texture2D(tMem, vUv).r;",
  "  vec3 warm = vec3(1.0, 0.93, 0.78);",
  "  float amb = uAmb + uReveal * uLift;",
  "  vec3 lit = alb * (amb + mem * 0.22 * (1.0 - uReveal * 0.7)) + alb * warm * beam * 1.3;",
  /* soft volumetric haze around the beam: smooth, slow, no dots */
  "  vec2 hp = vUv * aspect * 1.25 + vec2(uTime * 0.016, uTime * 0.009);",
  "  float hz = fbm(hp + 0.6 * fbm(hp * 0.7 - uTime * 0.011));",
  "  float wide = exp(-pow(r / (uBeam * 2.0), 2.0) * 1.3);",
  "  lit += warm * (0.05 + 0.16 * hz * hz) * wide * uHaze * uPower;",
  "  float vig = smoothstep(1.3, 0.3, length((vUv - 0.5) * vec2(aspect.x * 0.75, 1.0)));",
  "  lit *= mix(0.5, 1.0, vig);",
  "  lit = lit / (1.0 + lit * 0.22) * 1.1;",
  "  gl_FragColor = vec4(clamp(lit, 0.0, 1.0), 1.0);",
  "}"
].join("\n");

function tierOf() {
  var dm = navigator.deviceMemory || 8, cores = navigator.hardwareConcurrency || 8;
  var mobile = matchMedia("(max-width: 860px), (pointer: coarse)").matches;
  if (dm <= 2 || (mobile && cores <= 4 && dm <= 4)) return "low";
  return mobile || dm <= 4 ? "mid" : "high";
}
function pair(s, dx, dy) {
  var p = String(s || "").split(",").map(parseFloat);
  return [isNaN(p[0]) ? dx : p[0], isNaN(p[1]) ? dy : p[1]];
}
function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
function loadTex(loader, url) {
  return new Promise(function (res, rej) {
    loader.load(url, function (t) {
      t.colorSpace = THREE.NoColorSpace;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.generateMipmaps = true;
      res(t);
    }, undefined, rej);
  });
}

export function mount(slot, opts) {
  opts = opts || {};
  var canvas = slot.querySelector("canvas");
  if (!canvas) return null;
  var host = opts.host || slot;
  var tier = tierOf();
  var prCap = tier === "low" ? 1 : tier === "mid" ? 1.5 : 1.75;
  var subj = pair(slot.dataset.subject, 0.5, 0.45);          /* photo coords, from top left */
  var placeD = pair(slot.dataset.placeDesktop, 0.7, 0.3);    /* where the face sits on screen */
  var placeM = pair(slot.dataset.placeMobile, 0.5, 0.55);
  var zoomD = parseFloat(slot.dataset.zoomDesktop) || 1.4;
  var zoomM = parseFloat(slot.dataset.zoomMobile) || 1.2;
  var body = parseFloat(slot.dataset.body) || 0.3;           /* face to boots, photo height fraction */

  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false, alpha: false, depth: false, stencil: false,
    powerPreference: tier === "low" ? "low-power" : "high-performance" });
  renderer.setClearColor(0x050706, 1);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  var mem = document.createElement("canvas");
  var mctx = mem.getContext("2d");
  var memTex = new THREE.CanvasTexture(mem);
  memTex.minFilter = THREE.LinearFilter; memTex.magFilter = THREE.LinearFilter; memTex.generateMipmaps = false;

  var U = {
    tColor: { value: null }, tDepth: { value: null }, tMem: { value: memTex },
    uView: { value: new THREE.Vector2(1, 1) }, uOrigin: { value: new THREE.Vector2(0, 0) },
    uScale: { value: new THREE.Vector2(1, 1) }, uLamp: { value: new THREE.Vector2(0.2, 0.8) },
    uLook: { value: new THREE.Vector2(0, 0) }, uTime: { value: 0 }, uPower: { value: 0 },
    uReveal: { value: 0 }, uBeam: { value: 0.3 }, uAmb: { value: 0.035 }, uLift: { value: 0.6 },
    uHaze: { value: 1 }
  };
  var scene = new THREE.Scene();
  var cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  var quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false }));
  scene.add(quad);

  var W = 1, H = 1, tall = false, tex = [1, 1];
  var S = [0.5, 0.5];               /* subject on screen, uv from bottom */
  var view = { ox: 0, oy: 0, sx: 1, sy: 1 };
  var lamp = { x: 0.15, y: 0.8, tx: 0.15, ty: 0.8 };
  var input = "auto";               /* auto | pointer | touch */
  var ready = false, running = false, visible = true, raf = 0;
  var t0 = performance.now(), last = t0, powerAt = -1, revealAt = -1, subjLit = 0, autoT = 0, lastMove = t0;
  var scrollF = 0;

  function layout(push) {
    var place = tall ? placeM : placeD, zoom = (tall ? zoomM : zoomD) * (1 + (push || 0));
    var ta = tex[0] / tex[1], va = W / H;
    var fw = ta > va ? va / ta : 1, fh = ta > va ? 1 : ta / va;
    fw /= zoom; fh /= zoom;
    var sx = subj[0], sy = 1 - subj[1];
    var ox = sx - place[0] * fw, oy = sy - (1 - place[1]) * fh;
    ox = Math.max(0, Math.min(1 - fw, ox)); oy = Math.max(0, Math.min(1 - fh, oy));
    view = { ox: ox, oy: oy, sx: fw, sy: fh };
    U.uOrigin.value.set(ox, oy); U.uScale.value.set(fw, fh);
    S = [(sx - ox) / fw, (sy - oy) / fh];
  }
  function resize() {
    W = slot.clientWidth || innerWidth; H = slot.clientHeight || innerHeight;
    tall = W / H < 0.8;
    var pr = Math.min(prCap, devicePixelRatio || 1);
    renderer.setPixelRatio(pr); renderer.setSize(W, H, false);
    U.uView.value.set(W, H);
    U.uBeam.value = tall ? 0.21 : 0.26;
    mem.width = 128; mem.height = Math.max(32, Math.round(128 * H / W));
    mctx.fillStyle = "#000"; mctx.fillRect(0, 0, mem.width, mem.height);
    layout(revealAt >= 0 ? 0.04 : 0);
  }

  /* the lamp's search when nobody is steering: across the rib, over the floor, finds the boots, rises to the face */
  function autoPath(k) {
    var bootY = Math.max(0.06, S[1] - body * (1 / view.sy) * 0.92);
    var pts = tall
      ? [[0.12, 0.84], [0.86, 0.74], [0.82, 0.22], [S[0] + 0.05, bootY], [S[0], S[1] - 0.06]]
      : [[0.12, 0.8], [0.9, 0.78], [0.88, 0.2], [S[0] + 0.04, bootY], [S[0], S[1] - 0.05]];
    var seg = Math.min(pts.length - 2, Math.floor(k * (pts.length - 1)));
    var f = smooth(k * (pts.length - 1) - seg);
    return [pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * f, pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * f];
  }
  var AUTO_LEN = 4.4;

  function powerAtT(t) {
    if (powerAt < 0) return 0;
    var k = (t - powerAt) / 1.1;
    if (k >= 0.46) return 1;
    var F = [[0, 0], [0.1, 0.8], [0.17, 0.12], [0.28, 1], [0.34, 0.3], [0.44, 1]], v = 0;
    for (var i = 0; i < F.length; i++) if (k >= F[i][0]) v = F[i][1];
    return v;
  }
  function lampOn() { if (powerAt < 0) { powerAt = (performance.now() - t0) / 1000; kick(); } }
  function reveal() {
    if (revealAt >= 0) return;
    lampOn();
    revealAt = (performance.now() - t0) / 1000;
    if (opts.onReveal) opts.onReveal();
    kick();
  }

  function frame(now) {
    if (!running) return;
    var t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000); last = now;
    var pw = powerAtT(t);
    var rv = revealAt >= 0 ? smooth((t - revealAt) / 1.8) : 0;

    if (input === "auto" && powerAt >= 0) {
      autoT = Math.min(AUTO_LEN, autoT + dt * (pw > 0.5 ? 1 : 0.2));
      var a = autoPath(autoT / AUTO_LEN);
      if (revealAt >= 0) { a = [S[0] + Math.sin(t * 0.5) * 0.03, S[1] - 0.05 + Math.cos(t * 0.37) * 0.02 - scrollF * 0.25]; }
      lamp.tx = a[0]; lamp.ty = a[1];
      if (autoT >= AUTO_LEN) reveal();
    }
    var ease = input === "auto" ? 0.16 : 0.12;
    lamp.x += (lamp.tx - lamp.x) * ease; lamp.y += (lamp.ty - lamp.y) * ease;

    /* has the beam found the miner? */
    var asp = W / H, dxs = (lamp.x - S[0]) * asp, dys = lamp.y - (S[1] - 0.12);
    if (pw > 0.5 && Math.sqrt(dxs * dxs + dys * dys) < U.uBeam.value * 0.9) subjLit += dt;
    if (input !== "auto" && subjLit > 0.8) reveal();
    if (powerAt >= 0 && t - powerAt > 9) reveal();

    /* beam memory: where the lamp has been stays faintly lit */
    mctx.globalCompositeOperation = "source-over";
    mctx.fillStyle = "rgba(0,0,0," + (revealAt >= 0 ? 0.03 : 0.012) + ")";
    mctx.fillRect(0, 0, mem.width, mem.height);
    if (pw > 0.05) {
      var mx = lamp.x * mem.width, my = (1 - lamp.y) * mem.height, mr = U.uBeam.value * 0.62 * mem.height;
      var g = mctx.createRadialGradient(mx, my, 0, mx, my, mr);
      g.addColorStop(0, "rgba(255,255,255," + (0.045 * pw).toFixed(3) + ")");
      g.addColorStop(1, "rgba(255,255,255,0)");
      mctx.globalCompositeOperation = "lighter";
      mctx.fillStyle = g; mctx.beginPath(); mctx.arc(mx, my, mr, 0, 6.2832); mctx.fill();
    }
    memTex.needsUpdate = true;

    layout(rv * 0.04);
    U.uTime.value = t; U.uPower.value = pw; U.uReveal.value = rv;
    U.uLamp.value.set(lamp.x, lamp.y);
    U.uLook.value.set((lamp.x - 0.5) * 0.8, (lamp.y - 0.5) * 0.6);
    U.uBeam.value = (tall ? 0.21 : 0.26) * (1 + rv * 0.18);
    renderer.render(scene, cam);
    if (opts.onLamp) opts.onLamp(lamp.x, lamp.y, U.uBeam.value, pw);

    var moving = Math.abs(lamp.tx - lamp.x) + Math.abs(lamp.ty - lamp.y) > 0.002;
    if (moving) lastMove = now;
    var calm = revealAt >= 0 && t - revealAt > 2.2 && now - lastMove > 3500;
    if (calm) { running = false; return; }
    raf = requestAnimationFrame(frame);
  }
  function kick() {
    if (!running && visible && ready) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  function aim(clientX, clientY, kind) {
    var r = slot.getBoundingClientRect();
    lamp.tx = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
    lamp.ty = Math.max(0, Math.min(1, 1 - (clientY - r.top) / r.height));
    input = kind; lampOn(); kick();
  }
  function onPointer(e) { if (e.pointerType === "mouse" || e.pointerType === "pen") aim(e.clientX, e.clientY, "pointer"); }
  function onTouch(e) { var p = e.touches && e.touches[0]; if (p) aim(p.clientX, p.clientY, "touch"); }
  function onTouchEnd() { if (input === "touch") input = "auto"; }
  var lastY = scrollY;
  function onScroll() {
    var r = host.getBoundingClientRect();
    scrollF = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height)));
    var dy = scrollY - lastY; lastY = scrollY;
    if (input === "auto" && revealAt < 0 && dy > 0) autoT = Math.min(AUTO_LEN, autoT + dy / 140);
    if (scrollF > 0.14) reveal();
    kick();
  }
  host.addEventListener("pointermove", onPointer, { passive: true });
  host.addEventListener("touchstart", onTouch, { passive: true });
  host.addEventListener("touchmove", onTouch, { passive: true });
  host.addEventListener("touchend", onTouchEnd, { passive: true });
  addEventListener("scroll", onScroll, { passive: true });

  var ro = new ResizeObserver(function () { resize(); kick(); }); ro.observe(slot);
  var io = new IntersectionObserver(function (e) {
    visible = !!(e[0] && e[0].isIntersecting);
    if (visible) kick(); else { running = false; cancelAnimationFrame(raf); }
  }, { threshold: 0.01 });
  io.observe(slot);

  var loader = new THREE.TextureLoader();
  Promise.all([loadTex(loader, slot.dataset.src), loadTex(loader, slot.dataset.depth)]).then(function (tx) {
    U.tColor.value = tx[0]; U.tDepth.value = tx[1];
    tex = [tx[0].image.width, tx[0].image.height];
    resize();
    ready = true;
    if (opts.onReady) opts.onReady({ tier: tier });
    kick();
    setTimeout(lampOn, opts.lampDelay == null ? 450 : opts.lampDelay);
  }).catch(function (err) { if (opts.onError) opts.onError(err); });

  return {
    lampOn: lampOn, reveal: reveal,
    pause: function () { running = false; cancelAnimationFrame(raf); },
    resume: kick,
    dispose: function () {
      running = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      host.removeEventListener("pointermove", onPointer); host.removeEventListener("touchstart", onTouch);
      host.removeEventListener("touchmove", onTouch); host.removeEventListener("touchend", onTouchEnd);
      removeEventListener("scroll", onScroll);
      renderer.dispose(); quad.geometry.dispose(); quad.material.dispose(); memTex.dispose();
    }
  };
}
