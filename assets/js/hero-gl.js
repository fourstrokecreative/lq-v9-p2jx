/* LIQUIID v10 hero: lamp on. Cap-lamp flicker, lit haze, depth dolly up the heading (Three.js r170). */
import * as THREE from "./vendor/three.module.min.js";

function tierOf() {
  var dm = navigator.deviceMemory || 8;
  var cores = navigator.hardwareConcurrency || 8;
  var mobile = matchMedia("(max-width: 860px), (pointer: coarse)").matches;
  if (dm && dm <= 2) return "low";
  if (mobile && cores <= 4 && dm && dm <= 4) return "low";
  if (mobile || dm <= 4) return "mid";
  return "high";
}

function loadTex(loader, url, color) {
  return new Promise(function (resolve, reject) {
    loader.load(url, function (tex) {
      tex.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      tex.minFilter = THREE.LINEAR_MIPMAP_LINEAR;
      tex.magFilter = THREE.LINEAR;
      tex.anisotropy = 4;
      tex.generateMipmaps = true;
      tex.needsUpdate = true;
      resolve(tex);
    }, undefined, reject);
  });
}

var VERT = [
  "varying vec2 vUv;",
  "void main(){",
  "  vUv = uv;",
  "  gl_Position = vec4(position.xy, 0.0, 1.0);",
  "}"
].join("\n");

