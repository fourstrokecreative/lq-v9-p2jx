/* LIQUIID v9 hero: real-time WebGL decline (Three.js r170). Lazy-loaded from site.js. */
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

function col(hex) { return new THREE.Color(hex); }

function lerp(a, b, t) { return a + (b - a) * t; }
function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }

function pathAt(p, keys) {
  var i = 0;
  while (i < keys.length - 1 && p > keys[i + 1].p) i++;
  var a = keys[i], b = keys[i + 1];
  var t = smooth((p - a.p) / Math.max(0.0001, b.p - a.p));
  return {
    x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t),
    lx: lerp(a.lx, b.lx, t), ly: lerp(a.ly, b.ly, t), lz: lerp(a.lz, b.lz, t)
  };
}

function makeDust(count, spread, baseSize) {
  var geo = new THREE.BufferGeometry();
  var pos = new Float32Array(count * 3);
  var size = new Float32Array(count);
  var seed = new Float32Array(count);
  for (var i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * spread.x;
    pos[i * 3 + 1] = Math.random() * spread.y;
    pos[i * 3 + 2] = -Math.random() * spread.z;
    size[i] = baseSize * (0.6 + Math.random() * 1.1);
    seed[i] = Math.random() * 100;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  var mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    uniforms: {
      uColor: { value: col(0xffe38a) },
      uAmp: { value: 1 },
      uTime: { value: 0 }
    },
    vertexShader: "attribute float aSize;attribute float aSeed;uniform float uAmp;uniform float uTime;void main(){vec3 p=position;p.y+=sin(uTime*0.55+aSeed)*0.12;p.x+=sin(uTime*0.22+aSeed*1.7)*0.05;vec4 mv=modelViewMatrix*vec4(p,1.0);gl_PointSize=aSize*uAmp*(86.0/max(1.0,-mv.z));gl_Position=projectionMatrix*mv;}",
    fragmentShader: "uniform vec3 uColor;void main(){vec2 c=gl_PointCoord-0.5;float d=length(c);if(d>0.5)discard;float a=smoothstep(0.5,0.12,d);gl_FragColor=vec4(uColor,a*0.5);}"
  });
  return new THREE.Points(geo, mat);
}

function makeTruck() {
  var g = new THREE.Group();
  var bodyMat = new THREE.MeshStandardMaterial({ color: 0x2a332c, roughness: 0.72, metalness: 0.2 });
  var accent = new THREE.MeshStandardMaterial({ color: 0xffd100, roughness: 0.4, metalness: 0.15, emissive: 0xffd100, emissiveIntensity: 0.55 });
  var dark = new THREE.MeshStandardMaterial({ color: 0x111714, roughness: 0.9, metalness: 0.1 });
  var glass = new THREE.MeshStandardMaterial({ color: 0x1a2428, roughness: 0.2, metalness: 0.6 });
  var bed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 3.6), bodyMat);
  bed.position.set(0, 1.3, 0); g.add(bed);
  var cab = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 1.3), bodyMat);
  cab.position.set(0, 2.1, 1.6); g.add(cab);
  var wind = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.55, 0.08), glass);
  wind.position.set(0, 2.25, 2.26); g.add(wind);
  var tray = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.4, 2.2), bodyMat);
  tray.position.set(0, 2.0, -0.7); tray.rotation.x = -0.25; g.add(tray);
  var stripe = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.14, 3.62), accent);
  stripe.position.set(0, 1.3, 0); g.add(stripe);
  var bar = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 0.08), accent);
  bar.position.set(0, 2.75, 1.6); g.add(bar);
  for (var x = -0.85; x <= 0.85; x += 1.7) {
    for (var z = -1.2; z <= 1.4; z += 1.3) {
      var w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.38, 10), dark);
      w.rotation.z = Math.PI / 2; w.position.set(x, 0.42, z); g.add(w);
    }
  }
  g.scale.setScalar(1.35);
  return g;
}

