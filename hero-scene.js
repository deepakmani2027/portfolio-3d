import * as THREE from 'three';
import { createSpider } from './hero-figure.js';

/* Night city + web-slinger. Everything generated in code. */
const canvas = document.getElementById('scene');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 760px)').matches;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, alpha: false, powerPreference: 'high-performance' });
} catch (e) {
  document.body.classList.add('no3d');
  document.dispatchEvent(new CustomEvent('scene:ready'));
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.8 : 2));
renderer.setSize(innerWidth, innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0a0716, 0.010);
const camera = new THREE.PerspectiveCamera(46, innerWidth / innerHeight, 0.1, 500);
const camBase = new THREE.Vector3(0, small ? 13.5 : 12, small ? 28 : 26);
camera.position.copy(camBase);

/* sky */
{
  const c = document.createElement('canvas');
  c.width = 32; c.height = 256;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#05030b'); g.addColorStop(.34, '#0a0620');
  g.addColorStop(.55, '#1d0a2b'); g.addColorStop(.66, '#36101f'); g.addColorStop(.82, '#12060f'); g.addColorStop(1, '#06030a');
  x.fillStyle = g; x.fillRect(0, 0, 32, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  scene.background = t;
}

/* stars */
{
  const n = small ? 220 : 460, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() - .5) * 320;
    pos[i * 3 + 1] = 26 + Math.random() * 70;
    pos[i * 3 + 2] = -40 - Math.random() * 160;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xcfd8ff, size: .5, transparent: true, opacity: .65, depthWrite: false })));
}

/* red moon glow */
{
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,240,235,.95)'); g.addColorStop(.16, 'rgba(255,150,140,.5)');
  g.addColorStop(.5, 'rgba(224,27,36,.16)'); g.addColorStop(1, 'rgba(224,27,36,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  moon.position.set(16, 30, -95); moon.scale.set(64, 64, 1);
  scene.add(moon);
}

/* lights */
scene.add(new THREE.AmbientLight(0x2a2344, 1.1));
scene.add(new THREE.HemisphereLight(0x4a3a7a, 0x0a0612, .8));
const key = new THREE.DirectionalLight(0xa9c0ff, 2.1); key.position.set(18, 34, 22); scene.add(key);
const redRim = new THREE.PointLight(0xff2d3c, 260, 120, 2); redRim.position.set(4, 9, 8); scene.add(redRim);
const blueRim = new THREE.PointLight(0x2b5cff, 180, 110, 2); blueRim.position.set(-16, 16, 10); scene.add(blueRim);

/* city */
function windowTex() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, 64, 128);
  for (let gy = 0; gy < 16; gy++) for (let gx = 0; gx < 8; gx++) {
    if (Math.random() < .5) continue;
    const warm = Math.random() < .75, a = .35 + Math.random() * .6;
    x.fillStyle = warm ? `rgba(255,206,130,${a})` : `rgba(150,196,255,${a * .8})`;
    x.fillRect(gx * 8 + 2, gy * 8 + 2, 4, 4);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const baseWin = windowTex();
const city = new THREE.Group();
scene.add(city);

function building(x, z, w, h, d, tint) {
  const tex = baseWin.clone();
  tex.needsUpdate = true;
  tex.repeat.set(Math.max(1, Math.round(w / 7)), Math.max(1, Math.round(h / 9)));
  tex.offset.set(Math.random(), Math.random());
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color: tint, roughness: .92, metalness: .08, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 2.0 })
  );
  mesh.position.set(x, h / 2, z);
  city.add(mesh);
  if (Math.random() < .22) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(.28, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff3b45 }));
    b.position.set(x, h + .4, z);
    city.add(b);
  }
}
{
  const tints = [0x16142a, 0x1b1733, 0x121020, 0x201a38];
  const rows = small ? 5 : 8, count = small ? 7 : 11;
  for (let r = 0; r < rows; r++) {
    const z = -58 - r * 22 + (Math.random() - .5) * 10, spread = 64 + r * 14;
    for (let i = 0; i < count; i++) {
      const x = -spread + (i / (count - 1)) * spread * 2 + (Math.random() - .5) * 7;
      building(x, z, 5 + Math.random() * 8, 10 + Math.random() * (r < 2 ? 30 : 52), 5 + Math.random() * 8, tints[(Math.random() * 4) | 0]);
    }
  }
}