var FRAG = [
  "precision highp float;",
  "uniform sampler2D tColorA, tDepthA, tColorB, tDepthB, tLines;",
  "uniform vec2 uView, uTexA, uTexB, uLamp, uLook, uPanA, uPanB, uFocusA, uFocusB;",
  "uniform float uProgress, uTime, uFill, uZoom, uMix, uAmbient, uLampSize, uLampAmt, uMode, uPara, uPower, uHaze, uPush;",
  "uniform vec3 uLampColor;",
  "varying vec2 vUv;",

  "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }",
  "float vnoise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);",
  "  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y); }",
  "float fbm(vec2 p){ float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++){ v += a * vnoise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return v; }",
  "vec2 cover(vec2 uv, vec2 tex, vec2 view, vec2 pan, float zoom, vec2 focus){",
  "  float tra = tex.x / max(tex.y, 1.0);",
  "  float vra = view.x / max(view.y, 1.0);",
  "  vec2 s = uv;",
  "  if (tra > vra){",
  "    float w = vra / tra;",
  "    float x0 = (1.0 - w) * 0.5 + pan.x;",
  "    s.x = s.x * w + x0;",
  "  } else {",
  "    float h = tra / vra;",
  "    float y0 = (1.0 - h) * 0.5 + pan.y;",
  "    s.y = s.y * h + y0;",
  "  }",
  "  s = (s - focus) / zoom + focus;",
  "  return s;",
  "}",

  "vec4 samplePlate(sampler2D tColor, sampler2D tDepth, vec2 tex, vec2 pan, vec2 look, float zoom, vec2 focus, float push){",
  "  vec2 uv = cover(vUv, tex, uView, pan, zoom, focus);",
  "  float d0 = texture2D(tDepth, clamp(uv, 0.0, 1.0)).r;",
  "  uv = focus + (uv - focus) / (1.0 + push * d0);",
  "  uv += look * uPara * (1.0 - d0);",
  "  uv = clamp(uv, 0.0, 1.0);",
  "  vec3 col = texture2D(tColor, uv).rgb;",
  "  float dep = texture2D(tDepth, uv).r;",
  "  return vec4(col, dep);",
  "}",

  "void main(){",
  "  vec4 a = samplePlate(tColorA, tDepthA, uTexA, uPanA, uLook, uZoom, uFocusA, uPush);",
  "  vec4 b = samplePlate(tColorB, tDepthB, uTexB, uPanB, uLook * 0.5, mix(1.0, 1.06, uMix), uFocusB, 0.0);",
  "  float m = smoothstep(0.0, 1.0, uMix);",
  "  vec3 alb = mix(a.rgb, b.rgb, m);",
  "  float dep = mix(a.a, b.a, m);",

  "  vec2 aspect = vec2(uView.x / max(uView.y, 1.0), 1.0);",
  "  vec2 p = (vUv - uLamp) * aspect;",
  "  float dist = length(p);",
  "  float core = exp(-pow(dist / max(uLampSize * 0.22, 0.001), 2.0) * 2.8);",
  "  float halo = exp(-pow(dist / max(uLampSize, 0.001), 2.0) * 2.1);",
  "  float lamp = (core * 1.35 + halo * 0.45) * uLampAmt * uPower;",
  "  lamp *= mix(0.75, 1.15, dep);",

  "  float ambient = (uAmbient + uFill * 0.85) * mix(0.18, 1.0, clamp(uPower * 1.4, 0.0, 1.0));",
  "  vec3 lit = alb * (ambient + lamp * uLampColor);",
  "  /* faint warm bounce near the beam */",
  "  lit += alb * uLampColor * halo * 0.12 * uLampAmt * uPower;",
  "  /* lit haze: coal dust hanging in the beam, with soft rays from the lamp */",
  "  if (uHaze > 0.01){",
  "    vec2 hp = vUv * aspect * 3.2 + vec2(uTime * 0.035, -uTime * 0.022);",
  "    float hz = fbm(hp + fbm(hp * 0.6 + uTime * 0.018));",
  "    float ang = atan(p.y, p.x + 0.0001);",
  "    float rays = 0.68 + 0.32 * vnoise(vec2(ang * 4.0 + 20.0, uTime * 0.12));",
  "    rays = mix(1.0, rays, smoothstep(0.03, 0.28, dist));",
  "    float wide = exp(-pow(dist / max(uLampSize * 1.7, 0.001), 2.0) * 1.5);",
  "    lit += uLampColor * hz * hz * wide * rays * uHaze * uPower * uLampAmt * 0.55;",
  "  }",

  "  /* soft vignette so type sits on darkness, weaker at knock-off */",
  "  float vig = smoothstep(-0.05, 0.48, vUv.x) * smoothstep(1.12, 0.62, vUv.x);",
  "  vig = mix(0.55 + 0.45 * vig, 0.9 + 0.1 * vig, uFill);",
  "  lit *= vig;",

  "  /* film grain, very light */",
  "  float g = fract(sin(dot(vUv * uView + uTime * 0.0, vec2(12.9898,78.233))) * 43758.5453);",
  "  lit += (g - 0.5) * 0.02;",

  "  /* Blueprint / schematic line work, revealed by the lamp */",
  "  if (uMode > 1.5 && uMode < 2.5){",
  "    vec2 luv = cover(vUv, uTexA, uView, uPanA, uZoom, uFocusA);",
  "    float ln = texture2D(tLines, clamp(luv, 0.0, 1.0)).r;",
  "    float reveal = max(lamp, 0.22);",
  "    vec3 ink = vec3(1.0, 0.82, 0.02);",
  "    lit = lit * 0.86 + ink * ln * reveal * 1.55;",
  "  }",

  "  /* portal bloom: daylight floods in as the heading opens to knock-off */",
  "  float flash = smoothstep(0.0, 0.5, uMix) * smoothstep(1.0, 0.5, uMix);",
  "  lit += vec3(1.0, 0.95, 0.84) * flash * 0.5;",
  "  gl_FragColor = vec4(clamp(lit, 0.0, 1.0), 1.0);",
  "}"
].join("\n");

var DUST_V = [
  "attribute float aSize;",
  "attribute float aSeed;",
  "uniform float uTime, uAmp, uPr;",
  "varying float vA;",
  "void main(){",
  "  vec3 p = position;",
  "  p.x += sin(uTime * 0.13 + aSeed) * 0.02;",
  "  p.y += fract(uTime * 0.02 + aSeed) * 0.04 - 0.02;",
  "  vec4 mv = modelViewMatrix * vec4(p, 1.0);",
  "  gl_PointSize = min(9.0 * uPr, aSize * uAmp * uPr * 3.2);",
  "  gl_Position = projectionMatrix * mv;",
  "  vA = 0.55;",
  "}"
].join("\n");