function makeWorker() {
  var g = new THREE.Group();
  var suit = new THREE.MeshStandardMaterial({ color: 0x1c241e, roughness: 0.85, metalness: 0.05 });
  var vis = new THREE.MeshStandardMaterial({ color: 0xffd100, roughness: 0.35, metalness: 0.2, emissive: 0xffd100, emissiveIntensity: 0.95 });
  var skin = new THREE.MeshStandardMaterial({ color: 0x3a332c, roughness: 0.9 });
  var legs = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.7, 0.28), suit); legs.position.y = 0.35; g.add(legs);
  var torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.3), suit); torso.position.y = 0.95; g.add(torso);
  var tape = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.08, 0.32), vis); tape.position.y = 0.82; g.add(tape);
  var tape2 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.32), vis); tape2.position.y = 1.12; g.add(tape2);
  var head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.26), skin); head.position.y = 1.4; g.add(head);
  var hat = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.14, 8), vis); hat.position.y = 1.56; g.add(hat);
  var brim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 8), vis); brim.position.y = 1.5; g.add(brim);
  var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfff4c8, toneMapped: false }));
  lamp.position.set(0, 1.54, 0.22); g.add(lamp);
  g.scale.setScalar(1.35);
  return g;
}

function makeHeading(tier) {
  var group = new THREE.Group();
  var rock = new THREE.MeshStandardMaterial({ color: 0x1c261f, roughness: 0.92, metalness: 0.04, flatShading: true });
  var rock2 = new THREE.MeshStandardMaterial({ color: 0x141c18, roughness: 0.95, metalness: 0.03, flatShading: true });
  var steel = new THREE.MeshStandardMaterial({ color: 0x8a9088, roughness: 0.45, metalness: 0.7 });
  var tape = new THREE.MeshStandardMaterial({ color: 0xffd100, roughness: 0.3, metalness: 0.2, emissive: 0xffd100, emissiveIntensity: 0.7 });

  /* Tunnel from z ≈ 14 to z ≈ -36, mouth opens onto the pit rim. */
  var LEN = 50, MID = -11;
  var floor = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.22, LEN), new THREE.MeshStandardMaterial({ color: 0x121a16, roughness: 0.42, metalness: 0.38 }));
  floor.position.set(0, -0.06, MID); group.add(floor);
  var road = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.04, LEN), new THREE.MeshStandardMaterial({ color: 0x1a2220, roughness: 0.28, metalness: 0.55 }));
  road.position.set(0, 0.07, MID); group.add(road);

  var wallL = new THREE.Mesh(new THREE.BoxGeometry(0.75, 4.8, LEN), rock);
  wallL.position.set(-3.55, 2.2, MID); group.add(wallL);
  var wallR = wallL.clone(); wallR.position.x = 3.55; group.add(wallR);
  var ceil = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.5, LEN), rock2);
  ceil.position.set(0, 4.55, MID); group.add(ceil);

  var ribCount = tier === "low" ? 10 : 14;
  var ribGeo = new THREE.BoxGeometry(0.22, 4.4, 0.22);
  var capGeo = new THREE.BoxGeometry(7.1, 0.22, 0.22);
  var tapeGeo = new THREE.BoxGeometry(0.1, 0.18, 0.85);
  var ribs = new THREE.InstancedMesh(ribGeo, steel, ribCount * 2);
  var caps = new THREE.InstancedMesh(capGeo, steel, ribCount);
  var tapes = new THREE.InstancedMesh(tapeGeo, tape, ribCount * 2);
  var dummy = new THREE.Object3D();
  var ri = 0, ti = 0;
  for (var i = 0; i < ribCount; i++) {
    var z = 10 - i * 3.4;
    dummy.position.set(-3.28, 2.1, z); dummy.rotation.set(0, 0, 0); dummy.updateMatrix();
    ribs.setMatrixAt(ri++, dummy.matrix);
    dummy.position.set(3.28, 2.1, z); dummy.updateMatrix();
    ribs.setMatrixAt(ri++, dummy.matrix);
    dummy.position.set(0, 4.38, z); dummy.updateMatrix();
    caps.setMatrixAt(i, dummy.matrix);
    dummy.position.set(-3.26, 1.15, z); dummy.updateMatrix();
    tapes.setMatrixAt(ti++, dummy.matrix);
    dummy.position.set(3.26, 1.15, z); dummy.updateMatrix();
    tapes.setMatrixAt(ti++, dummy.matrix);
  }
  group.add(ribs, caps, tapes);

  if (tier !== "low") {
    var boltN = ribCount * 4;
    var bolts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.04, 0.04, 0.55, 5), steel, boltN);
    var bi = 0;
    for (var b = 0; b < ribCount; b++) {
      var bz = 10 - b * 3.4;
      for (var bx = -1.8; bx <= 1.8; bx += 1.2) {
        dummy.position.set(bx, 4.2, bz); dummy.rotation.set(0, 0, 0); dummy.updateMatrix();
        if (bi < boltN) bolts.setMatrixAt(bi++, dummy.matrix);
      }
    }
    group.add(bolts);
  }

  /* Vent bag along the left shoulder. */
  var vent = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 36, 8), new THREE.MeshStandardMaterial({ color: 0xcfc6a4, roughness: 0.7, metalness: 0.05 }));
  vent.rotation.x = Math.PI / 2;
  vent.position.set(-2.55, 3.55, -8);
  group.add(vent);

  var chunkN = tier === "low" ? 14 : 28;
  var chunkGeo = new THREE.IcosahedronGeometry(0.32, 0);
  var chunks = new THREE.InstancedMesh(chunkGeo, rock, chunkN);
  for (var c = 0; c < chunkN; c++) {
    var side = c % 2 === 0 ? -1 : 1;
    dummy.position.set(side * (2.85 + Math.random() * 0.35), 0.35 + Math.random() * 3.2, 8 - Math.random() * 40);
    dummy.rotation.set(Math.random() * 2, Math.random() * 2, Math.random() * 2);
    var s = 0.45 + Math.random() * 1.2;
    dummy.scale.set(s, s * 0.8, s * 1.1);
    dummy.updateMatrix();
    chunks.setMatrixAt(c, dummy.matrix);
  }
  group.add(chunks);

  /* Mouth frame + glow (z ≈ -35.8). */
  var frameMat = new THREE.MeshStandardMaterial({ color: 0xffd100, roughness: 0.35, metalness: 0.25, emissive: 0xffd100, emissiveIntensity: 0.4 });
  var frame = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.16, 0.16), frameMat);
  frame.position.set(0, 4.4, -35.7); group.add(frame);
  var fl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.6, 0.16), frameMat);
  fl.position.set(-3.6, 2.2, -35.7); group.add(fl);
  var fr = fl.clone(); fr.position.x = 3.6; group.add(fr);


  return group;
}

