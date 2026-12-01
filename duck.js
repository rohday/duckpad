// DuckPad mascot: a glossy rubber duck built from primitives in three.js.
// It never answers anything. It listens, nods, hops when it has a question,
// and celebrates when a doubt is understood.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Model: "RubberDuck" by KOMIRA.studio (sketchfab.com/komira), CC BY 4.0.
const MODEL_URL = new URL('./models/rubberduck.glb', import.meta.url).href;
let modelPromise = null;
function loadModel() {
  if (!modelPromise) modelPromise = new GLTFLoader().loadAsync(MODEL_URL).then((g) => g.scene);
  return modelPromise;
}

const live = new Set();
let pointer = { x: 0, y: 0 };
window.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
}, { passive: true });

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

const FALLBACK_SVG = `
<svg viewBox="0 0 200 170" class="duck-fallback" aria-hidden="true">
  <ellipse cx="100" cy="160" rx="62" ry="7" fill="rgba(20,33,61,.12)"/>
  <path d="M40 112c0-26 26-40 58-40 20 0 38 4 52 12 10-8 22-12 30-10-2 12-8 22-16 28 4 6 6 12 6 18 0 22-30 36-66 36S40 140 40 112z" fill="#FFC928"/>
  <circle cx="82" cy="62" r="36" fill="#FFC928"/>
  <path d="M40 66c6-8 18-10 28-6-6 8-18 10-28 6z" fill="#FF7B22"/>
  <path d="M66 58a8 8 0 0 1 16 0" stroke="#1d1d2b" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  <path d="M94 58a8 8 0 0 1 16 0" stroke="#1d1d2b" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  <ellipse cx="66" cy="74" rx="7" ry="4" fill="#FF8A8A" opacity=".55"/>
  <ellipse cx="108" cy="74" rx="7" ry="4" fill="#FF8A8A" opacity=".55"/>
</svg>`;

function buildDuck() {
  const duck = new THREE.Group();

  // Classic bath-duck proportions: a big round head over a wide, low body.
  const yellow = new THREE.MeshPhysicalMaterial({
    color: 0xffc800, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.4,
    envMapIntensity: 0.25,
  });
  const orange = new THREE.MeshPhysicalMaterial({
    color: 0xff5a00, roughness: 0.45, clearcoat: 0.3, clearcoatRoughness: 0.4,
    envMapIntensity: 0.4,
  });
  const ink = new THREE.MeshStandardMaterial({ color: 0x15151f, roughness: 0.45 });
  const blush = new THREE.MeshStandardMaterial({
    color: 0xff8a7a, roughness: 0.9, transparent: true, opacity: 0.45,
  });

  const add = (geo, mat, pos, scale, rot) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    if (scale) m.scale.set(...scale);
    if (rot) m.rotation.set(...rot);
    duck.add(m);
    return m;
  };
  const S = (r, w = 72, h = 54) => new THREE.SphereGeometry(r, w, h);

  // Body: wide and low, chest rounded forward, tail rising at the back.
  add(S(1), yellow, [0, 0, -0.05], [1.18, 0.74, 1.3]);
  add(S(0.8), yellow, [0, -0.02, 0.55], [1.12, 0.82, 0.9]);
  add(S(0.62), yellow, [0, 0.38, -0.92], [1.05, 0.85, 0.95], [0.5, 0, 0]);
  add(S(0.3), yellow, [0, 0.72, -1.22], [1.0, 0.9, 1.0], [0.7, 0, 0]);

  // Wings: soft bumps moulded into the sides.
  for (const side of [-1, 1]) {
    add(S(0.6), yellow, [1.02 * side, 0.12, -0.2], [0.3, 0.55, 0.95], [-0.2, 0, 0.12 * side]);
  }

  // Head group, pivoting at the neck.
  const head = new THREE.Group();
  head.position.set(0, 0.82, 0.42);
  duck.add(head);
  const HR = 0.98;
  const centre = new THREE.Vector3(0, 0.5, 0);
  const skull = new THREE.Mesh(S(HR, 80, 60), yellow);
  skull.position.copy(centre);
  head.add(skull);

  // Beak: one flat, spoon-shaped bill (narrow at the face, wider and rounded
  // at the tip), extruded with soft edges so it reads as a bill, not lips.
  const bill = new THREE.Shape();
  bill.moveTo(-0.26, 0);
  bill.bezierCurveTo(-0.3, 0.22, -0.44, 0.42, -0.4, 0.6);
  bill.quadraticCurveTo(0, 0.86, 0.4, 0.6);
  bill.bezierCurveTo(0.44, 0.42, 0.3, 0.22, 0.26, 0);
  bill.lineTo(-0.26, 0);
  const billGeo = new THREE.ExtrudeGeometry(bill, {
    depth: 0.07, bevelEnabled: true, bevelThickness: 0.085, bevelSize: 0.1,
    bevelSegments: 10, curveSegments: 40,
  });
  billGeo.rotateX(Math.PI / 2 - 0.1);
  // Bend it: corners curl up into a smile and wrap back around the round face.
  const pos = billGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    pos.setY(i, pos.getY(i) + 0.55 * x * x);
    pos.setZ(i, pos.getZ(i) - 0.9 * x * x);
  }
  billGeo.computeVertexNormals();
  const beak = new THREE.Mesh(billGeo, orange);
  beak.position.set(0, 0.52, HR * 0.74);
  beak.scale.set(1.0, 0.85, 0.85);
  head.add(beak);

  // Happy eyes: upside-down C arcs sitting on the surface of the head.
  const onSurface = (x, y, inset = 0) => {
    const p = new THREE.Vector3(x, y, 0);
    p.z = centre.z + Math.sqrt(Math.max(0, HR * HR - x * x - (y - centre.y) ** 2)) - inset;
    return p;
  };
  const face = (mesh, p) => {
    mesh.position.copy(p);
    mesh.lookAt(p.clone().sub(centre).multiplyScalar(2).add(centre));
  };
  for (const side of [-1, 1]) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.042, 16, 48, Math.PI), ink);
    face(arc, onSurface(0.3 * side, 0.82, -0.01));
    head.add(arc);
    const cheek = new THREE.Mesh(S(0.13, 24, 16), blush);
    face(cheek, onSurface(0.52 * side, 0.6, 0.06));
    cheek.scale.set(1.2, 0.7, 0.3);
    head.add(cheek);
  }

  return { duck, head };
}