var DUST_F = [
  "precision highp float;",
  "uniform vec3 uColor;",
  "uniform vec2 uLamp;",
  "uniform float uLampSize, uLampAmt;",
  "uniform vec2 uView;",
  "varying float vA;",
  "void main(){",
  "  vec2 c = gl_PointCoord - 0.5;",
  "  float d = length(c);",
  "  if (d > 0.5) discard;",
  "  float a = smoothstep(0.5, 0.08, d) * vA;",
  "  /* only really visible inside the beam */",
  "  vec2 scr = gl_FragCoord.xy / uView;",
  "  vec2 aspect = vec2(uView.x / max(uView.y, 1.0), 1.0);",
  "  float dist = length((scr - uLamp) * aspect);",
  "  float beam = exp(-pow(dist / max(uLampSize * 1.05, 0.001), 2.0) * 1.8) * uLampAmt;",
  "  a *= beam;",
  "  if (a < 0.01) discard;",
  "  gl_FragColor = vec4(uColor, a);",
  "}"
].join("\n");

function makeDust(count) {
  var geo = new THREE.BufferGeometry();
  var pos = new Float32Array(count * 3);
  var size = new Float32Array(count);
  var seed = new Float32Array(count);
  for (var i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 2.2;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 2.2;
    pos[i * 3 + 2] = -0.6 - Math.random() * 1.8;
    size[i] = 0.55 + Math.random() * 1.15;
    seed[i] = Math.random() * 100;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  var mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    uniforms: {
      uColor: { value: new THREE.Color(0xffe7b0) },
      uTime: { value: 0 },
      uAmp: { value: 1 },
      uPr: { value: 1 },
      uLamp: { value: new THREE.Vector2(0.6, 0.55) },
      uLampSize: { value: 0.24 },
      uLampAmt: { value: 1 },
      uView: { value: new THREE.Vector2(1, 1) }
    },
    vertexShader: DUST_V,
    fragmentShader: DUST_F
  });
  return new THREE.Points(geo, mat);
}