function makePit(tier) {
  var group = new THREE.Group();
  /* Rim sits just beyond the mouth at z ≈ -36. Outer radius ~33. */
  group.position.set(0, -0.2, -78);
  var segs = tier === "low" ? 22 : tier === "mid" ? 32 : 44;
  var benchMat = new THREE.MeshStandardMaterial({ color: 0x4a5c4e, roughness: 0.88, metalness: 0.08, flatShading: true });
  var benchMat2 = new THREE.MeshStandardMaterial({ color: 0x35443a, roughness: 0.9, metalness: 0.06, flatShading: true });
  var dustMat = new THREE.MeshStandardMaterial({ color: 0x8a7a52, roughness: 0.82, metalness: 0.05, flatShading: true });
  var stripeMat = new THREE.MeshStandardMaterial({ color: 0xc4b07a, roughness: 0.78, metalness: 0.05, flatShading: true });
  for (var i = 0; i < 7; i++) {
    var rIn = 6 + i * 4.8;
    var rOut = rIn + 5.0;
    var y = -0.3 - i * 2.45;
    var geo = new THREE.CylinderGeometry(rIn, rOut, 2.45, segs, 1, true);
    var mesh = new THREE.Mesh(geo, i % 2 ? benchMat : benchMat2);
    mesh.position.y = y;
    group.add(mesh);
    var lip = new THREE.Mesh(new THREE.RingGeometry(rIn, rIn + 1.35, segs), i % 2 ? dustMat : stripeMat);
    lip.rotation.x = -Math.PI / 2;
    lip.position.y = y + 1.22;
    group.add(lip);
  }
  var floor = new THREE.Mesh(new THREE.CircleGeometry(6.2, segs), benchMat2);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.3 - 7 * 2.45 + 1.2;
  group.add(floor);

  var land = new THREE.Mesh(
    new THREE.RingGeometry(40.5, 240, segs),
    new THREE.MeshStandardMaterial({ color: 0x1c241e, roughness: 0.96, metalness: 0.04, flatShading: true })
  );
  land.rotation.x = -Math.PI / 2;
  land.position.y = 0.02;
  group.add(land);

  /* Haul ramp on the far-left benches, clear of the truck path. */
  var ramp = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.32, 26), dustMat);
  ramp.position.set(-14, -5.6, 8);
  ramp.rotation.set(-0.38, 0.7, -0.08);
  group.add(ramp);

  var sky = new THREE.Mesh(
    new THREE.SphereGeometry(240, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x6a5a3a, side: THREE.BackSide, fog: true, toneMapped: false })
  );
  sky.position.y = 6;
  sky.name = "sky";
  group.add(sky);

  var sunDisc = new THREE.Mesh(
    new THREE.SphereGeometry(6, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xffd080, fog: false, toneMapped: false })
  );
  sunDisc.position.set(40, 28, -30);
  sunDisc.name = "sunDisc";
  group.add(sunDisc);

  return group;
}