/* web strands across the sky */
{
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  [[-26, 30, -6, 26, 34, -14, 4, .1], [-34, 22, -2, 10, 30, -10, 6, .09],
   [6, 32, -4, 38, 20, -12, 5, .08], [-12, 36, -18, 22, 28, -22, 3, .07],
   [-40, 16, -8, -8, 28, -4, 5, .08], [12, 14, 2, 34, 26, -6, 4, .06],
   [-20, 12, 0, -44, 26, -10, 5, .06]].forEach(([ax, ay, az, bx, by, bz, sag, op]) => {
    const a = V(ax, ay, az), b = V(bx, by, bz);
    const mid = a.clone().add(b).multiplyScalar(.5); mid.y -= sag;
    const pts = new THREE.QuadraticBezierCurve3(a, mid, b).getPoints(24);
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: 0xdfe8ff, transparent: true, opacity: op, depthWrite: false })));
  });
}

/* the web-slinger */
const hero = new THREE.Group();
scene.add(hero);
const spider = createSpider(THREE, { mobile: small });
hero.add(spider.figure);
hero.scale.setScalar(small ? 2.8 : 4.0);

/* fill lights that travel with the hero */
{
  const fill = new THREE.PointLight(0xfff2e2, 300, 40, 2);
  fill.position.set(3.2, 4.5, 7);
  hero.add(fill);
  const rim = new THREE.PointLight(0xff3344, 130, 30, 2);
  rim.position.set(-3.2, 1.5, -3.2);
  hero.add(rim);
  const kick = new THREE.PointLight(0x9fc0ff, 110, 28, 2);
  kick.position.set(-2.0, 4.0, 3.0);
  hero.add(kick);
}

/* the web line he hangs from */
const ropeGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
const ropeMat = new THREE.LineBasicMaterial({ color: 0xe8f0ff, transparent: true, opacity: .75 });
const ropeLine = new THREE.Line(ropeGeo, ropeMat);
scene.add(ropeLine);

/* dust */
let dust = null;
{
  const n = small ? 320 : 700, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() - .5) * 90;
    pos[i * 3 + 1] = Math.random() * 42;
    pos[i * 3 + 2] = -30 + Math.random() * 40;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  dust = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffe9d0, size: .09, transparent: true, opacity: .55, depthWrite: false }));
  scene.add(dust);
}

/* ---------------- scroll: the swing sequence ----------------
   One "beat" is one hold of the web. Between beats he lets go, flies to the
   next anchor and shoots a fresh line. Everything is driven by scroll
   progress and interpolated, so it stays continuous at any frame rate. */

const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', e => {
  ptr.tx = (e.clientX / innerWidth) * 2 - 1;
  ptr.ty = (e.clientY / innerHeight) * 2 - 1;
}, { passive: true });

const pageScrollMax = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
let scrollGoal = 0, scrollP = 0;
const readScroll = () => { scrollGoal = Math.min(1, Math.max(0, scrollY / pageScrollMax())); };
addEventListener('scroll', readScroll, { passive: true });
addEventListener('resize', readScroll, { passive: true });
readScroll();
scrollP = scrollGoal;

const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const smoothstep = u => { u = clamp01(u); return u * u * (3 - 2 * u); };
const lerp = (a, b, k) => a + (b - a) * k;

/* anchor, rope length, angle at the start and end of the swing, scroll window.
   `hang: 1` marks the beats where he just dangles. */
const BEATS = [
  { a: [8, 27, -10], L: 12.0, t0: 0.42, t1: -0.22, s: 0.00, e: 0.15 },
  { a: [-9, 31, -13], L: 13.0, t0: -0.38, t1: 0.20, s: 0.24, e: 0.40 },
  { a: [5, 22, -7], L: 8.0, t0: 0.16, t1: -0.13, s: 0.49, e: 0.58, hang: 1 },
  { a: [13, 33, -16], L: 14.0, t0: 0.42, t1: -0.26, s: 0.67, e: 0.85 },
  { a: [-4, 25, -10], L: 9.5, t0: -0.16, t1: 0.18, s: 0.92, e: 1.00, hang: 1 }
];