export function mount(slot, opts) {
  opts = opts || {};
  var canvas = slot.querySelector("canvas");
  if (!canvas) return null;
  var modeName = (slot.getAttribute("data-gl-mode") || "journey").toLowerCase();
  var modeId = modeName === "blueprint" ? 2 : modeName === "strata" ? 3 : modeName === "lamp" ? 1 : 0;
  var tier = tierOf();
  var prCap = tier === "low" ? 1 : tier === "mid" ? 1.25 : 1.5;
  var dustN = tier === "low" ? 70 : tier === "mid" ? 120 : 180;

  var renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: false,
    alpha: false,
    powerPreference: tier === "low" ? "low-power" : "high-performance",
    stencil: false,
    depth: false
  });
  renderer.setClearColor(0x070a08, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  var scene = new THREE.Scene();
  var camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 1;

  var uniforms = {
    tColorA: { value: null },
    tDepthA: { value: null },
    tColorB: { value: null },
    tDepthB: { value: null },
    uView: { value: new THREE.Vector2(1, 1) },
    uTexA: { value: new THREE.Vector2(1, 1) },
    uTexB: { value: new THREE.Vector2(1, 1) },
    uLamp: { value: new THREE.Vector2(0.62, 0.56) },
    uLook: { value: new THREE.Vector2(0, 0) },
    uPanA: { value: new THREE.Vector2(0, 0) },
    uPanB: { value: new THREE.Vector2(0, 0) },
    uFocusA: { value: new THREE.Vector2(0.50, 0.54) },
    uFocusB: { value: new THREE.Vector2(0.52, 0.58) },
    uProgress: { value: 0 },
    uTime: { value: 0 },
    uFill: { value: 0 },
    uZoom: { value: 1 },
    uMix: { value: 0 },
    uAmbient: { value: 0.16 },
    uLampSize: { value: 0.24 },
    uLampAmt: { value: 1 },
    uLampColor: { value: new THREE.Color(1.0, 0.93, 0.72) },
    tLines: { value: null },
    uMode: { value: 0 },
    uPara: { value: modeId === 3 ? 0.09 : 0.045 },
    uPower: { value: 0 },
    uHaze: { value: modeId === 0 || modeId === 1 ? 1.0 : modeId === 3 ? 0.55 : 0.35 },
    uPush: { value: 0 }
  };
  uniforms.uMode.value = modeId;

  var quad = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: uniforms,
      vertexShader: VERT,
      fragmentShader: FRAG,
      depthTest: false,
      depthWrite: false,
      toneMapped: false
    })
  );
  scene.add(quad);
  var dust = makeDust(dustN);
  scene.add(dust);

  var progress = 0;
  var ptr = { x: 0.2, y: 0, tx: 0.2, ty: 0, has: false };
  var running = false;
  var visible = true;
  var raf = 0;
  var t0 = performance.now();
  var lastInput = performance.now();
  var settled = 0;
  var ready = false;
  var powerAt = -1; /* seconds (render clock) when the lamp was switched on */
  var FLICK = [[0, 0], [0.12, 0.85], [0.18, 0.15], [0.30, 1], [0.36, 0.35], [0.46, 1]];
  function powerAtT(t) {
    if (powerAt < 0) return 0;
    var k = (t - powerAt) / 1.1;
    if (k >= 0.46) return 1;
    var v = 0;
    for (var i = 0; i < FLICK.length; i++) if (k >= FLICK[i][0]) v = FLICK[i][1];
    return v;
  }
  function lampOn() {
    if (powerAt >= 0) return;
    powerAt = (performance.now() - t0) / 1000;
    kick();
  }

  function viewPan() {
    var w = slot.clientWidth || 1, h = slot.clientHeight || 1;
    var tall = w / h < 0.72;
    if (modeId === 0) {
      /* Home journey: keep the tradesperson right of the headline. */
      if (tall) {
        uniforms.uPanA.value.set(0.0, 0.04);
        uniforms.uPanB.value.set(0.0, 0.02);
        uniforms.uFocusA.value.set(0.52, 0.62);
      } else {
        uniforms.uPanA.value.set(0.0, -0.05);
        uniforms.uPanB.value.set(0.0, 0.0);
        uniforms.uFocusA.value.set(0.06, 0.50);
      }
    } else {
      var fx = parseFloat(slot.getAttribute("data-focus-x"));
      var fy = parseFloat(slot.getAttribute("data-focus-y"));
      if (isNaN(fx)) fx = tall ? 0.52 : 0.55;
      if (isNaN(fy)) fy = tall ? 0.58 : 0.50;
      uniforms.uPanA.value.set(0, 0);
      uniforms.uPanB.value.set(0, 0);
      uniforms.uFocusA.value.set(fx, fy);
      uniforms.uFocusB.value.set(fx, fy);
    }
  }

  function resize() {
    var w = slot.clientWidth || window.innerWidth;
    var h = slot.clientHeight || window.innerHeight;
    var pr = Math.min(prCap, window.devicePixelRatio || 1);
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    uniforms.uView.value.set(w, h);
    dust.material.uniforms.uView.value.set(w, h);
    dust.material.uniforms.uPr.value = pr;
    viewPan();
  }

  function kick() {
    lastInput = performance.now();
    settled = 0;
    if (!running && visible && ready) {
      running = true;
      raf = requestAnimationFrame(frame);
    }
  }

  function setProgress(p) {
    p = Math.max(0, Math.min(1, p));
    if (Math.abs(p - progress) < 0.0008) return;
    progress = p;
    kick();
  }

  function setPointer(nx, ny) {
    ptr.tx = nx;
    ptr.ty = ny;
    ptr.has = true;
    kick();
  }

  function frame(now) {
    if (!running) return;
    if (!visible) { running = false; return; }
    var t = (now - t0) / 1000;
    ptr.x += (ptr.tx - ptr.x) * 0.09;
    ptr.y += (ptr.ty - ptr.y) * 0.09;
    var p = progress;

    var movingPtr = Math.abs(ptr.tx - ptr.x) > 0.0015 || Math.abs(ptr.ty - ptr.y) > 0.0015;
    var idleFor = now - lastInput;
    var intro = powerAt >= 0 && (t - powerAt) < 4.6;
    if (intro) { lastInput = now; }
    if (!movingPtr && idleFor > 2600) {
      settled++;
      if (settled > 10) {
        /* one last still frame, then sleep */
        render(t, p);
        running = false;
        return;
      }
    } else {
      settled = 0;
    }

    raf = requestAnimationFrame(frame);
    render(t, p);
  }

  function render(t, p) {
    var tall = (slot.clientWidth || 1) / (slot.clientHeight || 1) < 0.72;
    var homeX = modeId === 0 ? (tall ? 0.44 : 0.64) : (tall ? 0.58 : 0.64);
    var homeY = modeId === 0 ? (tall ? 0.56 : 0.54) : (tall ? 0.66 : 0.54);
    var lx, ly;
    if (ptr.has) {
      lx = 0.5 + ptr.x * 0.48;
      ly = 0.5 + ptr.y * 0.42;
    } else {
      /* scripted look-around: the lamp reads the headline, then settles on the work */
      var since = powerAt >= 0 ? t - powerAt : 0;
      var txY = tall ? 0.74 : 0.66;
      var k1 = smooth((since - 0.5) / 1.6), k2 = smooth((since - 2.3) / 1.4);
      var sx = 0.14 + (0.74 - 0.14) * k1, sy = txY + Math.sin(k1 * 3.14) * 0.03;
      lx = sx + (homeX - sx) * k2;
      ly = sy + (homeY - sy) * k2;
      if (modeId === 0) ly -= p * (tall ? 0.16 : 0.1);
    }
    if (modeId !== 0 && !ptr.has) { lx = homeX + (lx - homeX) * 0.35; ly = homeY + (ly - homeY) * 0.35; }
    var pw = powerAtT(t);
    uniforms.uPower.value = pw;
    uniforms.uLamp.value.set(lx, ly);
    uniforms.uLook.value.set(ptr.x * 0.9, ptr.y * 0.7);
    uniforms.uProgress.value = p;
    uniforms.uTime.value = t;
    var tallZ = (slot.clientWidth || 1) / (slot.clientHeight || 1) < 0.72;
    if (modeId === 0) {
      var walk = smooth(Math.min(1, p / 0.66));
      uniforms.uZoom.value = (tallZ ? 1.08 : 1.28) + walk * 0.34;
      uniforms.uPush.value = walk * 0.22;
      uniforms.uMix.value = smooth(Math.max(0, (p - 0.62) / 0.28));
      uniforms.uFill.value = smooth(Math.max(0, (p - 0.55) / 0.35));
      uniforms.uAmbient.value = (tall ? 0.25 : 0.21) + uniforms.uFill.value * 0.18;
      uniforms.uLampAmt.value = 1.25 * (1.0 - uniforms.uFill.value * 0.72);
      uniforms.uLampSize.value = tall ? 0.34 : 0.26;
    } else if (modeId === 2) {
      /* blueprint: keep the plate readable, lamp traces the drawing */
      uniforms.uZoom.value = (tallZ ? 1.04 : 1.12) + p * 0.08;
      uniforms.uMix.value = 0;
      uniforms.uFill.value = 0.15;
      uniforms.uAmbient.value = 0.28;
      uniforms.uLampAmt.value = 1.15;
      uniforms.uLampSize.value = tall ? 0.42 : 0.34;
    } else if (modeId === 3) {
      /* strata: stronger parallax, gentler lamp, more of the land showing */
      var ambS = parseFloat(slot.getAttribute("data-ambient"));
      if (isNaN(ambS)) ambS = 0.42;
      uniforms.uZoom.value = (tallZ ? 1.06 : 1.12) + p * 0.08;
      uniforms.uMix.value = 0;
      uniforms.uFill.value = 0.38;
      uniforms.uAmbient.value = ambS;
      uniforms.uLampAmt.value = 0.7;
      uniforms.uLampSize.value = tall ? 0.5 : 0.4;
    } else {
      /* lamp, single plate */
      var amb = parseFloat(slot.getAttribute("data-ambient"));
      if (isNaN(amb)) amb = 0.20;
      uniforms.uZoom.value = (tallZ ? 1.06 : 1.16);
      uniforms.uMix.value = 0;
      uniforms.uFill.value = 0;
      uniforms.uAmbient.value = amb;
      uniforms.uLampAmt.value = 1.28;
      uniforms.uLampSize.value = tall ? 0.36 : 0.28;
    }
    uniforms.uLampColor.value.setRGB(
      1.0,
      0.93 - uniforms.uFill.value * 0.04,
      0.72 + uniforms.uFill.value * 0.08
    );

    dust.material.uniforms.uTime.value = t;
    dust.material.uniforms.uLamp.value.copy(uniforms.uLamp.value);
    dust.material.uniforms.uLampSize.value = uniforms.uLampSize.value;
    dust.material.uniforms.uLampAmt.value = uniforms.uLampAmt.value * 0.95 * pw;
    dust.material.uniforms.uAmp.value = 0.9 + (1.0 - uniforms.uFill.value) * 0.3;
    dust.visible = modeId !== 2 && uniforms.uLampAmt.value > 0.12;

    renderer.render(scene, camera);
    if (opts.onLamp) opts.onLamp(lx, ly, uniforms.uLampSize.value, pw * uniforms.uLampAmt.value);
  }

  function smooth(t) {
    t = Math.max(0, Math.min(1, t));
    return t * t * (3 - 2 * t);
  }

  resize();
  var ro = new ResizeObserver(function () { resize(); kick(); });
  ro.observe(slot);

  var io = new IntersectionObserver(function (ents) {
    visible = !!(ents[0] && ents[0].isIntersecting);
    if (visible) kick();
    else if (raf) { running = false; cancelAnimationFrame(raf); }
  }, { threshold: 0.02 });
  io.observe(slot);

  function onMove(e) {
    var r = slot.getBoundingClientRect();
    var ev = ("touches" in e && e.touches[0]) ? e.touches[0] : e;
    var nx = ((ev.clientX - r.left) / r.width) * 2 - 1;
    var ny = -(((ev.clientY - r.top) / r.height) * 2 - 1);
    setPointer(nx, ny);
  }
  slot.addEventListener("pointermove", onMove, { passive: true });
  slot.addEventListener("pointerdown", onMove, { passive: true });
  slot.addEventListener("touchmove", onMove, { passive: true });

  var loader = new THREE.TextureLoader();
  var srcA = slot.getAttribute("data-src-a");
  var dA = slot.getAttribute("data-depth-a");
  var srcB = slot.getAttribute("data-src-b") || srcA;
  var dB = slot.getAttribute("data-depth-b") || dA;
  var srcLines = slot.getAttribute("data-src-lines");
  var jobs = [
    loadTex(loader, srcA, true),
    loadTex(loader, dA, false),
    loadTex(loader, srcB, true),
    loadTex(loader, dB, false)
  ];
  if (srcLines) jobs.push(loadTex(loader, srcLines, false));

  Promise.all(jobs).then(function (tex) {
    uniforms.tColorA.value = tex[0];
    uniforms.tDepthA.value = tex[1];
    uniforms.tColorB.value = tex[2];
    uniforms.tDepthB.value = tex[3];
    uniforms.uTexA.value.set(tex[0].image.width, tex[0].image.height);
    uniforms.uTexB.value.set(tex[2].image.width, tex[2].image.height);
    if (tex[4]) uniforms.tLines.value = tex[4];
    ready = true;
    if (opts.onReady) opts.onReady({ tier: tier, mode: modeName });
    kick();
    if (modeId !== 0 || opts.autoLamp) setTimeout(lampOn, 120);
    else setTimeout(lampOn, 3000);
  }).catch(function (err) {
    if (opts.onError) opts.onError(err);
  });

  return {
    setProgress: setProgress,
    lampOn: lampOn,
    setPointer: setPointer,
    pause: function () { running = false; if (raf) cancelAnimationFrame(raf); },
    resume: function () { kick(); },
    dispose: function () {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      slot.removeEventListener("pointermove", onMove);
      slot.removeEventListener("pointerdown", onMove);
      slot.removeEventListener("touchmove", onMove);
      renderer.dispose();
      quad.geometry.dispose();
      quad.material.dispose();
      dust.geometry.dispose();
      dust.material.dispose();
    }
  };
}