var CAM_KEYS = [
  { p: 0.00, x: 0.15, y: 1.62, z: 10.2, lx: 0.0, ly: 1.45, lz: -12 },
  { p: 0.22, x: 0.25, y: 1.68, z: -4.0, lx: 0.2, ly: 1.20, lz: -24 },
  { p: 0.42, x: 0.15, y: 1.92, z: -23.0, lx: 2.0, ly: -4.0, lz: -72 },
  { p: 0.56, x: 10.0, y: 7.80, z: -44.0, lx: 12.0, ly: -4.5, lz: -74 },
  { p: 0.76, x: 28.0, y: 16.5, z: -52.0, lx: 6.0, ly: -6.5, lz: -80 },
  { p: 1.00, x: 38.0, y: 24.0, z: -46.0, lx: 2.0, ly: -8.0, lz: -78 }
];

export function mount(slot, opts) {
  opts = opts || {};
  var canvas = slot.querySelector("canvas");
  var tier = tierOf();
  var prCap = tier === "low" ? 1 : tier === "mid" ? 1.25 : 1.5;
  var renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: tier === "high",
    alpha: false,
    powerPreference: tier === "low" ? "low-power" : "high-performance",
    stencil: false,
    depth: true
  });
  renderer.setClearColor(0x070a08, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = false;

  var scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070a08, 0.052);
  scene.background = col(0x070a08);

  var camera = new THREE.PerspectiveCamera(54, 1, 0.12, 500);
  camera.position.set(0.15, 1.62, 10.2);

  var heading = makeHeading(tier);
  var pit = makePit(tier);
  scene.add(heading, pit);

  var truck = makeTruck();
  var truckR = 17.4;
  var truckY = -5.15;
  truck.position.set(Math.sin(0.85) * truckR, truckY, Math.cos(0.85) * truckR);
  truck.rotation.y = 0.85 + Math.PI / 2;
  pit.add(truck);

  var w1 = makeWorker(); w1.position.set(-1.2, 0, 4.2); heading.add(w1);
  var w2 = makeWorker(); w2.position.set(1.45, 0, 1.1); w2.rotation.y = -0.55; heading.add(w2);
  var w3 = makeWorker(); w3.position.set(14.2, -4.05, 8.5); w3.rotation.y = -0.8; pit.add(w3);
  var w4 = makeWorker(); w4.position.set(15.6, -4.05, 7.2); w4.rotation.y = 0.4; pit.add(w4);

  var dustCount = tier === "low" ? 160 : tier === "mid" ? 340 : 560;
  var dust = makeDust(dustCount, { x: 5.6, y: 3.8, z: 48 }, 1.15);
  dust.position.set(0, 0.5, 10);
  scene.add(dust);

  if (tier !== "low") {
    var pitDust = makeDust(tier === "high" ? 280 : 160, { x: 40, y: 16, z: 40 }, 1.6);
    pitDust.position.set(0, 2, -78);
    pitDust.name = "pitDust";
    scene.add(pitDust);
  }

  var amb = new THREE.AmbientLight(0x1c2620, 0.28);
  var hemi = new THREE.HemisphereLight(0x8aa0aa, 0x1a1810, 0.18);
  var lamp = new THREE.SpotLight(0xfff1c2, 3.8, 36, 0.46, 0.72, 1.4);
  lamp.position.set(0, 1.6, 11);
  var lampTarget = new THREE.Object3D();
  lampTarget.position.set(0, 1.2, -12);
  scene.add(lampTarget);
  lamp.target = lampTarget;
  var sun = new THREE.DirectionalLight(0xffc56a, 0.0);
  sun.position.set(40, 46, -28);
  var fill = new THREE.PointLight(0xffd100, 0.55, 16, 2);
  fill.position.set(0, 1.4, 5);
  var mouth = new THREE.PointLight(0xffb347, 0.15, 70, 1.2);
  mouth.position.set(0, 6, -40);
  var pitFill = new THREE.PointLight(0xffc878, 0.0, 90, 1.1);
  pitFill.position.set(0, 8, -78);
  scene.add(amb, hemi, lamp, sun, fill, mouth, pitFill);

  if (tier !== "low") {
    var hatLight = new THREE.PointLight(0xfff3c8, 0.9, 7, 2);
    hatLight.position.set(0, 1.6, 0.3);
    w1.add(hatLight);
  }

  var coneGeo = new THREE.ConeGeometry(5.4, 18, 18, 1, true);
  var coneMat = new THREE.MeshBasicMaterial({ color: 0xffe7a0, transparent: true, opacity: 0.06, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
  var cone = new THREE.Mesh(coneGeo, coneMat);
  scene.add(cone);
  var _dir = new THREE.Vector3();

  var ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  var progress = 0;
  var running = true;
  var visible = true;
  var raf = 0;
  var t0 = performance.now();
  var fogCol = col(0x070a08);
  var fogEnd = col(0x2a2218);
  var bgCol = col(0x070a08);

  function resize() {
    var w = slot.clientWidth || window.innerWidth;
    var h = slot.clientHeight || window.innerHeight;
    var pr = Math.min(prCap, window.devicePixelRatio || 1);
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  }
  resize();
  var ro = new ResizeObserver(resize);
  ro.observe(slot);

  function setProgress(p) {
    progress = Math.max(0, Math.min(1, p));
  }

  function setPointer(nx, ny) {
    ptr.tx = nx;
    ptr.ty = ny;
  }

  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    var t = (now - t0) / 1000;
    ptr.x += (ptr.tx - ptr.x) * 0.07;
    ptr.y += (ptr.ty - ptr.y) * 0.07;
    var p = progress;
    var lookSpread = 1 - p * 0.72;
    var k = pathAt(p, CAM_KEYS);

    camera.position.set(
      k.x + ptr.x * 0.85 * (1 - p * 0.45) + Math.sin(t * 0.55) * 0.02,
      k.y + ptr.y * 0.25 * lookSpread + Math.sin(t * 0.4) * 0.025,
      k.z
    );
    camera.lookAt(
      k.lx + ptr.x * 3.2 * lookSpread,
      k.ly + ptr.y * 1.6 * lookSpread,
      k.lz
    );

    lamp.position.copy(camera.position);
    lamp.position.y += 0.12;
    camera.getWorldDirection(_dir);
    lampTarget.position.copy(camera.position).addScaledVector(_dir, 14);
    lampTarget.position.y += ptr.y * 1.2;
    var under = 1 - smooth((p - 0.4) / 0.25);
    lamp.intensity = 3.8 * Math.max(0, under);
    lamp.color.setHex(p < 0.5 ? 0xfff1c2 : 0xffd38a);

    cone.position.copy(camera.position).addScaledVector(_dir, 8);
    cone.quaternion.copy(camera.quaternion);
    cone.rotateX(-Math.PI / 2);
    cone.material.opacity = 0.07 * Math.max(0, under);

    sun.intensity = Math.max(0, (p - 0.38) * 3.4);
    hemi.intensity = 0.18 + p * 0.7;
    mouth.intensity = 0.2 + smooth((p - 0.25) / 0.35) * 4.2;
    pitFill.intensity = smooth((p - 0.48) / 0.3) * 3.6;
    fill.intensity = 0.55 * Math.max(0.15, 1 - p * 0.7);
    amb.intensity = 0.28 + p * 0.22;
    renderer.toneMappingExposure = 1.1 + p * 0.35;
    scene.fog.density = lerp(0.052, 0.011, smooth(p));
    fogCol.copy(col(0x070a08)).lerp(fogEnd, smooth(Math.max(0, p - 0.4) / 0.6));
    scene.fog.color.copy(fogCol);
    bgCol.copy(fogCol);
    scene.background.copy(bgCol);
    var sky = pit.getObjectByName("sky");
    if (sky) sky.material.color.setHSL(0.08, 0.48 + p * 0.12, 0.20 + p * 0.38);
    var sunDisc = pit.getObjectByName("sunDisc");
    if (sunDisc) sunDisc.material.color.setHSL(0.09, 0.7, 0.45 + p * 0.25);

    dust.material.uniforms.uTime.value = t;
    dust.material.uniforms.uAmp.value = 0.95 + p * 0.25;
    dust.material.uniforms.uColor.value.set(p < 0.5 ? 0xffe38a : 0xffc56a);
    var pd = scene.getObjectByName("pitDust");
    if (pd) {
      pd.material.uniforms.uTime.value = t;
      pd.material.uniforms.uAmp.value = 0.3 + p * 1.1;
      pd.material.uniforms.uColor.value.set(0xffc56a);
    }

    var ang = 0.85 + t * 0.04 + p * 0.15;
    truck.position.set(Math.sin(ang) * truckR, truckY, Math.cos(ang) * truckR);
    truck.rotation.y = ang + Math.PI / 2;
    w1.rotation.y = -0.15 + ptr.x * 0.35;
    w3.rotation.y = -0.8 + Math.sin(t * 0.3) * 0.15;
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);

  var io = new IntersectionObserver(function (ents) {
    visible = ents[0] && ents[0].isIntersecting;
  }, { threshold: 0.01 });
  io.observe(slot);

  function onMove(e) {
    var r = slot.getBoundingClientRect();
    var x = (("touches" in e && e.touches[0]) ? e.touches[0].clientX : e.clientX);
    var y = (("touches" in e && e.touches[0]) ? e.touches[0].clientY : e.clientY);
    setPointer(((x - r.left) / r.width) * 2 - 1, -(((y - r.top) / r.height) * 2 - 1));
  }
  slot.addEventListener("pointermove", onMove, { passive: true });
  slot.addEventListener("touchmove", onMove, { passive: true });

  if (opts.onReady) opts.onReady({ tier: tier });

  return {
    setProgress: setProgress,
    setPointer: setPointer,
    pause: function () { running = false; if (raf) cancelAnimationFrame(raf); },
    resume: function () { if (!running) { running = true; raf = requestAnimationFrame(frame); } },
    dispose: function () {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      slot.removeEventListener("pointermove", onMove);
      slot.removeEventListener("touchmove", onMove);
      renderer.dispose();
      scene.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (Array.isArray(o.material)) o.material.forEach(function (m) { m.dispose(); });
          else o.material.dispose();
        }
      });
    }
  };
}