const beats = BEATS.map(b => {
  const anchor = new THREE.Vector3(b.a[0], b.a[1], b.a[2]);
  const at = (th, out) => out.set(anchor.x + Math.sin(th) * b.L, anchor.y - Math.cos(th) * b.L, anchor.z);
  const start = new THREE.Vector3(), end = new THREE.Vector3();
  at(b.t0, start); at(b.t1, end);
  return { a: b.a, L: b.L, t0: b.t0, t1: b.t1, s: b.s, e: b.e, hang: !!b.hang, anchor, start, end };
});

/* the free-flight arcs between beats */
const gaps = [];
for (let i = 0; i < beats.length - 1; i++) {
  const b0 = beats[i], b1 = beats[i + 1];
  const ctrl = b0.end.clone().add(b1.start).multiplyScalar(0.5);
  ctrl.y += 2.8; ctrl.z += 1.4;
  gaps.push({ s: b0.e, e: b1.s, b0, b1, ctrl });
}

/* joint targets for the three states: on the web, dangling, mid-flight */
const POSE = {
  swing:  { hR: -1.62, kR: 2.34, hL: -1.22, kL: 2.02, sR: -2.55, eR: 0.12, sL: 1.32, eL: -0.42 },
  hang:   { hR: -0.30, kR: 0.46, hL: -0.14, kL: 0.30, sR: -2.58, eR: 0.08, sL: 0.82, eL: -0.26 },
  flight: { hR: -2.12, kR: 2.52, hL: -1.82, kL: 2.30, sR: -2.62, eR: 0.04, sL: 1.52, eL: -0.34 }
};

const pos = new THREE.Vector3();
const ropeA = new THREE.Vector3(), ropeB = new THREE.Vector3();
const camWant = new THREE.Vector3(), lookWant = new THREE.Vector3();
const lookNow = new THREE.Vector3(0, 10, 0);
let tiltZ = 0, rollX = 0.16, ropeOn = 0.75;
let wSwing = 1, wHang = 0, wFlight = 0;

function stateAt(p, t) {
  let i = 0;
  for (let k = 0; k < beats.length; k++) if (p >= beats[k].s) i = k;
  const b = beats[i];

  if (p <= b.e) {                                   /* ---- on the web ---- */
    const u = smoothstep((p - b.s) / Math.max(1e-4, b.e - b.s));
    const edge = Math.sin(Math.PI * u);            /* no drift at the joins */
    const sway = Math.sin(t * 1.25 + i * 1.7) * (b.hang ? 0.05 : 0.028) * edge;
    const th = lerp(b.t0, b.t1, u) + sway;
    pos.set(b.anchor.x + Math.sin(th) * b.L, b.anchor.y - Math.cos(th) * b.L, b.anchor.z);
    tiltZ = -th * 0.85;
    rollX = 0.16 + Math.sin(t * 0.9) * 0.03 * edge;
    wSwing = b.hang ? 0 : 1; wHang = b.hang ? 1 : 0; wFlight = 0;
    ropeA.copy(b.anchor); ropeB.copy(pos); ropeOn = 0.75;
    return;
  }

  /* ---- in the air: release, arc over, shoot the next line ---- */
  const g = gaps[Math.min(i, gaps.length - 1)];
  const u = smoothstep((p - g.s) / Math.max(1e-4, g.e - g.s));
  const a = g.b0.end, c = g.ctrl, d = g.b1.start, iu = 1 - u;
  pos.set(
    iu * iu * a.x + 2 * iu * u * c.x + u * u * d.x,
    iu * iu * a.y + 2 * iu * u * c.y + u * u * d.y,
    iu * iu * a.z + 2 * iu * u * c.z + u * u * d.z
  );
  tiltZ = lerp(-g.b0.t1 * 0.85, -g.b1.t0 * 0.85, u);
  rollX = 0.16 + Math.sin(u * Math.PI) * 1.45;
  wSwing = 0; wHang = 0; wFlight = 1;

  if (u < 0.34) {                                   /* old line snaps free */
    ropeA.copy(g.b0.anchor); ropeB.copy(pos);
    ropeOn = 0.75 * (1 - u / 0.34);
  } else if (u > 0.54) {                            /* new line shoots out */
    const shoot = (u - 0.54) / 0.46;
    ropeA.copy(pos).lerp(g.b1.anchor, shoot); ropeB.copy(pos);
    ropeOn = 0.75 * Math.min(1, shoot * 1.7);
  } else {
    ropeOn = 0;
  }
}

