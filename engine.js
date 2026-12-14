import * as THREE from './three.js';
const DATA = window.SAFY || {};
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .55, metalness: .02, ...o });
const mat = {
  skin: M(0xC9CCD3, { roughness: .5 }), pink: M(0xE8587F, { roughness: .6 }), black: M(0x1b1c22, { roughness: .7 }),
  white: M(0xF4F4F6), hair: M(0x5a5e66), steel: M(0xB9BEC8, { metalness: .9, roughness: .3 }),
  plate: M(0x23252c, { metalness: .5, roughness: .5 }), pad: M(0x3a2a33, { roughness: .8 }), dark: M(0x24262d, { roughness: .9 }), band: M(0xFF6F9C, { roughness: .6 })
};
const glow = new THREE.MeshStandardMaterial({ color: 0xFF4F86, emissive: 0xFF2F70, emissiveIntensity: 1, roughness: .5, transparent: true, opacity: .8, depthWrite: false });
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0F1115); scene.fog = new THREE.Fog(0x0F1115, 4, 8);
scene.add(new THREE.HemisphereLight(0xdfe6ff, 0x1a1418, .75));
const key = new THREE.DirectionalLight(0xffffff, 2.3); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
Object.assign(key.shadow.camera, { left: -1.6, right: 1.6, top: 2.2, bottom: -.6, near: .5, far: 9 }); key.shadow.bias = -.0005; scene.add(key, key.target);
const rim = new THREE.DirectionalLight(0xff6f9c, 1.5); scene.add(rim, rim.target);
const fill = new THREE.DirectionalLight(0x7fa8ff, .5); scene.add(fill, fill.target);
const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 64), new THREE.MeshStandardMaterial({ color: 0x121419, roughness: 1 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const ring = new THREE.Mesh(new THREE.RingGeometry(.86, .885, 72), new THREE.MeshBasicMaterial({ color: 0xFF4F86, transparent: true, opacity: .55 }));
ring.rotation.x = -Math.PI / 2; ring.position.y = .003; scene.add(ring);
const body = new THREE.Group(); scene.add(body);
const sh = m => { m.castShadow = true; return m };
const sphG = new THREE.SphereGeometry(1, 20, 14);
const sph = (r, m) => { const s = sh(new THREE.Mesh(sphG, m)); s.scale.setScalar(r); return s };
// bone: unit length along -Y, with local +Z = "front"
function mkBone(r1, r2, m, sx = 1) {
  const g = new THREE.Group();
  const c = sh(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, 1, 16, 1), m)); c.position.y = -.5; c.scale.x = sx; g.add(c);
  g.userData = { r1, r2, caps: [] };
  const a = sph(r1, m), b = sph(r2, m); a.scale.x *= sx; b.scale.x *= sx; b.position.y = -1; g.add(a, b); g.userData.caps = [a, b, r1, r2];
  body.add(g); return g;
}
const patches = {};
function patch(parent, name, pos, scl) {
  const p = new THREE.Mesh(sphG, glow); p.position.set(...pos); p.scale.set(...scl); p.visible = false; p.renderOrder = 2; parent.add(p);
  (patches[name] = patches[name] || []).push(p); return p;
}
const B = {};
for (const s of ['R', 'L']) {
  const k = s == 'R' ? 1 : -1;
  B[s + 'ua'] = mkBone(.052, .042, mat.skin); B[s + 'fa'] = mkBone(.041, .03, mat.skin);
  B[s + 'th'] = mkBone(.1, .066, mat.black); B[s + 'sh'] = mkBone(.064, .04, mat.black); B[s + 'ft'] = mkBone(.044, .036, mat.white, 1.1);
  B[s + 'hand'] = sph(.036, mat.skin); B[s + 'shd'] = sph(.06, mat.skin); body.add(B[s + 'hand'], B[s + 'shd']);
  patch(B[s + 'th'], 'quads', [0, -.5, .04], [.09, .43, .088]); patch(B[s + 'th'], 'hamstrings', [0, -.5, -.04], [.088, .4, .086]);
  patch(B[s + 'th'], 'adductors', [-k * .04, -.4, 0], [.07, .34, .08]);
  patch(B[s + 'sh'], 'calves', [0, -.36, -.025], [.06, .3, .062]);
  patch(B[s + 'ua'], 'biceps', [0, -.5, .016], [.052, .36, .05]); patch(B[s + 'ua'], 'triceps', [0, -.5, -.016], [.052, .38, .05]);
  patch(B[s + 'fa'], 'forearms', [0, -.45, 0], [.046, .42, .046]);
  patch(B[s + 'shd'], 'shoulders', [0, 0, 0], [1.12, 1.12, 1.12]); patch(B[s + 'shd'], 'reardelt', [0, -.1, -.35], [1.02, 1.02, .9]);
}
// torso (local: y up from hips, z front, x lateral)
const torso = new THREE.Group(); body.add(torso);
function lathe(pts, m, sz = .72) { const l = sh(new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 28), m)); l.scale.z = sz; torso.add(l); return l }
lathe([[0, 0], [.15, 0], [.137, .08], [.118, .17], [.125, .26], [.15, .36], [.158, .43], [.13, .5], [.05, .53], [0, .53]], mat.skin);
lathe([[.128, .262], [.155, .36], [.163, .43], [.142, .478]], mat.pink, .75);
lathe([[0, -.03], [.11, -.03], [.153, 0], [.14, .08], [.126, .135]], mat.black, .75);
for (const k of [1, -1]) {
  patch(torso, 'glutes', [k * .07, .03, -.055], [.08, .09, .07]); patch(torso, 'abductors', [k * .135, .03, -.01], [.05, .1, .08]);
  patch(torso, 'chest', [k * .07, .385, .075], [.075, .065, .06]); patch(torso, 'lats', [k * .1, .3, -.07], [.06, .13, .06]);
  patch(torso, 'obliques', [k * .105, .19, .03], [.04, .1, .07]);
}
patch(torso, 'abs', [0, .2, .068], [.075, .13, .04]); patch(torso, 'upperback', [0, .39, -.085], [.13, .09, .05]);
patch(torso, 'lowerback', [0, .15, -.07], [.085, .1, .04]); patch(torso, 'traps', [0, .47, -.05], [.1, .06, .06]);
const neck = mkBone(.04, .037, mat.skin), head = sph(.098, mat.skin), cap = sph(.101, mat.hair), bun = sph(.05, mat.hair); body.add(head, cap, bun);
// equipment
const eq = new THREE.Group(); scene.add(eq); const eqCache = {};
const cylG = new THREE.CylinderGeometry(1, 1, 1, 24), boxG = new THREE.BoxGeometry(1, 1, 1);
const V = a => new THREE.Vector3(a[0], a[1], a[2]), Y = new THREE.Vector3(0, 1, 0), NY = new THREE.Vector3(0, -1, 0);
function setCyl(m, a, b, r) { const d = b.clone().sub(a), l = d.length() || .001; m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(Y, d.multiplyScalar(1 / l)); m.scale.set(r, l, r) }
function buildEq(name) {
  const D = DATA[name], g = new THREE.Group(), dyn = [];
  for (const s of D.s) { const m = sh(new THREE.Mesh(boxG, mat[s[3]])); m.receiveShadow = true; m.position.set(...s[1]); m.scale.set(...s[2].map(x => Math.max(x, .01))); g.add(m) }
  for (const p of D.p[0]) { const m = sh(new THREE.Mesh(p[0] == 'sph' ? sphG : p[0] == 'slab' ? boxG : cylG, mat[p[p.length - 1]])); g.add(m); dyn.push(m) }
  g.userData.dyn = dyn; g.visible = false; eq.add(g); return g;
}
const lerp3 = (a, b, t) => new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
const mx = new THREE.Matrix4(), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
function setBone(b, A, Bp, ref) {
  const d = tmp.subVectors(Bp, A), l = d.length() || .001, y = d.clone().multiplyScalar(-1 / l);
  let z = ref.clone().addScaledVector(y, -ref.dot(y)); if (z.lengthSq() < 1e-5) z.set(0, 0, 1).addScaledVector(y, -y.z); z.normalize();
  const x = new THREE.Vector3().crossVectors(y, z);
  b.matrixAutoUpdate = false; mx.makeBasis(x, y, z); b.quaternion.setFromRotationMatrix(mx); b.position.copy(A); b.scale.set(1, l, 1);
  const c = b.userData.caps; if (c.length) { c[0].scale.y = c[2] / l; c[1].scale.y = c[3] / l } b.updateMatrix();
}
let cur = null;
function pose(name, p) {
  const D = DATA[name], n = D.f.length - 1, x = Math.min(Math.max(p, 0), 1) * n, i = Math.min(Math.floor(x), n - 1), t = x - i, a = D.f[i], b = D.f[i + 1];
  const J = a.map((v, k) => lerp3(v, b[k], t));
  const [H, S, hd, Rs, Re, Rw, Ls, Le, Lw, Rh, Rk, Ra, Rt, Lh, Lk, La, Lt, up, fwd, lat] = J; up.normalize(); fwd.normalize();
  const xs = new THREE.Vector3().crossVectors(up, fwd).normalize(); if (xs.dot(lat) < 0) xs.negate();
  const zf = new THREE.Vector3().crossVectors(xs, up).normalize(); if (zf.dot(fwd) < 0) { zf.negate(); }
  mx.makeBasis(new THREE.Vector3().crossVectors(up, zf), up, zf); torso.quaternion.setFromRotationMatrix(mx); torso.position.copy(H);
  torso.scale.set(1, S.distanceTo(H) / .47, 1);
  for (const [s, sp, e, w, hp, k, an, to] of [['R', Rs, Re, Rw, Rh, Rk, Ra, Rt], ['L', Ls, Le, Lw, Lh, Lk, La, Lt]]) {
    const fd = tmp2.subVectors(w, e).normalize().clone(), sd = new THREE.Vector3().subVectors(an, k).normalize();
    const aref = fd.clone().addScaledVector(fwd, .35);
    setBone(B[s + 'ua'], sp, e, aref); setBone(B[s + 'fa'], e, w, aref);
    const lref = sd.clone().negate().addScaledVector(fwd, .35); setBone(B[s + 'th'], hp, k, lref);
    const td = new THREE.Vector3().subVectors(to, an).normalize(); setBone(B[s + 'sh'], k, an, td.clone().addScaledVector(fwd, .2));
    setBone(B[s + 'ft'], an, to, up);
    B[s + 'hand'].position.copy(w).addScaledVector(fd, .03); B[s + 'shd'].position.copy(sp); B[s + 'shd'].quaternion.copy(torso.quaternion);
  }
  setBone(neck, S.clone().addScaledVector(up, -.02), hd, fwd); head.position.copy(hd);
  cap.position.copy(hd).addScaledVector(fwd, -.022).addScaledVector(up, .012); bun.position.copy(hd).addScaledVector(fwd, -.085).addScaledVector(up, .075);
  if (cur !== name) {
    for (const k in patches) for (const m of patches[k]) m.visible = D.m.includes(k);
    for (const k in eqCache) eqCache[k].visible = false; (eqCache[name] = eqCache[name] || buildEq(name)).visible = true; cur = name;
  }
  const dyn = eqCache[name].userData.dyn, pa = D.p[i], pb = D.p[i + 1];
  dyn.forEach((m, k) => {
    const q = pa[k], r = pb[k]; if (!q || !r) return;
    if (q[0] == 'cyl') setCyl(m, lerp3(q[1], r[1], t), lerp3(q[2], r[2], t), q[3]);
    else if (q[0] == 'sph') { m.position.copy(lerp3(q[1], r[1], t)); m.scale.setScalar(q[2]) }
    else { const A = lerp3(q[1], r[1], t), Bp = lerp3(q[2], r[2], t); setCyl(m, A, Bp, 1); m.scale.set(.3, A.distanceTo(Bp), q[3]) }
  });
  return D;
}
const logo = new Image(); logo.src = new URL('./logo.png', import.meta.url).href;
let renderer = null, cam = new THREE.PerspectiveCamera(30, 1, .1, 30), RW = 0, RH = 0;
function ensure(w, h) {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  }
  if (w != RW || h != RH) { renderer.setSize(w, h, false); RW = w; RH = h; cam.aspect = w / h; cam.updateProjectionMatrix() }
}
function draw(cv, name, p, ang, strength) {
  const w = cv.width, h = cv.height; ensure(w, h);
  const D = pose(name, p), c = D.c, r = D.r;
  glow.opacity = .22 + .68 * strength; glow.emissiveIntensity = .25 + 1.7 * strength;
  if (!D.hv) { let a = [9, 9, 9], b = [-9, -9, -9]; const pts = []; D.f.forEach((f, i) => { f.slice(0, 17).forEach(q => pts.push(q)); pts.push([f[2][0], f[2][1] + .12, f[2][2]]); D.p[i].forEach(q => { if (q[0] != 'sph') pts.push(q[1], q[2]) }) });
    pts.forEach(q => { for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], q[k]); b[k] = Math.max(b[k], q[k]) } }); a[1] = Math.min(a[1], 0);
    D.c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; D.hv = (b[1] - a[1]) / 2 + .1; D.hh = Math.max(...pts.map(q => Math.hypot(q[0] - D.c[0], q[2] - D.c[2]))) + .1; c[0] = D.c[0]; c[1] = D.c[1]; c[2] = D.c[2] }
  const tn = Math.tan(cam.fov * Math.PI / 360), dist = Math.max(D.hv / tn, D.hh / (tn * cam.aspect)) * 1.1, el = .2; scene.fog.near = dist + .6; scene.fog.far = dist + 3.2;
  cam.position.set(c[0] + Math.sin(ang) * Math.cos(el) * dist, Math.max(c[1] + Math.sin(el) * dist, .25), c[2] + Math.cos(ang) * Math.cos(el) * dist); cam.lookAt(c[0], c[1], c[2]);
  ring.position.set(c[0], .003, c[2]); ring.scale.setScalar(Math.max(D.hh * 1.05, .75)); floor.position.set(c[0], 0, c[2]);
  const o = new THREE.Vector3(c[0], c[1], c[2]);
  key.target.position.copy(o); key.position.set(c[0] + Math.sin(ang + .7) * 3, c[1] + 3.2, c[2] + Math.cos(ang + .7) * 3);
  rim.target.position.copy(o); rim.position.set(c[0] - Math.sin(ang - .5) * 3, c[1] + 1.6, c[2] - Math.cos(ang - .5) * 3);
  fill.target.position.copy(o); fill.position.set(c[0] + Math.sin(ang - 1.3) * 3, c[1] + .6, c[2] + Math.cos(ang - 1.3) * 3);
  renderer.render(scene, cam); const g = cv.getContext('2d'); g.drawImage(renderer.domElement, 0, 0);
  const u = w / 100; g.save(); g.translate(w / 2, h / 2); g.rotate(-.42); g.globalAlpha = .1; g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `800 ${u * 6.2}px Inter,Arial,sans-serif`;
  g.fillText('COACH SAFY ASKAR', 0, -h * .2); g.fillText('COACH SAFY ASKAR', 0, h * .24); g.restore();
  if (logo.complete && logo.naturalWidth) { const s = u * 25, x = w - s - u * 2.5, y = u * 2.5, r = s * .2; g.save(); g.globalAlpha = .93; g.beginPath(); g.roundRect ? g.roundRect(x, y, s, s, r) : g.rect(x, y, s, s); g.clip(); g.fillStyle = '#fff'; g.fillRect(x, y, s, s); g.drawImage(logo, x, y, s, s); g.restore() }
}
const ease = t => t * t * (3 - 2 * t), T = 6.5;
function phase(t) { const u = (t % T) / T; return u < .4 ? ease(u / .4) : u < .5 ? 1 : u < .85 ? 1 - ease((u - .5) / .35) : 0 }
const cards = [];
function mount() {
  document.querySelectorAll('canvas[data-ex]').forEach((cv, i) => {
    if (cv._s || !DATA[cv.dataset.ex]) return; cv._s = 1;
    const st = { cv, name: cv.dataset.ex, ang: DATA[cv.dataset.ex].side ? .9 : .35, vis: false, drag: false, t0: i * .7, lastX: 0, idle: 0 }; cards.push(st);
    const dpr = Math.min(window.devicePixelRatio || 1, 2), fit = () => { const r = cv.getBoundingClientRect(), w = Math.round(r.width * dpr), h = Math.round(r.height * dpr); if (w != cv.width || h != cv.height) { cv.width = w; cv.height = h } }; fit(); addEventListener('resize', fit);
    new IntersectionObserver(es => es.forEach(e => st.vis = e.isIntersecting), { rootMargin: '80px' }).observe(cv);
    cv.addEventListener('pointerdown', e => { st.drag = true; st.lastX = e.clientX; cv.setPointerCapture(e.pointerId) });
    cv.addEventListener('pointermove', e => { if (st.drag) { st.ang -= (e.clientX - st.lastX) * .012; st.lastX = e.clientX; st.idle = performance.now() } });
    const up = () => st.drag = false; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  });
}
let last = 0;
function loop(now) {
  if (!window.SAFY_STOP) requestAnimationFrame(loop);
  const dt = Math.min((now - last) / 1000, .1); last = now;
  for (const st of cards) { if (!st.vis || !st.cv.width) continue; if (!st.drag && now - st.idle > 1500) st.ang += dt * .28; const ph = phase(now / 1000 + st.t0); draw(st.cv, st.name, ph, st.ang, ph) }
}
window.SafyDraw = draw; mount(); requestAnimationFrame(loop);