/* Compact orbiting pit + truck for later sections. One renderer; pause when offscreen. */
export function mountAccent(slot, opts) {
  opts = opts || {};
  var canvas = slot.querySelector("canvas");
  if (!canvas) return null;
  var tier = tierOf();
  if (tier === "low") return null;
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false, alpha: true, powerPreference: "low-power", stencil: false, depth: true });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(42, 1, 0.2, 200);
  camera.position.set(28, 16, 28);
  var pit = makePit("low");
  pit.position.set(0, 0, 0);
  var sky = pit.getObjectByName("sky"); if (sky) sky.visible = false;
  var sd = pit.getObjectByName("sunDisc"); if (sd) sd.visible = false;
  var truck = makeTruck();
  truck.position.set(16, -5.15, 6);
  truck.rotation.y = 1.1;
  pit.add(truck);
  var w = makeWorker(); w.position.set(14, -4.05, 8); pit.add(w);
  scene.add(pit);
  scene.add(new THREE.AmbientLight(0x2a332c, 0.55));
  scene.add(new THREE.HemisphereLight(0xffe0a0, 0x1a1810, 0.7));
  var sun = new THREE.DirectionalLight(0xffc56a, 1.8);
  sun.position.set(30, 40, 10);
  scene.add(sun);
  var running = true, visible = true, raf = 0, t0 = performance.now(), progress = 0;
  function resize() {
    var w = slot.clientWidth || 300, h = slot.clientHeight || 300;
    renderer.setPixelRatio(Math.min(1.25, window.devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  }
  resize();
  var ro = new ResizeObserver(resize);
  ro.observe(slot);
  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    var t = (now - t0) / 1000;
    var a = t * 0.18 + progress * 1.4;
    camera.position.set(Math.sin(a) * 42, 22 + Math.sin(t * 0.2) * 2, Math.cos(a) * 42);
    camera.lookAt(0, -5, 0);
    truck.rotation.y = 1.1 + t * 0.05;
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);
  var io = new IntersectionObserver(function (ents) {
    visible = ents[0] && ents[0].isIntersecting;
  }, { threshold: 0.05 });
  io.observe(slot);
  if (opts.onReady) opts.onReady({ tier: tier });
  return {
    setProgress: function (p) { progress = Math.max(0, Math.min(1, p)); },
    pause: function () { running = false; if (raf) cancelAnimationFrame(raf); },
    resume: function () { if (!running) { running = true; raf = requestAnimationFrame(frame); } },
    dispose: function () {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      renderer.dispose();
    }
  };
}