const clock = new THREE.Clock();
let frames = 0, visible = true, lastNow = 0;
document.addEventListener('visibilitychange', () => { visible = !document.hidden; });

function applyPose(t) {
  const J = spider.joints;
  const w = wSwing + wHang + wFlight || 1;
  const mix = k => (POSE.swing[k] * wSwing + POSE.hang[k] * wHang + POSE.flight[k] * wFlight) / w;

  J.legR.hip.rotation.x = mix('hR') + Math.sin(t * 1.5) * 0.05;
  J.legL.hip.rotation.x = mix('hL') + Math.sin(t * 1.5 + 1.1) * 0.06;
  J.legR.knee.rotation.x = mix('kR') + Math.sin(t * 1.8 + 0.4) * 0.05;
  J.legL.knee.rotation.x = mix('kL') + Math.sin(t * 1.7) * 0.05;
  J.armR.shoulder.rotation.z = mix('sR');
  J.armR.elbow.rotation.x = mix('eR');
  J.armL.shoulder.rotation.z = mix('sL') + Math.sin(t * 1.15) * 0.06;
  J.armL.elbow.rotation.x = mix('eL');
  J.head.rotation.y = Math.sin(t * 0.5) * 0.12;
  spider.figure.rotation.x = rollX;

  hero.rotation.z = tiltZ;
  hero.rotation.y = Math.sin(t * 0.35) * 0.10;
}

function drawRope() {
  const p = ropeGeo.attributes.position.array;
  p[0] = ropeA.x; p[1] = ropeA.y; p[2] = ropeA.z;
  p[3] = ropeB.x; p[4] = ropeB.y; p[5] = ropeB.z;
  ropeGeo.attributes.position.needsUpdate = true;
  ropeMat.opacity = ropeOn;
  ropeLine.visible = ropeOn > 0.012;
}

function frame() {
  requestAnimationFrame(frame);
  if (!visible) return;

  const now = performance.now();
  const dt = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 1 / 60;
  lastNow = now;
  const t = clock.getElapsedTime();

  /* frame-rate independent easing toward the real scroll position */
  scrollP += (scrollGoal - scrollP) * (1 - Math.pow(0.006, dt));
  if (Math.abs(scrollGoal - scrollP) < 0.0002) scrollP = scrollGoal;

  frames++;
  if (scrollP >= 1 && frames % 3 !== 0) return;

  stateAt(scrollP, t);
  hero.position.copy(pos);
  applyPose(t);
  drawRope();

  if (dust) {
    const a = dust.geometry.attributes.position.array;
    for (let i = 1; i < a.length; i += 3) { a[i] += 0.012; if (a[i] > 44) a[i] = 0; }
    dust.geometry.attributes.position.needsUpdate = true;
  }

  ptr.x += (ptr.tx - ptr.x) * 0.05;
  ptr.y += (ptr.ty - ptr.y) * 0.05;

  const camK = 1 - Math.pow(0.00008, dt);
  const dist = small ? 26 : 22;
  camWant.set(pos.x - (small ? 1.0 : 3.4) + ptr.x * 1.6, Math.max(7, pos.y + 1.6 - ptr.y * 1.2), pos.z + dist);
  camera.position.lerp(camWant, camK);
  lookWant.set(pos.x - (small ? 2.2 : 5.0), pos.y - (small ? 5.0 : 0.6), pos.z);
  lookNow.lerp(lookWant, camK);
  camera.lookAt(lookNow);

  redRim.intensity = 240 + Math.sin(t * 0.8) * 40;
  renderer.render(scene, camera);
}

if (reduceMotion) {
  stateAt(0, 0);
  hero.position.copy(pos);
  applyPose(0);
  drawRope();
  camera.position.set(pos.x - (small ? 1.0 : 3.4), Math.max(7, pos.y + 1.6), pos.z + (small ? 26 : 22));
  camera.lookAt(pos.x - (small ? 2.2 : 5.0), pos.y - (small ? 5.0 : 0.6), pos.z);
  renderer.render(scene, camera);
} else {
  frame();
}

requestAnimationFrame(() => document.dispatchEvent(new CustomEvent('scene:ready')));
