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
hero.scale.setScalar(small ? 3.0 : 4.0);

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

/* the web line */
const anchor = new THREE.Vector3(small ? 5 : 9, small ? 33 : 26, -10);
const ropeLen = 12;
const ropeGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
scene.add(new THREE.Line(ropeGeo, new THREE.LineBasicMaterial({ color: 0xe8f0ff, transparent: true, opacity: .75 })));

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

/* input + scroll */
const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', e => {
  ptr.tx = (e.clientX / innerWidth) * 2 - 1;
  ptr.ty = (e.clientY / innerHeight) * 2 - 1;
}, { passive: true });

let scrollP = 0;
const onScroll = () => { scrollP = Math.min(1, Math.max(0, scrollY / Math.max(1, innerHeight))); };
addEventListener('scroll', onScroll, { passive: true });
onScroll();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.8 : 2));
});

function setRope() {
  const p = ropeGeo.attributes.position.array;
  p[0] = anchor.x; p[1] = anchor.y; p[2] = anchor.z;
  p[3] = hero.position.x; p[4] = hero.position.y; p[5] = hero.position.z;
  ropeGeo.attributes.position.needsUpdate = true;
}

const clock = new THREE.Clock();
const look = new THREE.Vector3(0, 9, 0);
let frames = 0, visible = true;
document.addEventListener('visibilitychange', () => { visible = !document.hidden; });

function frame() {
  requestAnimationFrame(frame);
  if (!visible) return;
  frames++;
  if (scrollP >= 1 && frames % 3 !== 0) return;

  const t = clock.getElapsedTime();
  const theta = .34 * Math.sin(t * .62) + .05 * Math.sin(t * 1.9);

  hero.position.set(
    anchor.x + Math.sin(theta) * ropeLen,
    anchor.y - Math.cos(theta) * ropeLen + Math.sin(t * .9) * .08,
    anchor.z
  );
  hero.rotation.z = -theta * .9;
  hero.rotation.y = Math.sin(t * .35) * .12;

  const J = spider.joints;
  J.legR.hip.rotation.x = -1.72 + Math.sin(t * 1.5) * .09;
  J.legL.hip.rotation.x = -1.32 + Math.sin(t * 1.5 + 1.1) * .10;
  J.legR.knee.rotation.x = 2.45 + Math.sin(t * 1.8 + .4) * .08;
  J.legL.knee.rotation.x = 2.15 + Math.sin(t * 1.7) * .08;
  J.armL.shoulder.rotation.z = 1.38 + Math.sin(t * 1.2) * .09;
  J.armL.elbow.rotation.x = -0.42 + Math.sin(t * 1.4 + .6) * .10;
  J.head.rotation.y = Math.sin(t * .5) * .12;
  spider.figure.rotation.x = 0.16 + Math.sin(t * .9) * .03;
  setRope();

  if (dust) {
    const a = dust.geometry.attributes.position.array;
    for (let i = 1; i < a.length; i += 3) { a[i] += .012; if (a[i] > 44) a[i] = 0; }
    dust.geometry.attributes.position.needsUpdate = true;
  }

  ptr.x += (ptr.tx - ptr.x) * .045;
  ptr.y += (ptr.ty - ptr.y) * .045;

  camera.position.x += (camBase.x + ptr.x * 1.8 - camera.position.x) * .06;
  camera.position.y += (camBase.y - ptr.y * 1.2 + scrollP * 9 - camera.position.y) * .06;
  camera.position.z += (camBase.z + scrollP * 16 - camera.position.z) * .06;

  look.set(hero.position.x * .18, (small ? 8 : 13.5) + scrollP * 6, -8);
  camera.lookAt(look);

  redRim.intensity = 240 + Math.sin(t * .8) * 40;
  renderer.render(scene, camera);
}

if (reduceMotion) {
  const th = .2;
  hero.position.set(anchor.x + Math.sin(th) * ropeLen, anchor.y - Math.cos(th) * ropeLen, anchor.z);
  hero.rotation.z = -th * .9;
  setRope();
  camera.lookAt(0, 10, -2);
  renderer.render(scene, camera);
} else {
  frame();
}

requestAnimationFrame(() => document.dispatchEvent(new CustomEvent('scene:ready')));