export function mountDuck(host, opts = {}) {
  const size = opts.size || 'md';
  host.classList.add('duck-host', `duck-${size}`);
  if (!hasWebGL()) {
    host.innerHTML = FALLBACK_SVG;
    return { set() {}, hop() {}, celebrate() {}, destroy() { host.innerHTML = ''; } };
  }

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.toneMappingExposure = 1.0;
  host.appendChild(renderer.domElement);
  const shadow = document.createElement('div');
  shadow.className = 'duck-shadow';
  host.appendChild(shadow);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  camera.position.set(0, 1.5, 8.6);
  camera.lookAt(0, 0.62, 0);

  scene.add(new THREE.HemisphereLight(0xfffaf0, 0xb87a10, 1.1));
  const key = new THREE.DirectionalLight(0xfff4e0, 1.5);
  key.position.set(3, 5, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 1.1);
  rim.position.set(-4, 3, -4);
  scene.add(rim);

  const duck = new THREE.Group();
  const head = new THREE.Group(); // kept for the animation code; the model is one piece
  const rig = new THREE.Group();
  rig.add(duck);
  scene.add(rig);
  loadModel().then((src) => {
    const m = src.clone(true);
    // turn the model so its beak points at the camera (+z)
    const beakNode = m.getObjectByName('Beak_2');
    if (beakNode) {
      m.updateMatrixWorld(true);
      const bb = new THREE.Box3().setFromObject(beakNode).getCenter(new THREE.Vector3());
      const cc = new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3());
      m.rotation.y = -Math.atan2(bb.x - cc.x, bb.z - cc.z);
      m.updateMatrixWorld(true);
    }
    // normalise: about 2.9 units tall, centred, sitting on y = -0.75
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const k = 2.9 / size.y;
    m.scale.setScalar(k);
    const box2 = new THREE.Box3().setFromObject(m);
    const c = box2.getCenter(new THREE.Vector3());
    m.position.set(-c.x, -box2.min.y - 0.75, -c.z);
    m.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.envMapIntensity = 0.5; } });
    duck.add(m);
    if (opts.onReady) opts.onReady();
  }).catch(() => { const b = buildDuck(); duck.add(b.duck); });
  const baseYaw = opts.yaw ?? 0.75;
  duck.rotation.y = baseYaw;

  let state = opts.state || 'idle';
  let hopT = -10, celebrateT = -10, tiltT = -10;
  let running = true, visible = true;
  const clock = new THREE.Clock();
  const look = { x: 0, y: 0 };

  function resize() {
    const w = host.clientWidth || 200, h = host.clientHeight || 200;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();


  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function frame() {
    if (!running) return;
    requestAnimationFrame(frame);
    if (!visible || !host.isConnected) { if (!host.isConnected) running = false; return; }
    const t = clock.getElapsedTime();

    // Idle: gentle bob, like sitting on water without the water.
    const bob = reduce ? 0 : Math.sin(t * 1.7) * 0.05;
    const sway = reduce ? 0 : Math.sin(t * 0.9) * 0.035;

    // Hop: a quick spring when the duck has something to ask.
    const dh = t - hopT;
    const hop = dh < 0.9 ? Math.sin(Math.min(dh / 0.9, 1) * Math.PI) * 0.32 * Math.exp(-dh * 1.4) : 0;

    // Celebrate: a bounce and one full spin.
    const dc = t - celebrateT;
    let spin = 0, jump = 0;
    if (dc < 1.4) {
      const k = dc / 1.4;
      spin = (1 - Math.pow(1 - k, 3)) * Math.PI * 2;
      jump = Math.sin(k * Math.PI) * 0.55;
    }

    // Tilt: a curious head tilt.
    const dt2 = t - tiltT;
    const tilt = dt2 < 1.6 ? Math.sin(Math.min(dt2 / 1.6, 1) * Math.PI) * 0.28 : 0;

    rig.position.y = bob + hop + jump;

    // Mostly looks at you; follows the pointer only a little.
    const leanRead = state === 'reading' ? 0.16 : 0;
    look.x += ((pointer.x * 0.35) - look.x) * 0.05;
    look.y += ((pointer.y * 0.12 + leanRead) - look.y) * 0.05;
    duck.rotation.y = baseYaw + spin + look.x;
    rig.rotation.x = look.y * 0.5;
    rig.rotation.z = sway + tilt * 0.5 + (state === 'reading' ? Math.sin(t * 2.2) * 0.03 : 0);

    renderer.render(scene, camera);
  }
  frame();

  return {
    set(s) { state = s; },
    hop() { hopT = clock.getElapsedTime(); tiltT = hopT; },
    celebrate() { celebrateT = clock.getElapsedTime(); },
    destroy() {
      running = false; ro.disconnect();
      renderer.dispose(); pmrem.dispose();
      host.innerHTML = '';
    },
  };
}

export function unmountAll() { for (const d of live) d.destroy(); live.clear(); }
export function track(d) { live.add(d); return d; }
