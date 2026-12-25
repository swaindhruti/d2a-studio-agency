import * as THREE from 'three';
import { SANS, SERIF } from './fonts';
import { createParis } from './paris-scene';
import { createJapan } from './japan-scene';
import { createRajasthan } from './rajasthan-scene';

// Land and water mask for the globe, from three-globe (MIT).
const MASK_URLS = ['/textures/earth-water.png'];

const MOODS = {
  day: { hemiSky: 0xe6f3ff, hemiGround: 0xf1dcc2, hemi: 0.7, key: 0xfff4e6, keyI: 2.4, keyPos: [9, 15, 14], rim: 0xbcd9ff, rimI: 0.75, fog: 0xd4ebfd, glow: 0xffffff, cloudEm: 0xd6e7ff, env: [0x7cbcf5, 0xf4f9ff, 0xf1e2c8] },
  golden: { hemiSky: 0xffe0c8, hemiGround: 0xc99878, hemi: 0.65, key: 0xffb270, keyI: 2.7, keyPos: [15, 6, 10], rim: 0xff9fb2, rimI: 0.6, fog: 0xffd9c2, glow: 0xfff0dc, cloudEm: 0xffdcc6, env: [0xef9a7c, 0xffe5ca, 0xc6927a] },
};

const CAM_Z = 30, FOV = 30, PSW = 0.31, WIN_ROLL = 0.2224;
const WIN_K = 0.084 / 46, WIN_E = 0.0012, WIN_ZC = Math.sqrt(0.34 * 0.34 - 0.075 * 0.075);
const WIN_LOCAL = new THREE.Vector3(1.53, 0.075 * (1 + WIN_E / 0.34), WIN_ZC * (1 + WIN_E / 0.34));
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

function rng(a) {
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function h3(x, y, z) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  let u = x - xi, v = y - yi, w = z - zi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const a = h3(xi, yi, zi), b = h3(xi + 1, yi, zi), c = h3(xi, yi + 1, zi), d = h3(xi + 1, yi + 1, zi);
  const e = h3(xi, yi, zi + 1), f = h3(xi + 1, yi, zi + 1), g = h3(xi, yi + 1, zi + 1), k = h3(xi + 1, yi + 1, zi + 1);
  const x1 = a + (b - a) * u, x2 = c + (d - c) * u, x3 = e + (f - e) * u, x4 = g + (k - g) * u;
  const y1 = x1 + (x2 - x1) * v, y2 = x3 + (x4 - x3) * v;
  return y1 + (y2 - y1) * w;
}
function fbm(x, y, z) { return vnoise(x, y, z) * 0.57 + vnoise(x * 2.07, y * 2.07, z * 2.07) * 0.29 + vnoise(x * 4.3, y * 4.3, z * 4.3) * 0.14; }

function loadMask() {
  return new Promise((resolve) => {
    let i = 0;
    const next = () => {
      if (i >= MASK_URLS.length) return resolve(null);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      let done = false;
      const fail = () => { if (done) return; done = true; i++; next(); };
      const timer = setTimeout(fail, 6000);
      img.onload = () => {
        if (done) return; done = true; clearTimeout(timer);
        try {
          const W = 1024, H = 512, c = document.createElement('canvas');
          c.width = W; c.height = H;
          const ctx = c.getContext('2d', { willReadFrequently: true });
          ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
          ctx.filter = 'blur(2.5px)';
          ctx.drawImage(img, 0, 0, W, H);
          const d = ctx.getImageData(0, 0, W, H).data, land = new Float32Array(W * H);
          for (let k = 0; k < W * H; k++) land[k] = 1 - d[k * 4] / 255;
          resolve({ W, H, land });
        } catch (e) { done = false; fail(); }
      };
      img.onerror = () => { clearTimeout(timer); fail(); };
      img.src = MASK_URLS[i];
    };
    next();
  });
}

function makeSampler(mask) {
  if (!mask) return (u, v, p) => sstep(0.5, 0.56, fbm(p.x * 1.2 + 3, p.y * 1.2, p.z * 1.2 - 2));
  const { W, H, land } = mask;
  return (u, v) => {
    let x = u * W - 0.5; const y = clamp(v * H - 0.5, 0, H - 1);
    x = ((x % W) + W) % W;
    const x0 = Math.floor(x), y0 = Math.floor(y), x1 = (x0 + 1) % W, y1 = Math.min(H - 1, y0 + 1), fx = x - x0, fy = y - y0;
    const a = land[y0 * W + x0], b = land[y0 * W + x1], c = land[y1 * W + x0], d = land[y1 * W + x1];
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
  };
}

function landInfo(sample, u, v, p, o) {
  const l = sample(u, v, p), lat = 90 - v * 180, lon = u * 360 - 180;
  o.l = l; o.lat = lat; o.h = sstep(0.4, 0.62, l);
  o.inner = 0; o.lump = 0.5; o.des = 0; o.g = 0; o.ice = 0;
  if (l > 0.3) {
    o.inner = sstep(0.6, 0.9, l);
    o.lump = fbm(p.x * 3.1 + 11, p.y * 3.1 + 3, p.z * 3.1 - 7);
    let band = Math.exp(-Math.pow((Math.abs(lat) - 23) / 10, 2));
    if (lon > -82 && lon < -34 && lat < 5) band *= 0.25;
    if (lat > 5 && lon > 68 && lon < 125) band *= 0.3;
    if (lat > 0 && lon > -100 && lon < -60) band *= 0.3;
    o.des = sstep(0.48, 0.7, band * (0.3 + fbm(p.x * 1.8 - 5, p.y * 1.8 + 9, p.z * 1.8)));
    const iceF = Math.max(sstep(64, 72, lat), sstep(-56, -64, lat), (lon > -74 && lon < -12 && lat > 59) ? 1 : 0);
    o.g = sstep(0.46, 0.54, o.inner * (1 - o.des) * (1 - iceF) + (o.lump - 0.5) * 0.5);
    o.ice = sstep(0.42, 0.56, o.inner * iceF + (o.lump - 0.5) * 0.3);
  }
  o.r = 10 * (0.986 + 0.021 * o.h + 0.011 * o.g + 0.014 * o.ice + 0.007 * o.inner * o.lump);
  return o;
}

function makeEnv(renderer, cols) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const s = new THREE.Scene();
  const g = new THREE.SphereGeometry(50, 32, 16), p = g.attributes.position, arr = [];
  const top = new THREE.Color(cols[0]), mid = new THREE.Color(cols[1]), bot = new THREE.Color(cols[2]), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 50; if (y > 0) c.copy(mid).lerp(top, Math.pow(y, 0.7)); else c.copy(mid).lerp(bot, Math.min(1, -y * 1.5)); arr.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(arr, 3));
  s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const sun = new THREE.Mesh(new THREE.SphereGeometry(6, 16, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.8, 3.5) }));
  sun.position.set(22, 30, 25); s.add(sun);
  const tex = pmrem.fromScene(s, 0.035).texture;
  pmrem.dispose(); g.dispose();
  return tex;
}

const HERO_L = 2, CARD_L = 3;
// vibe title cards: camera-locked planes rendered inside each scene so nearer geometry occludes the letters
function titleCard(spec) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const draw = () => { const g = c.getContext('2d'); g.clearRect(0, 0, 2048, 1024); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; spec.draw(g); t.needsUpdate = true; };
  draw();
  if (document.fonts) {
    const tryLoad = (n) => Promise.all(spec.fonts.map(([f, txt]) => document.fonts.load(f, txt).catch(() => []))).then((res) => { draw(); if (res.some((x) => !x.length) && n < 40) setTimeout(() => tryLoad(n + 1), 400); });
    tryLoad(0); document.fonts.ready.then(draw);
    if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', draw);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0 }));
  m.frustumCulled = false; m.layers.set(CARD_L); m.renderOrder = -5; m.visible = false; m.userData.D = spec.D; m.userData.y = spec.y;
  return m;
}
const MAG = { x: 0, y: 0 };
function placeCard(m, cam, op) {
  m.visible = op > 0.005; if (!m.visible) return;
  const D = m.userData.D, h = 2 * D * Math.tan(cam.fov * Math.PI / 360), w = h * cam.aspect;
  m.position.copy(cam.position); m.quaternion.copy(cam.quaternion); m.translateZ(-D);
  m.translateY(h * (m.userData.y - MAG.y * 0.035)); m.translateX(w * MAG.x * 0.03);
  m.rotateY(-MAG.x * 0.12); m.rotateX(-MAG.y * 0.1);
  m.scale.setScalar(Math.min(w * 0.94, h * 1.7)); m.material.opacity = op;
}
const spaced = (g, txt, x, y, sp) => { const ws = [...txt].map((ch) => g.measureText(ch).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1); let cx = x - tot / 2; g.textAlign = 'left'; [...txt].forEach((ch, i) => { g.fillText(ch, cx, y); cx += ws[i] + sp; }); g.textAlign = 'center'; };
const halo = (g, col, blur, fn) => { g.shadowColor = col; g.shadowBlur = blur; fn(); g.shadowBlur = blur * 0.25; fn(); g.shadowColor = 'rgba(0,0,0,0)'; g.shadowBlur = 0; fn(); };
const CARDS = {
  paris: { D: 300, y: 0.2, fonts: [[`italic 400 360px ${SERIF}`, 'Romance Golden']], draw(g) {
    const H = 'rgba(58,14,40,0.72)';
    g.fillStyle = '#ffffff'; g.font = `italic 400 360px ${SERIF}, serif`; halo(g, H, 50, () => g.fillText('Romance', 1024, 520));
    g.fillStyle = '#fff1e2'; g.font = `italic 400 60px ${SERIF}, serif`; halo(g, H, 26, () => g.fillText('Golden evenings, slow cafés, a city made for two.', 1024, 650));
  } },
  japan: { D: 420, y: 0.2, fonts: [[`400 340px ${SERIF}`, 'Serenity'], [`italic 400 58px ${SERIF}`, 'Quiet gardens']], draw(g) {
    const H = 'rgba(22,16,52,0.74)';
    g.fillStyle = '#ffffff'; g.font = `400 340px ${SERIF}, serif`; const tw = g.measureText('Serenity').width; halo(g, H, 46, () => g.fillText('Serenity', 1024, 520));
    const sx = Math.min(1940, 1024 + tw / 2 + 74), sy = 385;
    g.save(); g.translate(sx, sy); g.rotate(0.06); g.shadowColor = H; g.shadowBlur = 18; g.fillStyle = '#d0342c';
    g.beginPath(); if (g.roundRect) g.roundRect(-50, -50, 100, 100, 14); else g.rect(-50, -50, 100, 100); g.fill();
    g.shadowBlur = 0; g.fillStyle = '#fff4ee'; g.font = '700 70px serif'; g.textBaseline = 'middle'; g.fillText('静', 0, 4); g.restore(); g.textBaseline = 'alphabetic';
    g.fillStyle = '#ffffff'; g.font = `italic 400 58px ${SERIF}, serif`; halo(g, H, 24, () => g.fillText('Quiet gardens, drifting petals, time measured in breaths.', 1024, 642));
  } },
  raj: { D: 700, y: 0.24, fonts: [[`italic 400 360px ${SERIF}`, 'Heritage Caravans']], draw(g) {
    const H = 'rgba(70,22,8,0.75)';
    g.fillStyle = '#ffffff'; g.font = `italic 400 360px ${SERIF}, serif`; halo(g, H, 50, () => g.fillText('Heritage', 1024, 520));
    g.fillStyle = '#ffffff'; g.font = `italic 400 60px ${SERIF}, serif`; halo(g, H, 26, () => g.fillText('Caravans, forts and the slow music of the dunes.', 1024, 650));
  } },
};

function canvasT(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
function specks(g, W, H, n, a) { for (let i = 0; i < n; i++) { g.fillStyle = Math.random() < 0.5 ? `rgba(255,255,255,${(a * (0.5 + Math.random())).toFixed(3)})` : `rgba(40,30,20,${(a * (0.5 + Math.random())).toFixed(3)})`; g.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random(), 1 + Math.random()); } }
function glowT(hard) {
  return canvasT(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    if (hard) { gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.42, 'rgba(255,255,255,1)'); gr.addColorStop(0.58, 'rgba(255,255,255,0.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); }
    else { gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,0.45)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); }
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  });
}
let _rock = null, _leaf = null, _pine = null;
function rockT() {
  if (_rock) return _rock;
  return (_rock = canvasT(256, 128, (g, W, H) => {
    g.fillStyle = '#e2e4e7'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 170; i++) {
      const x = Math.random() * W, w = 1.5 + Math.random() * 5, l = Math.random() < 0.45;
      g.fillStyle = l ? `rgba(250,252,255,${(0.18 + Math.random() * 0.25).toFixed(2)})` : `rgba(34,38,46,${(0.16 + Math.random() * 0.26).toFixed(2)})`;
      g.beginPath(); g.moveTo(x, 0); let xx = x;
      for (let y = 0; y <= H; y += 8) { xx += (Math.random() - 0.5) * 3; g.lineTo(xx + w * (y / H), y); }
      g.lineTo(x - w * 0.3, H); g.closePath(); g.fill();
    }
    specks(g, W, H, 2500, 0.12);
  }));
}
function leafT() {
  if (_leaf) return _leaf;
  return (_leaf = canvasT(128, 64, (g, W, H) => {
    g.fillStyle = '#e6f0e0'; g.fillRect(0, 0, W, H);
    const cs = ['rgba(255,255,255,0.55)', 'rgba(30,70,25,0.38)', 'rgba(120,175,90,0.45)', 'rgba(250,255,220,0.4)'];
    for (let i = 0; i < 520; i++) { g.fillStyle = cs[i % cs.length]; g.beginPath(); g.ellipse(Math.random() * W, Math.random() * H, 1.5 + Math.random() * 3.5, 1 + Math.random() * 2, Math.random() * 3, 0, 6.283); g.fill(); }
  }));
}
function pineT() {
  if (_pine) return _pine;
  return (_pine = canvasT(64, 64, (g, W, H) => {
    g.fillStyle = '#eef5ea'; g.fillRect(0, 0, W, H);
    for (let k = 0; k < 4; k++) {
      const y0 = k * 16, gr = g.createLinearGradient(0, y0, 0, y0 + 16); gr.addColorStop(0, 'rgba(255,255,255,0.2)'); gr.addColorStop(1, 'rgba(15,45,20,0.5)');
      g.fillStyle = gr; g.fillRect(0, y0, W, 16);
      g.fillStyle = 'rgba(15,45,20,0.35)'; for (let x = 0; x < W; x += 4) { g.beginPath(); g.moveTo(x, y0 + 16); g.lineTo(x + 2, y0 + 11); g.lineTo(x + 4, y0 + 16); g.fill(); }
    }
    specks(g, W, H, 200, 0.12);
  }));
}
const _Yv = new THREE.Vector3(0, 1, 0), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function limb(a, b, r0, r1, seg = 5) {
  const d = new THREE.Vector3().subVectors(b, a), len = d.length(), g = new THREE.CylinderGeometry(r1, r0, len, seg, 1, true);
  g.translate(0, len / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(_Yv, d.normalize())); g.translate(a.x, a.y, a.z);
  return g;
}
function clumpG(x, y, z, r, seed, det = 1) {
  const g = new THREE.IcosahedronGeometry(1, det), p = g.attributes.position, nr = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
    const f = 1 + 0.17 * Math.sin(vx * 4.7 + seed) * Math.sin(vy * 3.9 + seed * 1.7) + 0.09 * Math.sin(vz * 6.3 + vx * 2.9 + seed * 0.7);
    p.setXYZ(i, x + vx * r * f, y + vy * r * f * 0.86, z + vz * r * f); nr.setXYZ(i, vx, vy, vz);
  }
  return g;
}
function mergeNI(list) {
  const P = [], N = [], U = [];
  for (const g0 of list) {
    const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position.array, nn = g.attributes.normal.array, uv = g.attributes.uv;
    for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(nn[i]); }
    for (let i = 0; i < p.length / 3; i++) U.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  return g;
}
function broadTree(seed, tall) {
  const r = rng(seed), wood = [], leaf = [], th = tall ? 0.5 : 0.4, a0 = r() * 6.283;
  wood.push(limb(V3(0, -0.06, 0), V3(0.01, th, 0), 0.055, 0.036, 6));
  for (let k = 0; k < 3; k++) {
    const a = a0 + k * 2.094 + (r() - 0.5) * 0.6, y0 = th * (0.62 + 0.14 * k), rad = (tall ? 0.17 : 0.22) + r() * 0.05, y1 = th + (tall ? 0.24 : 0.2) + r() * 0.06;
    const st = V3(0, y0, 0), end = V3(Math.cos(a) * rad, y1, Math.sin(a) * rad), mid = st.clone().lerp(end, 0.55);
    wood.push(limb(st, end, 0.03, 0.014), limb(mid, V3(Math.cos(a + 0.9) * rad * 0.75, y1 + 0.06, Math.sin(a + 0.9) * rad * 0.75), 0.016, 0.008, 4));
    leaf.push(clumpG(end.x * 1.1, end.y + 0.05, end.z * 1.1, 0.16 + r() * 0.05, seed + k));
  }
  wood.push(limb(V3(0.01, th, 0), V3(0.02, th + 0.3, 0.01), 0.034, 0.016));
  leaf.push(clumpG(0.02, th + (tall ? 0.42 : 0.38), 0.01, tall ? 0.19 : 0.21, seed + 9));
  return { wood: mergeNI(wood), leaf: mergeNI(leaf) };
}
function pineTree() {
  const wood = [limb(V3(0, -0.06, 0), V3(0, 0.3, 0), 0.04, 0.026, 6)], leaf = [];
  [[0.3, 0.42, 0.36], [0.23, 0.36, 0.55], [0.16, 0.3, 0.72], [0.09, 0.22, 0.88]].forEach(([rad, hh, y], k) => {
    const g = new THREE.ConeGeometry(rad, hh, 12, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); if (p.getY(i) < -hh / 2 + 1e-4 && Math.abs(x) + Math.abs(z) > 1e-4) { const f = 0.8 + 0.2 * Math.cos(Math.atan2(z, x) * 6 + k); p.setXYZ(i, x * f, -hh / 2 - (f - 0.8) * 0.25 * hh, z * f); } }
    g.computeVertexNormals(); g.translate(0, y, 0); leaf.push(g);
  });
  return { wood: mergeNI(wood), leaf: mergeNI(leaf) };
}
function moonTex() {
  return canvasT(512, 256, (g, W, H) => {
    g.fillStyle = '#cfccc5'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 11; i++) {
      const x = Math.random() * W, y = 60 + Math.random() * 140, r = 25 + Math.random() * 60;
      for (const dx of [-W, 0, W]) { const gr = g.createRadialGradient(x + dx, y, 0, x + dx, y, r); gr.addColorStop(0, 'rgba(120,118,114,0.55)'); gr.addColorStop(0.7, 'rgba(120,118,114,0.3)'); gr.addColorStop(1, 'rgba(120,118,114,0)'); g.fillStyle = gr; g.fillRect(x + dx - r, y - r, r * 2, r * 2); }
    }
    specks(g, W, H, 7000, 0.1);
    for (let i = 0; i < 170; i++) {
      const x = Math.random() * W, y = 10 + Math.random() * (H - 20), r = 1.5 + Math.pow(Math.random(), 2.2) * 14;
      g.fillStyle = 'rgba(95,92,88,0.32)'; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
      g.strokeStyle = 'rgba(255,255,250,0.4)'; g.lineWidth = Math.max(0.8, r * 0.22); g.beginPath(); g.arc(x, y, r, Math.PI * 0.95, Math.PI * 1.75); g.stroke();
      g.strokeStyle = 'rgba(60,58,55,0.35)'; g.beginPath(); g.arc(x, y, r * 0.92, Math.PI * 1.95, Math.PI * 0.75); g.stroke();
    }
  });
}
function waveN() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), img = g.createImageData(S, S), d = img.data;
  const WV = [[3, 1, 0.9, 0], [1, 4, 0.7, 1.3], [5, -2, 0.5, 2.1], [-2, 6, 0.35, 0.7], [7, 3, 0.25, 4.2], [2, 9, 0.18, 5.0], [11, -4, 0.12, 1.9]];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let dx = 0, dy = 0;
    for (const [kx, ky, a, ph] of WV) { const c0 = Math.cos(2 * Math.PI * (kx * x + ky * y) / S + ph) * a * 2 * Math.PI / S; dx += c0 * kx; dy += c0 * ky; }
    const nx = -dx * 6, ny = -dy * 6, l = Math.hypot(nx, ny, 1), i = (y * S + x) * 4;
    d[i] = (nx / l * 0.5 + 0.5) * 255; d[i + 1] = (ny / l * 0.5 + 0.5) * 255; d[i + 2] = (1 / l * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function landMat() {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.62, clearcoat: 0.15, clearcoatRoughness: 0.6, envMapIntensity: 0.5 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vOP;
float h31(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vn3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1.0, 0.0, 0.0)), f.x), mix(h31(i + vec3(0.0, 1.0, 0.0)), h31(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(h31(i + vec3(0.0, 0.0, 1.0)), h31(i + vec3(1.0, 0.0, 1.0)), f.x), mix(h31(i + vec3(0.0, 1.0, 1.0)), h31(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  float nA = vn3(vOP * 0.8), nB = vn3(vOP * 2.6 + 7.0), nC = vn3(vOP * 7.5 - 3.0), nD = vn3(vOP * 18.0 + 1.0);
  float hN = nB * 0.2 + nC * 0.45 + nD * 0.35;
  diffuseColor.rgb *= 0.8 + 0.42 * (nA * 0.3 + nB * 0.3 + nC * 0.25 + nD * 0.15);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.14, 1.0, 0.72), smoothstep(0.55, 0.85, nA) * 0.45);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition); float hx = dFdx(hN), hy = dFdy(hN);
    vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1);
    normal = normalize(abs(det) * normal - sign(det) * (hx * r1 + hy * r2)); }`);
  };
  m.customProgramCacheKey = () => 'vvLand';
  return m;
}
// fuselage livery: uv.x = length (tail 0 → nose 1), uv.y = around (0 belly, .25 side −z, .5 crown, .75 side +z)
function liveryTex() {
  const W = 2048, H = 1024, KX = (W / 6.07) / (H / 2.136);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const X = (x) => ((x + 3.05) / 6.07) * W, Yp = (th) => (0.25 + th / 360) * H;
  const title = (cx, cy, sx, sy) => {
    g.save(); g.translate(cx, cy); g.scale(sx * KX, sy); g.textBaseline = 'alphabetic';
    const F = 128, f1 = `400 ${F}px ${SERIF}, Georgia, serif`, f3 = `italic 400 ${F}px ${SERIF}, Georgia, serif`;
    g.font = f1; const w1 = g.measureText('Off').width; g.font = f3; const w3 = g.measureText('track').width;
    const r = F * 0.085, gap = F * 0.01, base = F * 0.3; let x = -(w1 + gap + w3 + F * 0.05 + r * 2) / 2;
    g.fillStyle = '#0b2545'; g.font = f1; g.fillText('Off', x, base); x += w1 + gap;
    g.font = f3; g.fillText('track', x, base); x += w3 + F * 0.05;
    g.fillStyle = '#2b68e2'; g.beginPath(); g.arc(x + r, base - r, r, 0, Math.PI * 2); g.fill();
    g.restore();
  };
  const reg = (cx, cy, sx, sy) => { g.save(); g.translate(cx, cy); g.scale(sx * KX, sy); g.font = `600 44px ${SANS}, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#56769d'; g.fillText('OT-207', 0, 0); g.restore(); };
  const band = (off, w, col) => {
    g.beginPath(); g.moveTo(X(-0.25), Yp(-44 + off));
    g.bezierCurveTo(X(-1.4), Yp(-42 + off), X(-2.3), Yp(2 + off), X(-3.1), Yp(56 + off));
    g.lineTo(X(-3.1), Yp(56 + off + w));
    g.bezierCurveTo(X(-2.35), Yp(4 + off + w), X(-1.3), Yp(-40 + off + w * 0.35), X(-0.25), Yp(-44 + off));
    g.closePath(); g.fillStyle = col; g.fill();
  };
  const draw = () => {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#f7f9fc'; g.fillRect(0, 0, W, H);
    for (const [y0, y1] of [[0, H * 0.14], [H, H * 0.86]]) { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, '#d6dce7'); gr.addColorStop(1, 'rgba(214,220,231,0)'); g.fillStyle = gr; g.fillRect(0, Math.min(y0, y1), W, H * 0.14); }
    g.fillStyle = 'rgba(140,152,175,0.3)'; for (let x = -2.6; x < 2.8; x += 0.48) g.fillRect(X(x) - 1, 0, 2, H);
    for (const side of [1, -1]) {
      g.save(); if (side < 0) { g.translate(0, H); g.scale(1, -1); }
      g.fillStyle = 'rgba(140,152,175,0.28)'; g.fillRect(0, Yp(-26), W, 1.5); g.fillRect(0, Yp(64), W, 1.5);
      band(0, 24, '#2b68e2'); band(19, 15, '#8ccafa');
      g.strokeStyle = 'rgba(120,132,155,0.7)'; g.lineWidth = 2.5;
      for (const dx of [2.22, -1.14]) { const x0 = X(dx) - 17, y0 = Yp(-7), y1 = Yp(25); g.beginPath(); g.roundRect ? g.roundRect(x0, y0, 34, y1 - y0, 8) : g.rect(x0, y0, 34, y1 - y0); g.stroke(); }
      g.restore();
    }
    title(X(0.55), Yp(42), 1, -1); title(X(0.55), H - Yp(42), -1, 1);
    reg(X(-2.05), Yp(30), 1, -1); reg(X(-2.05), H - Yp(30), -1, 1);
    t.needsUpdate = true;
  };
  draw();
  if (document.fonts && document.fonts.load) Promise.all([`400 118px ${SERIF}`, `italic 400 118px ${SERIF}`, `600 44px ${SANS}`].map((f) => document.fonts.load(f))).then(draw).catch(() => {});
  return t;
}
function finTex() {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.repeat.set(1 / 1.4, 1 / 1.4); t.offset.set(3.1 / 1.4, -0.2 / 1.4);
  const draw = () => {
    const gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, '#3b7cff'); gr.addColorStop(1, '#1c4cc0'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
    const cx = 176, cy = 285, orbit = (a0, a1) => { g.save(); g.translate(cx, cy); g.rotate(-0.35); g.strokeStyle = '#8ccafa'; g.lineWidth = 7; g.beginPath(); g.ellipse(0, 0, 112, 36, 0, a0, a1); g.stroke(); g.restore(); };
    orbit(Math.PI, Math.PI * 2);
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx, cy, 72, 0, 6.283); g.fill();
    g.strokeStyle = 'rgba(43,104,226,0.35)'; g.lineWidth = 3;
    for (const k of [0.35, 0.75]) { g.beginPath(); g.ellipse(cx, cy, 72 * k, 72, 0, 0, 6.283); g.stroke(); }
    for (const yy of [-36, 0, 36]) { const hw = Math.sqrt(72 * 72 - yy * yy); g.beginPath(); g.moveTo(cx - hw, cy + yy); g.lineTo(cx + hw, cy + yy); g.stroke(); }
    g.fillStyle = '#0b2545'; g.font = `italic 400 120px ${SERIF}, Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Ot', cx, cy + 6); g.textAlign = 'start';
    orbit(0, Math.PI);
    g.fillStyle = '#ffffff';
    for (const [x, y, r] of [[300, 150, 9], [96, 178, 6], [318, 262, 5], [250, 120, 4]]) { g.beginPath(); g.moveTo(x, y - r * 2); g.lineTo(x + r * 0.45, y - r * 0.45); g.lineTo(x + r * 2, y); g.lineTo(x + r * 0.45, y + r * 0.45); g.lineTo(x, y + r * 2); g.lineTo(x - r * 0.45, y + r * 0.45); g.lineTo(x - r * 2, y); g.lineTo(x - r * 0.45, y - r * 0.45); g.closePath(); g.fill(); }
    t.needsUpdate = true;
  };
  draw();
  if (document.fonts && document.fonts.load) document.fonts.load(`italic 400 120px ${SERIF}`).then(draw).catch(() => {});
  return t;
}

// cabin window glass: one canvas shared by the 3D windows and the DOM porthole so both read identically
let _glassC = null;
function glassCanvas() {
  if (_glassC) return _glassC;
  const W = 456, H = 736, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const lin = (deg, stops) => { const a = deg * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a), L = Math.abs(W * dx) + Math.abs(H * dy); const gr = g.createLinearGradient(W / 2 - dx * L / 2, H / 2 - dy * L / 2, W / 2 + dx * L / 2, H / 2 + dy * L / 2); stops.forEach(([o, col]) => gr.addColorStop(o, col)); return gr; };
  const stad = (x, y, w, hh) => { const r = w / 2; g.beginPath(); g.moveTo(x, y + r); g.arc(x + r, y + r, r, Math.PI, 0); g.lineTo(x + w, y + hh - r); g.arc(x + r, y + hh - r, r, 0, Math.PI); g.closePath(); };
  g.fillStyle = lin(165, [[0, '#45689c'], [0.36, '#1c2f52'], [0.72, '#111c33'], [1, '#233a60']]); g.fillRect(0, 0, W, H);
  g.fillStyle = lin(115, [[0.3, 'rgba(255,255,255,0)'], [0.41, 'rgba(255,255,255,0.24)'], [0.5, 'rgba(255,255,255,0)'], [0.56, 'rgba(255,255,255,0)'], [0.6, 'rgba(255,255,255,0.1)'], [0.64, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, W, H);
  g.lineWidth = W * 0.05; g.strokeStyle = 'rgba(6,12,26,0.5)'; stad(W * 0.025, W * 0.025, W * 0.95, H - W * 0.05); g.stroke();
  g.lineWidth = W * 0.008; g.strokeStyle = 'rgba(255,255,255,0.22)'; stad(W * 0.056, W * 0.056, W * 0.888, H - W * 0.112); g.stroke();
  _glassC = c; return c;
}
let _glassURL = null;
export function windowGlassURL() { return _glassURL || (_glassURL = glassCanvas().toDataURL('image/jpeg', 0.92)); }

function buildPlane() {
  const white = new THREE.MeshPhysicalMaterial({ color: 0xf5f7fb, roughness: 0.26, clearcoat: 0.85, clearcoatRoughness: 0.12, fog: false, envMapIntensity: 1.0 });
  const whiteDS = white.clone(); whiteDS.side = THREE.DoubleSide;
  const grey = new THREE.MeshPhysicalMaterial({ color: 0xd6dce6, roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.3, fog: false, envMapIntensity: 0.9 });
  const blue = new THREE.MeshPhysicalMaterial({ color: 0x2b68e2, roughness: 0.26, clearcoat: 0.75, clearcoatRoughness: 0.18, fog: false, envMapIntensity: 0.95 });
  const coral = new THREE.MeshPhysicalMaterial({ color: 0x8ccafa, roughness: 0.32, clearcoat: 0.6, fog: false });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x131f36, roughness: 0.06, clearcoat: 1, fog: false, envMapIntensity: 1.4 });
  const metal = new THREE.MeshStandardMaterial({ color: 0xc3ccda, roughness: 0.22, metalness: 0.8, fog: false });
  const dark = new THREE.MeshStandardMaterial({ color: 0x172033, roughness: 0.55, metalness: 0.3, fog: false });
  const group = new THREE.Group(), body = new THREE.Group();
  group.add(body);
  const add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; body.add(m); return m; };
  const extrude = (shape, depth, bevel) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 6 }); g.translate(0, 0, -depth / 2); return g; };

  const R0 = 0.34;
  const prof = [[0, -3.05], [0.05, -3.0], [0.1, -2.85], [0.16, -2.55], [0.23, -2.1], [0.3, -1.55], [0.335, -1.0], [0.34, -0.4], [0.34, 1.6], [0.335, 2.0], [0.31, 2.35], [0.26, 2.62], [0.19, 2.83], [0.1, 2.96], [0, 3.02]];
  const rAt = (y) => { for (let i = 0; i < prof.length - 1; i++) { const [r0, y0] = prof[i], [r1, y1] = prof[i + 1]; if (y >= y0 && y <= y1) return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0; };
  const lift = (x) => (x < -1.0 ? (R0 - rAt(x)) * 0.85 : 0);
  const fus = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 72, Math.PI / 2, Math.PI * 2);
  fus.rotateZ(-Math.PI / 2);
  const fp = fus.attributes.position;
  for (let i = 0; i < fp.count; i++) fp.setY(i, fp.getY(i) + lift(fp.getX(i)));
  fus.computeVertexNormals();
  const fuv = fus.attributes.uv;
  for (let i = 0; i < fp.count; i++) { const ar = fuv.getX(i); fuv.setXY(i, (fp.getX(i) + 3.05) / 6.07, ar); }
  const fusMat = white.clone(); fusMat.map = liveryTex();
  add(fus, fusMat);

  const ws = new THREE.LatheGeometry([2.42, 2.52, 2.62, 2.72].map((y) => new THREE.Vector2(rAt(y) + 0.006, y)), 40, Math.PI * 1.5 - 1.05, 2.1);
  ws.rotateZ(-Math.PI / 2);
  add(ws, glass);

  for (const side of [1, -1]) {
    const th = side > 0 ? 0.3 : Math.PI - 0.3;
    const st = new THREE.CylinderGeometry(0.343, 0.343, 2.9, 4, 1, true, th - 0.07, 0.14); st.rotateZ(-Math.PI / 2);
    add(st, blue, 0.55, 0, 0);
    const th2 = side > 0 ? 0.47 : Math.PI - 0.47;
    const st2 = new THREE.CylinderGeometry(0.343, 0.343, 2.9, 4, 1, true, th2 - 0.025, 0.05); st2.rotateZ(-Math.PI / 2);
    add(st2, coral, 0.55, 0, 0);
  }

  {
    const hw = 0.026, hh = 0.042, K = WIN_K;
    const stad = (p, a, b) => { const k = b - a; p.moveTo(-a, -k); p.lineTo(-a, k); p.absarc(0, k, a, Math.PI, 0, true); p.lineTo(a, -k); p.absarc(0, -k, a, 0, Math.PI, true); return p; };
    const ringG = (a, b, t) => { const s = stad(new THREE.Shape(), a + t, b + t); s.holes.push(stad(new THREE.Path(), a, b)); return new THREE.ShapeGeometry(s, 24); };
    const gG = new THREE.ShapeGeometry(stad(new THREE.Shape(), hw, hh), 24), gu = gG.attributes.uv, gp = gG.attributes.position;
    for (let i = 0; i < gu.count; i++) gu.setXY(i, (gp.getX(i) + hw) / (2 * hw), (gp.getY(i) + hh) / (2 * hh));
    const gT = new THREE.CanvasTexture(glassCanvas()); gT.colorSpace = THREE.SRGBColorSpace; gT.anisotropy = 8;
    const flatM = (o) => new THREE.MeshBasicMaterial(Object.assign({ toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, o));
    const parts = [
      [gG, flatM({ map: gT })],
      [ringG(hw, hh, 2.25 * K), flatM({ color: 0x14223e, transparent: true, opacity: 0.12, depthWrite: false })],
      [ringG(hw + 2.25 * K, hh + 2.25 * K, 0.35 * K), flatM({ color: 0x14223e, transparent: true, opacity: 0.24, depthWrite: false })],
    ];
    const mats = [], wm = new THREE.Matrix4(), wq = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), wpos = new THREE.Vector3(), we = new THREE.Euler();
    for (let i = 0; i <= 19; i++) {
      const x = -0.95 + i * 0.155, r = rAt(x), y = 0.075, zc = Math.sqrt(r * r - y * y), f = 1 + WIN_E / r;
      for (const side of [1, -1]) { we.set(-Math.atan2(y, zc) * side, side > 0 ? 0 : Math.PI, 0); wq.setFromEuler(we); wpos.set(x, y * f + lift(x), zc * f * side); mats.push(wm.compose(wpos, wq, one).clone()); }
    }
    for (const [geo, mat] of parts) { const im = new THREE.InstancedMesh(geo, mat, mats.length); mats.forEach((m, i) => im.setMatrixAt(i, m)); im.renderOrder = 2; body.add(im); }
  }

  for (const side of [1, -1]) {
    const w = new THREE.Shape();
    w.moveTo(0.75, 0); w.lineTo(-0.92, 2.9 * side); w.lineTo(-1.27, 2.9 * side); w.lineTo(-0.55, 1.0 * side); w.lineTo(-0.75, 0); w.closePath();
    const wg = extrude(w, 0.05, 0.03); wg.rotateX(Math.PI / 2); wg.rotateX(-0.08 * side);
    add(wg, grey, 0.15, -0.2, 0);
    const wl = new THREE.Shape();
    wl.moveTo(0, 0); wl.lineTo(-0.22, 0.42); wl.lineTo(-0.36, 0.42); wl.lineTo(-0.35, 0); wl.closePath();
    const wlm = add(extrude(wl, 0.03, 0.015), blue, 0.15 - 0.92, -0.2 + 2.9 * Math.sin(0.08), 2.9 * Math.cos(0.08) * side);
    wlm.rotation.x = -0.28 * side;
    const hs = new THREE.Shape();
    hs.moveTo(-2.15, 0); hs.lineTo(-2.82, 1.15 * side); hs.lineTo(-3.05, 1.15 * side); hs.lineTo(-2.8, 0); hs.closePath();
    const hg = extrude(hs, 0.035, 0.02); hg.rotateX(Math.PI / 2); hg.rotateX(-0.1 * side);
    add(hg, grey, 0, 0.2, 0);
  }
  const fs = new THREE.Shape();
  fs.moveTo(-1.85, 0.25); fs.lineTo(-2.7, 1.45); fs.lineTo(-3.05, 1.45); fs.lineTo(-3.0, 0.25); fs.closePath();
  { const finM = blue.clone(); finM.color.set(0xffffff); finM.map = finTex(); add(extrude(fs, 0.06, 0.035), finM); }
  const fa = new THREE.Shape();
  fa.moveTo(-2.42, 1.06); fa.lineTo(-2.6, 1.3); fa.lineTo(-2.8, 1.3); fa.lineTo(-2.63, 1.06); fa.closePath();
  add(extrude(fa, 0.13, 0.01), coral);

  const fans = [];
  const nacProf = [[0, -0.62], [0.07, -0.6], [0.11, -0.48], [0.15, -0.47], [0.2, -0.25], [0.235, 0.05], [0.245, 0.25], [0.24, 0.4], [0.225, 0.48], [0.205, 0.5]];
  for (const side of [1, -1]) {
    const ex = 0.32, ey = -0.48, ez = 1.05 * side;
    const nac = new THREE.LatheGeometry(nacProf.map(([r, y]) => new THREE.Vector2(r, y)), 44); nac.rotateZ(-Math.PI / 2);
    add(nac, whiteDS, ex, ey, ez);
    const lip = new THREE.TorusGeometry(0.205, 0.034, 14, 44); lip.rotateY(Math.PI / 2);
    add(lip, metal, ex + 0.5, ey, ez);
    const disc = new THREE.CircleGeometry(0.205, 36); disc.rotateY(Math.PI / 2);
    add(disc, dark, ex + 0.4, ey, ez);
    const fan = new THREE.Group(); fan.position.set(ex + 0.42, ey, ez);
    for (let b = 0; b < 16; b++) {
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.17, 0.045), metal);
      const piv = new THREE.Group(); piv.rotation.x = (b / 16) * Math.PI * 2; bl.position.y = 0.1; bl.rotation.y = 0.55; piv.add(bl); fan.add(piv);
    }
    const sp = new THREE.ConeGeometry(0.06, 0.13, 24); sp.rotateZ(-Math.PI / 2);
    const spm = new THREE.Mesh(sp, metal); spm.position.x = 0.05; fan.add(spm);
    body.add(fan); fans.push(fan);
    add(new THREE.BoxGeometry(0.75, 0.16, 0.05), white, ex - 0.12, -0.2, ez);
  }
  return { group, body, fans, tail: new THREE.Vector3(-3.05, 0.29, 0), anchor: new THREE.Vector3(-1.1, 0.4, 2.9), span: 3.0 };
}

const RANGES = [
  { h: 1.0, pts: [[35.5, 71], [34, 77], [30, 81], [28, 86], [27.6, 92], [28.5, 96]] },
  { h: 0.75, pts: [[39.5, 70], [42, 78], [43, 86], [43.5, 92]] },
  { h: 0.9, pts: [[9, -73], [2, -77.5], [-8, -77], [-16, -71], [-24, -68], [-33, -70], [-41, -71.5], [-49, -73.5]] },
  { h: 0.75, pts: [[61, -140], [57, -128], [51, -117], [45, -111], [40, -106], [34, -107]] },
  { h: 0.6, pts: [[44.2, 6.8], [46, 8], [46.5, 10.5], [47, 13.5]] },
  { h: 0.45, pts: [[30.5, -8.5], [32.5, -4], [35, 1]] },
  { h: 0.6, pts: [[43.3, 41], [42.3, 45], [41.3, 48]] },
  { h: 0.5, pts: [[37, 44.5], [33, 48], [29.5, 53], [27.5, 57]] },
  { h: 0.4, pts: [[66, 64], [60, 59.5], [53, 58.5]] },
  { h: 0.55, pts: [[13, 38], [7, 38.5], [0, 37], [-3, 37.3]] },
  { h: 0.42, pts: [[69, 19], [65, 14], [61.5, 8]] },
  { h: 0.38, pts: [[-17, 145.5], [-25, 151], [-31, 151.5], [-36.5, 148.5]] },
  { h: 0.38, pts: [[34.5, -84], [38, -80], [41.5, -76], [44.5, -71]] },
  { h: 0.5, pts: [[35.5, 137.5], [36.8, 138.3]] },
  { h: 0.5, pts: [[-42.5, 172], [-44.5, 169]] },
  { h: 0.55, pts: [[62.5, -152], [63.2, -147]] },
  { h: 0.45, pts: [[19.5, -103], [17, -97.5]] },
];
function wobble(g, jag) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x);
    const f = 1 + 0.13 * Math.sin(a * 3 + 1.3) + 0.07 * Math.sin(a * 5 + y * 3);
    p.setX(i, x * f); p.setZ(i, z * f);
    if (jag && y < 0.62) p.setY(i, y + 0.05 * Math.sin(a * 6 + 0.4));
  }
  g.computeVertexNormals();
  return g;
}

const puffGeo = new THREE.SphereGeometry(1, 22, 16);
function makeCloud(mat, seed, castShadow) {
  const r = rng(seed), g = new THREE.Group();
  const n = 5 + Math.floor(r() * 3), W = 2.6 + r() * 1.0;
  const put = (x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(puffGeo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = castShadow; g.add(m); };
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), c = 1 - Math.abs(t - 0.5) * 2, s = 0.42 + c * 0.5 + r() * 0.16;
    put((t - 0.5) * W, s * 0.3 + c * 0.12, (r() - 0.5) * 0.45, s, s * 0.9, s * 0.88);
  }
  for (let i = 0; i < 2; i++) { const s = 0.5 + r() * 0.25; put((r() - 0.5) * W * 0.45, 0.78 + r() * 0.15, (r() - 0.5) * 0.3, s, s * 0.95, s * 0.9); }
  put(0, 0.08, 0, W * 0.58, 0.3, 0.62);
  return g;
}

let _vGlow = null;
function volcanoGlow() {
  if (_vGlow) return _vGlow;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,224,150,1)'); gr.addColorStop(0.3, 'rgba(255,120,40,0.55)'); gr.addColorStop(1, 'rgba(255,80,20,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  _vGlow = new THREE.CanvasTexture(c); _vGlow.colorSpace = THREE.SRGBColorSpace;
  return _vGlow;
}
const _vm = new THREE.Matrix4(), _vq = new THREE.Quaternion(), _vs = new THREE.Vector3(), _vc = new THREE.Color();
const VC1 = new THREE.Color(0xffd36a), VC2 = new THREE.Color(0xff3a0a), VC3 = new THREE.Color(0x3a2622);
const smokeGeo = new THREE.IcosahedronGeometry(1, 1);
function makeVolcano(seed, withLight = true) {
  const r = rng(seed), g = new THREE.Group();
  const rock = new THREE.MeshStandardMaterial({ color: 0x5c3a2e, map: rockT(), bumpMap: rockT(), bumpScale: 2, roughness: 0.95, flatShading: true, envMapIntensity: 0.5 });
  const sand = new THREE.MeshStandardMaterial({ color: 0xf6cf7c, roughness: 1 });
  const lava = new THREE.MeshBasicMaterial({ color: 0xff4d12, toneMapped: false });
  const hot = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const jit = (A, y) => 1 + 0.12 * Math.sin(A * 3 + seed) * Math.sin(y * 9 + seed * 0.7) + 0.06 * Math.sin(A * 7 + y * 5);
  const prof = [[0.8, -0.08], [0.74, 0.02], [0.56, 0.13], [0.38, 0.3], [0.22, 0.5], [0.16, 0.57], [0.12, 0.53], [0.001, 0.5]];
  const cg = new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 12), p = cg.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (Math.hypot(x, z) < 0.13 || y < 0) continue;
    const j = jit(Math.atan2(z, x), y); p.setX(i, x * j); p.setZ(i, z * j);
  }
  cg.computeVertexNormals();
  const cone = new THREE.Mesh(cg, rock); cone.castShadow = cone.receiveShadow = true; g.add(cone);
  const beach = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.95, 0.06, 18), sand); beach.position.y = -0.02; beach.receiveShadow = true; g.add(beach);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.13, 14).rotateX(-Math.PI / 2), lava); pool.position.y = 0.515; g.add(pool);
  const OUT = [[0.74, 0.02], [0.56, 0.13], [0.38, 0.3], [0.22, 0.5], [0.16, 0.57]];
  const radAt = (y) => { for (let i = 0; i < OUT.length - 1; i++) { const [r0, y0] = OUT[i], [r1, y1] = OUT[i + 1]; if (y <= y1) return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0.16; };
  for (let f = 0; f < 3; f++) {
    const a0 = (f / 3) * Math.PI * 2 + r() * 1.2, yEnd = 0.06 + r() * 0.2, pts = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, y = 0.56 - t * (0.56 - yEnd), a = a0 + Math.sin(t * 4 + f) * 0.18;
      const rad = radAt(y) * jit(Math.atan2(Math.cos(a), Math.sin(a)), y) + 0.012;
      pts.push(new THREE.Vector3(Math.sin(a) * rad, y, Math.cos(a) * rad));
    }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.026, 5, false), lava));
  }
  const light = withLight ? new THREE.PointLight(0xff6a2a, 2.5, 2.5, 2) : { intensity: 0, position: new THREE.Vector3() }; light.position.y = 0.8; if (withLight) g.add(light);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: volcanoGlow(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  glow.position.y = 0.62; g.add(glow);
  const N = 22, ej = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.03, 0), hot, N);
  ej.frustumCulled = false; ej.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(ej);
  const P = Array.from({ length: N }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), life: 1 + r(), max: 1 }));
  P.forEach((_, i) => ej.setColorAt(i, VC1));
  const smoke = [];
  for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(smokeGeo, new THREE.MeshStandardMaterial({ color: 0x8d837f, roughness: 1, flatShading: true, transparent: true, opacity: 0, depthWrite: false }));
    g.add(m); smoke.push({ m, t: i / 5 });
  }
  function update(dt, clock) {
    const burst = 0.55 + 0.45 * Math.sin(clock * 0.9 + seed * 1.7);
    light.intensity = 1.8 + burst * 2 + Math.sin(clock * 13 + seed) * 0.3;
    glow.material.opacity = 0.6 + burst * 0.4; glow.scale.setScalar(0.75 + burst * 0.35);
    lava.color.setHSL(0.03 + 0.02 * Math.sin(clock * 2 + seed), 1, 0.5 + 0.06 * Math.sin(clock * 3));
    P.forEach((q, i) => {
      q.life += dt / q.max;
      if (q.life >= 1 && r() < 0.02 + burst * 0.12) {
        const a = r() * Math.PI * 2, sp = 0.12 + r() * 0.32;
        q.p.set(0, 0.55, 0); q.v.set(Math.cos(a) * sp, 0.8 + r() * 0.9 * burst, Math.sin(a) * sp); q.life = 0; q.max = 0.8 + r() * 0.6;
      }
      let sc = 0;
      if (q.life < 1) {
        q.v.y -= 2.6 * dt; q.p.addScaledVector(q.v, dt);
        if (q.p.y < 0.03) q.life = 1; else sc = 1 - q.life * 0.6;
        const k = q.life;
        if (k < 0.55) _vc.copy(VC1).lerp(VC2, k / 0.55); else _vc.copy(VC2).lerp(VC3, (k - 0.55) / 0.45);
        ej.setColorAt(i, _vc);
      }
      _vm.compose(q.p, _vq, _vs.setScalar(sc)); ej.setMatrixAt(i, _vm);
    });
    ej.instanceMatrix.needsUpdate = true; if (ej.instanceColor) ej.instanceColor.needsUpdate = true;
    for (const s of smoke) {
      s.t += dt / 4; if (s.t > 1) s.t -= 1;
      const t = s.t;
      s.m.position.set(t * 0.5, 0.62 + t * 1.3, t * 0.12); s.m.scale.setScalar(0.07 + t * 0.26); s.m.rotation.y = t * 2;
      s.m.material.opacity = 0.7 * Math.min(1, t * 8) * (1 - t);
    }
  }
  return { group: g, update };
}

function makeBoatKit() {
  const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.45, envMapIntensity: 0.8 }, o));
  const white = M(0xffffff), navy = M(0x0b2545, { roughness: 0.5 }), coral = M(0x8ccafa), glass = M(0x7fbfe8, { roughness: 0.15, envMapIntensity: 1.2 });
  const sailM = M(0xfffaf2, { roughness: 0.7, side: THREE.DoubleSide }), wood = M(0xc98a5a, { roughness: 0.7 });
  const wakeM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false });
  const hs = new THREE.Shape();
  hs.moveTo(-0.5, -0.13); hs.lineTo(0.26, -0.13); hs.quadraticCurveTo(0.5, -0.1, 0.6, 0); hs.quadraticCurveTo(0.5, 0.1, 0.26, 0.13); hs.lineTo(-0.5, 0.13); hs.quadraticCurveTo(-0.56, 0, -0.5, -0.13);
  const ext = (d, s) => { const g = new THREE.ExtrudeGeometry(hs, { depth: d, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1, curveSegments: 8 }); g.rotateX(-Math.PI / 2); g.scale(s, 1, s); return g; };
  const tri = (p) => { const s = new THREE.Shape(); s.moveTo(p[0][0], p[0][1]); s.lineTo(p[1][0], p[1][1]); s.lineTo(p[2][0], p[2][1]); s.closePath(); return new THREE.ShapeGeometry(s); };
  const G = { lo: ext(0.06, 1), hi: ext(0.05, 0.96), st: ext(0.016, 1.02), cab: new THREE.BoxGeometry(0.46, 0.1, 0.17), win: new THREE.BoxGeometry(0.42, 0.035, 0.176), fun: new THREE.CylinderGeometry(0.032, 0.038, 0.12, 10), mast: new THREE.CylinderGeometry(0.008, 0.01, 0.56, 6), deck: new THREE.BoxGeometry(0.5, 0.012, 0.16), wake: new THREE.CircleGeometry(1, 24), main: tri([[0, 0], [0, 0.5], [-0.36, 0.02]]), jib: tri([[0.02, 0], [0.02, 0.42], [0.32, 0.01]]) };
  G.wake.rotateX(-Math.PI / 2);
  const mesh = (g, m, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; return o; };
  const wake = (len) => { const w = mesh(G.wake, wakeM, -0.5 - len * 0.5, 0.004, 0, false); w.scale.set(len, 1, 0.1); w.renderOrder = 3; return w; };
  return {
    ferry() { const b = new THREE.Group(); b.add(mesh(G.lo, navy), mesh(G.hi, white, 0, 0.06, 0), mesh(G.st, coral, 0, 0.055, 0), mesh(G.cab, white, -0.06, 0.16, 0), mesh(G.win, glass, -0.06, 0.17, 0), mesh(G.fun, coral, -0.18, 0.26, 0), wake(0.7)); return b; },
    sail() { const b = new THREE.Group(); b.add(mesh(G.lo, white), mesh(G.st, navy, 0, 0.05, 0), mesh(G.deck, wood, -0.04, 0.072, 0), mesh(G.mast, white, 0.06, 0.34, 0), mesh(G.main, sailM, 0.05, 0.1, 0), mesh(G.jib, sailM, 0.08, 0.1, 0), wake(0.45)); return b; },
  };
}

export function mount(container, opts = {}) {
  const S = { spin: opts.spin ?? 1, axis: opts.axis || 'Sideways', golden: !!opts.golden };
  const onPlane = opts.onPlane;
  let started = !opts.deferIntro, introT = 0, lastISpin = 1.8, wallTick = 0;
  const wallPx = new Uint8Array(4);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: true }); }
  catch (e) { console.warn('WebGL unavailable', e); if (opts.onReady) setTimeout(opts.onReady, 0); return { setOptions() {}, dispose() {} }; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  Object.assign(canvas.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', display: 'block', opacity: '0', transition: 'opacity 1.2s ease', cursor: 'grab', touchAction: 'pan-y' });
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xd4ebfd, 26, 62);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 420);
  camera.position.set(0, 0, CAM_Z);

  const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 0.7);
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -22, right: 22, top: 18, bottom: -18, near: 1, far: 80 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03;
  key.target.position.set(0, -5, 0);
  const rim = new THREE.DirectionalLight(0xffffff, 0.7); rim.position.set(-12, 6, -6);
  scene.add(hemi, key, key.target, rim);

  const earthRoot = new THREE.Group(), tilt = new THREE.Group(), spin = new THREE.Group();
  earthRoot.add(tilt); tilt.add(spin); scene.add(earthRoot);
  spin.rotation.y = 0.12;

  const waveT = waveN(); waveT.repeat.set(48, 24);
  const water = new THREE.Mesh(new THREE.SphereGeometry(10, 160, 80), new THREE.MeshPhysicalMaterial({ color: 0x0b86f2, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.06, normalMap: waveT, normalScale: new THREE.Vector2(0.28, 0.28), transparent: true, opacity: 0.8, envMapIntensity: 1.0 }));
  water.receiveShadow = true; water.renderOrder = 1;
  spin.add(water);

  const atmoMat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(0xffffff) }, uStrength: { value: 0.9 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 uColor; uniform float uStrength; varying vec3 vN; varying vec3 vV; void main(){ float d = abs(dot(vN, vV)); float a = pow(smoothstep(0.0, 0.34, d), 1.8) * uStrength; gl_FragColor = vec4(uColor, a); }',
    side: THREE.BackSide, transparent: true, depthWrite: false,
  });
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(10.38, 128, 64), atmoMat);
  atmo.renderOrder = 2;
  earthRoot.add(atmo);


  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xd6e7ff, emissiveIntensity: 0.22, envMapIntensity: 0.5 });

  const plane = buildPlane();
  scene.add(plane.group);
  plane.body.rotation.order = 'YZX';
  const planeFrom = new THREE.Vector3();
  const planeK = [0, 1, 2, 3].map(() => new THREE.Vector3()), planePath = new THREE.CatmullRomCurve3(planeK, false, 'centripetal'), pathP = new THREE.Vector3(), pathT = new THREE.Vector3();

  const dashGeo = new THREE.CapsuleGeometry(0.045, 0.17, 3, 8);
  const dashMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, fog: true });
  const dashes = new THREE.InstancedMesh(dashGeo, dashMat, 200);
  dashes.frustumCulled = false; dashes.count = 0;
  const trailPts = [0, 1, 2, 3, 4].map(() => new THREE.Vector3());
  const curve = new THREE.CatmullRomCurve3(trailPts, false, 'centripetal');

  const VEIL = [], VOLC = [];
  const paris = createParis(renderer, { makeCloud, buildPlane, makeEnv, rng });
  const japan = createJapan(renderer, { makeCloud, makeEnv, rng });
  const raj = createRajasthan(renderer, { makeEnv, rng });
  const cardP = titleCard(CARDS.paris), cardJ = titleCard(CARDS.japan), cardR = titleCard(CARDS.raj);
  paris.scene.add(cardP); japan.scene.add(cardJ); raj.scene.add(cardR);
  // titles draw over the whole scene except each section's hero objects, which stay in front of the letters
  const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false });
  for (const sc of [paris, japan, raj]) (sc.hero || []).forEach((o) => o.traverse((m) => m.layers.enable(HERO_L)));
  function renderTitled(sc, cam, card, op) {
    placeCard(card, cam, op);
    renderer.render(sc, cam);
    if (!card.visible) return;
    renderer.autoClear = false; renderer.clearDepth();
    cam.layers.set(HERO_L); sc.overrideMaterial = depthOnly; renderer.render(sc, cam);
    sc.overrideMaterial = null; cam.layers.set(CARD_L); renderer.render(sc, cam);
    cam.layers.set(0); renderer.autoClear = true;
  }
  const fogBase = new THREE.Color(0xd4ebfd), VEIL_C = new THREE.Color(0xfff8f1);

  let envTex = null;
  function applyMood() {
    const P = S.golden ? MOODS.golden : MOODS.day;
    hemi.color.set(P.hemiSky); hemi.groundColor.set(P.hemiGround); hemi.intensity = P.hemi;
    key.color.set(P.key); key.intensity = P.keyI; key.position.set(...P.keyPos);
    rim.color.set(P.rim); rim.intensity = P.rimI;
    fogBase.set(P.fog); scene.fog.color.set(P.fog);
    atmoMat.uniforms.uColor.value.set(P.glow);
    cloudMat.emissive.set(P.cloudEm); VEIL.forEach((c) => c.mat.emissive.set(P.cloudEm));
    if (envTex) envTex.dispose();
    envTex = makeEnv(renderer, P.env); scene.environment = envTex;
  }
  function applyAxis() {
    if (S.axis === 'Toward you') tilt.rotation.set(0, 0, -Math.PI / 2);
    else tilt.rotation.set(1.66, 0, 0.1);
  }
  applyMood(); applyAxis();

  let L = null, earthBaseY = 0;
  const planeBase = new THREE.Vector3(); let planeScale = 1;
  const zf = (z) => (CAM_Z - z) / CAM_Z;
  function layout() {
    const w = container.clientWidth || 1, h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const halfH = CAM_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2)), halfW = halfH * camera.aspect;
    const narrow = camera.aspect < 0.9;
    const Rw = clamp(halfW * 0.95, 10.5, 19);
    const horizonY = -halfH * (narrow ? 0.42 : 0.3);
    L = { w, h, halfH, halfW, narrow, Rw, horizonY };
    earthRoot.scale.setScalar(Rw / 10);
    earthBaseY = horizonY - Rw;
    planeBase.set(0, halfH * 0.11, 4);
    planeScale = clamp(halfW * 0.084, 0.34, 1.55);
    plane.group.scale.setScalar(planeScale);
    planeFrom.set(halfW * 0.12, horizonY + 0.9, -24);
    // intro flight: in from above the top-left edge, curling round to settle behind the title
    planeK[0].set(-halfW * 1.5, halfH * 2.1, -14); planeK[1].set(-halfW * 1.0, halfH * 0.35, -7);
    planeK[2].set(planeBase.x - 1.44, planeBase.y + 0.6, planeBase.z - 5.8); planeK[3].copy(planeBase);
    planePath.updateArcLengths(); L.drop = halfH * 0.95 + 2.5;
    trailPts[0].set(halfW * 0.16, horizonY - 3.2, -20);
    trailPts[1].set(halfW * 0.12, horizonY + 0.7, -11);
    trailPts[2].set(-halfW * 0.05, planeBase.y - 1.1, -6.5);
    if (opts.onLayout) {
      camera.position.set(0, 0, CAM_Z); camera.lookAt(0, 0, 0); camera.updateMatrixWorld();
      const a = planeBase.clone().project(camera), b = planeBase.clone().add(new THREE.Vector3(plane.span * planeScale, 0, 0)).project(camera);
      opts.onLayout({ y: (1 - a.y) / 2 * h, gap: Math.abs(b.x - a.x) * w });
    }
    paris.layout(w, h, narrow); japan.layout(w, h, narrow); raj.layout(w, h);
  }
  layout();
  const ro = new ResizeObserver(layout); ro.observe(container);

  let ready = false, readyAt = 0;
  loadMask().then((mask) => {
    if (disposed) return;
    const sample = makeSampler(mask);
    const o = {};
    const geo = new THREE.SphereGeometry(10, 560, 280);
    const pos = geo.attributes.position, uv = geo.attributes.uv, cols = new Float32Array(pos.count * 3);
    const C = (h) => new THREE.Color(h);
    const deep = C(0x0846c4), shallow = C(0x22c8f5), sand = C(0xf6d48a), tan = C(0xeba04e), gA = C(0x8fdf3a), gB = C(0x2faf3e), rain = C(0x138a3a), ice = C(0xf4f8fb);
    const land = new THREE.Color(), floor = new THREE.Color(), tmp = new THREE.Color(), v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).normalize();
      landInfo(sample, uv.getX(i), 1 - uv.getY(i), v, o);
      floor.copy(deep).lerp(shallow, sstep(0, 0.45, o.l));
      land.copy(sand).lerp(tan, o.des * o.inner);
      tmp.copy(gB).lerp(gA, sstep(0.3, 0.7, o.lump)).lerp(rain, Math.exp(-Math.pow(o.lat / 14, 2)) * 0.75);
      land.lerp(tmp, o.g).lerp(ice, o.ice);
      floor.lerp(land, sstep(0.55, 0.7, o.h));
      cols[i * 3] = floor.r; cols[i * 3 + 1] = floor.g; cols[i * 3 + 2] = floor.b;
      v.multiplyScalar(o.r); pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    geo.computeVertexNormals();
    const landMesh = new THREE.Mesh(geo, landMat());
    landMesh.receiveShadow = true; landMesh.castShadow = true;
    spin.add(landMesh);

    const Yu = new THREE.Vector3(0, 1, 0), mn = new THREE.Vector3(), mts = [], mr = rng(31);
    for (const rg of RANGES) {
      for (let i = 0; i < rg.pts.length - 1; i++) {
        const [la0, lo0] = rg.pts[i], [la1, lo1] = rg.pts[i + 1];
        const steps = Math.max(1, Math.ceil(Math.hypot(la1 - la0, lo1 - lo0) / 1.0));
        for (let st = 0; st <= steps; st++) {
          if (st === steps && i < rg.pts.length - 2) continue;
          const t = st / steps, peaks = 1 + (mr() < 0.6 ? 1 : 0);
          for (let pk = 0; pk < peaks; pk++) {
            const lat = la0 + (la1 - la0) * t + (mr() - 0.5) * 2.2, lon = lo0 + (lo1 - lo0) * t + (mr() - 0.5) * 2.2;
            const u = (lon + 180) / 360, v = (90 - lat) / 180, phi = u * Math.PI * 2, th = v * Math.PI;
            mn.set(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th));
            landInfo(sample, u, v, mn, o);
            if (o.l < 0.55) continue;
            const hgt = rg.h * (0.55 + mr() * 0.45) * 1.0, base = hgt * (0.75 + mr() * 0.35);
            mts.push({ n: mn.clone(), r: o.r, h: hgt, b: base, rot: mr() * Math.PI * 2, c: mr(), snow: hgt > 0.45 || Math.abs(lat) > 52, cosR: Math.cos(base * 0.9 / 10) });
          }
        }
      }
    }
    const mProf = [[1.0, -0.2], [0.98, 0], [0.86, 0.17], [0.63, 0.44], [0.39, 0.71], [0.19, 0.91], [0.07, 0.985], [0, 1.0]];
    const capProf = [[0.43, 0.585], [0.505, 0.6], [0.4, 0.715], [0.198, 0.915], [0.073, 0.99], [0, 1.012]];
    const mGeo = wobble(new THREE.LatheGeometry(mProf.map(([a, b]) => new THREE.Vector2(a, b)), 16), false);
    const cGeo = wobble(new THREE.LatheGeometry(capProf.map(([a, b]) => new THREE.Vector2(a, b)), 16), true);
    const rockMesh = new THREE.InstancedMesh(mGeo, new THREE.MeshStandardMaterial({ map: rockT(), bumpMap: rockT(), bumpScale: 3, roughness: 0.95, flatShading: true, envMapIntensity: 0.5 }), Math.max(1, mts.length));
    const snowMesh = new THREE.InstancedMesh(cGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, emissive: 0xe4eeff, emissiveIntensity: 0.12, bumpMap: rockT(), bumpScale: 1.2, envMapIntensity: 0.8 }), Math.max(1, mts.length));
    const rockCols = [0x80848b, 0x6c7078, 0x8f8f8c, 0x5e636b].map((h) => new THREE.Color(h));
    const mm = new THREE.Matrix4(), mq = new THREE.Quaternion(), mq2 = new THREE.Quaternion(), ms = new THREE.Vector3(), mp = new THREE.Vector3(), mcol = new THREE.Color();
    let sn = 0;
    mts.forEach((m, i) => {
      mq.setFromUnitVectors(Yu, m.n); mq2.setFromAxisAngle(m.n, m.rot); mq.premultiply(mq2);
      mp.copy(m.n).multiplyScalar(m.r - 0.04); ms.set(m.b, m.h, m.b);
      mm.compose(mp, mq, ms);
      rockMesh.setMatrixAt(i, mm); rockMesh.setColorAt(i, mcol.copy(rockCols[Math.floor(m.c * rockCols.length)]));
      if (m.snow) snowMesh.setMatrixAt(sn++, mm);
    });
    rockMesh.count = mts.length; snowMesh.count = sn;
    for (const m of [rockMesh, snowMesh]) { m.castShadow = true; m.receiveShadow = true; spin.add(m); }
    const nearMountain = (p) => { for (let i = 0; i < mts.length; i++) if (p.dot(mts[i].n) > mts[i].cosR) return true; return false; };

    const r = rng(7), trees = [], pines = [], n = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
    for (let k = 0; k < 80000 && trees.length < 3600; k++) {
      const u = r(), vv = Math.acos(1 - 2 * r()) / Math.PI, lat = 90 - vv * 180;
      if (lat < -42 || lat > 72) continue;
      const phi = u * Math.PI * 2, th = vv * Math.PI;
      n.set(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th));
      landInfo(sample, u, vv, n, o);
      if (o.g < 0.9 || o.inner < 0.7) continue;
      if (nearMountain(n)) continue;
      const dens = Math.abs(lat) < 12 ? 1 : 0.3 + 0.7 * sstep(0.35, 0.62, o.lump);
      if (r() > dens) continue;
      const s = 0.12 + r() * 0.13;
      if ((lat > 46 && r() < 0.7) || r() < 0.07) { pines.push({ n: n.clone(), r: o.r, s: s * 0.95, c: r(), a: r() * 6.283 }); continue; }
      trees.push({ n: n.clone(), r: o.r, s, c: r(), a: r() * 6.283 });
    }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), qa = new THREE.Quaternion(), sc = new THREE.Vector3(), pp = new THREE.Vector3(), col = new THREE.Color();
    const leafCols = [0x2fb53a, 0x4cc93c, 0x1f9c3c, 0x74d63e, 0x38bb4c].map(C), pineCols = [0x16834a, 0x1f9352, 0x0f733f].map(C);
    const woodM = new THREE.MeshStandardMaterial({ color: 0x6e4b33, roughness: 0.9, envMapIntensity: 0.4 });
    const leafM = new THREE.MeshStandardMaterial({ map: leafT(), bumpMap: leafT(), bumpScale: 2, roughness: 0.75, envMapIntensity: 0.6 });
    const pineM = new THREE.MeshStandardMaterial({ map: pineT(), roughness: 0.75, envMapIntensity: 0.6 });
    const plant = (list, kit, lm, cols, k) => {
      if (!list.length) return;
      const wm = new THREE.InstancedMesh(kit.wood, woodM, list.length), cm = new THREE.InstancedMesh(kit.leaf, lm, list.length);
      list.forEach((b, i) => {
        q.setFromUnitVectors(Y, b.n).multiply(qa.setFromAxisAngle(Y, b.a));
        m4.compose(pp.copy(b.n).multiplyScalar(b.r - 0.01), q, sc.setScalar(b.s * k));
        wm.setMatrixAt(i, m4); cm.setMatrixAt(i, m4); cm.setColorAt(i, col.copy(cols[Math.floor(b.c * cols.length)]));
      });
      for (const m of [wm, cm]) { m.castShadow = true; m.receiveShadow = true; spin.add(m); }
    };
    plant(trees.filter((_, i) => i % 2 === 0), broadTree(11, false), leafM, leafCols, 1.6);
    plant(trees.filter((_, i) => i % 2 === 1), broadTree(29, true), leafM, leafCols, 1.6);
    plant(pines, pineTree(), pineM, pineCols, 2.0);

    const vrg = rng(404);
    for (let k = 0; k < 8000 && VOLC.length < 4; k++) {
      const u = vrg(), vv = Math.acos(1 - 2 * vrg()) / Math.PI, lat = 90 - vv * 180;
      if (lat < -35 || lat > 45) continue;
      const phi = u * Math.PI * 2, th = vv * Math.PI;
      n.set(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th));
      landInfo(sample, u, vv, n, o);
      if (o.l > 0.02) continue;
      if (VOLC.some((p) => p.n.dot(n) > 0.82)) continue;
      const vo = makeVolcano(900 + VOLC.length * 7);
      vo.group.position.copy(n).multiplyScalar(9.96);
      vo.group.quaternion.setFromUnitVectors(Y, n); vo.group.rotateY(vrg() * Math.PI * 2);
      vo.group.scale.setScalar(0.85 + vrg() * 0.2);
      spin.add(vo.group); vo.n = n.clone(); VOLC.push(vo);
    }
    const far = (p) => {
      const t1v = new THREE.Vector3().crossVectors(p, Y).normalize(), t2v = new THREE.Vector3().crossVectors(p, t1v), q = new THREE.Vector3();
      for (const ang of [0.17, 0.3]) for (let b = 0; b < 8; b++) {
        const be = (b / 8) * Math.PI * 2;
        q.copy(p).multiplyScalar(Math.cos(ang)).addScaledVector(t1v, Math.cos(be) * Math.sin(ang)).addScaledVector(t2v, Math.sin(be) * Math.sin(ang)).normalize();
        const th = Math.acos(clamp(q.y, -1, 1)); let ph = Math.atan2(q.z, -q.x); if (ph < 0) ph += Math.PI * 2;
        landInfo(sample, ph / (Math.PI * 2), th / Math.PI, q, o);
        if (o.l > 0.02) return false;
      }
      return true;
    };
    const vrf = rng(808);
    for (let k = 0; k < 12000 && VOLC.length < 12; k++) {
      const u = vrf(), vv = Math.acos(1 - 2 * vrf()) / Math.PI, lat = 90 - vv * 180;
      if (lat < -52 || lat > 55) continue;
      const phi = u * Math.PI * 2, th = vv * Math.PI;
      n.set(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th));
      landInfo(sample, u, vv, n, o);
      if (o.l > 0.02) continue;
      if (VOLC.some((p) => p.n.dot(n) > 0.9)) continue;
      const nn = n.clone();
      if (!far(nn)) continue;
      const vo = makeVolcano(1300 + VOLC.length * 11, false);
      vo.group.position.copy(nn).multiplyScalar(9.96);
      vo.group.quaternion.setFromUnitVectors(Y, nn); vo.group.rotateY(vrf() * Math.PI * 2);
      vo.group.scale.setScalar(0.75 + vrf() * 0.3);
      spin.add(vo.group); vo.n = nn; VOLC.push(vo);
    }
    const kit = makeBoatKit(), br = rng(55), spots = VOLC.map((vo) => vo.n);
    for (let k = 0; k < 8000 && spots.length < 24 + VOLC.length; k++) {
      const u = br(), vv = Math.acos(1 - 2 * br()) / Math.PI, lat = 90 - vv * 180;
      if (lat < -50 || lat > 60) continue;
      const phi = u * Math.PI * 2, th = vv * Math.PI;
      n.set(-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th));
      landInfo(sample, u, vv, n, o);
      if (o.l > 0.2) continue;
      if (spots.some((p) => p.dot(n) > 0.988)) continue;
      spots.push(n.clone());
      const bt = spots.length % 3 === 0 ? kit.ferry() : kit.sail();
      bt.position.copy(n).multiplyScalar(9.99);
      bt.quaternion.setFromUnitVectors(Y, n); bt.rotateY(br() * Math.PI * 2);
      bt.scale.setScalar(0.5 + br() * 0.12);
      spin.add(bt);
    }
    ready = true; readyAt = performance.now();
    canvas.style.opacity = '1';
  });

  let mx = 0, my = 0, mxS = 0, myS = 0, drag = null, dragVel = 0, pmx = 0, pmy = 0, pvx = 0, pvy = 0;
  const onMove = (e) => { const b = container.getBoundingClientRect(); mx = clamp(((e.clientX - b.left) / b.width) * 2 - 1, -1, 1); my = clamp(((e.clientY - b.top) / b.height) * 2 - 1, -1, 1); };
  window.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, t: performance.now() }; dragVel = 0; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = 'grabbing'; });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (sS > PSW) { (rS > 0.2 ? raj : jS > 0.46 ? japan : paris).drag((e.clientX - drag.x) * -0.005); drag.x = e.clientX; drag.y = e.clientY; drag.t = performance.now(); return; }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y, d = (S.axis === 'Toward you' ? dy : -dx) * 0.0022;
    spin.rotation.y += d;
    const now = performance.now(); dragVel = clamp(d / (Math.max(8, now - drag.t) / 1000), -3, 3);
    drag.x = e.clientX; drag.y = e.clientY; drag.t = now;
  });
  const endDrag = () => { drag = null; canvas.style.cursor = 'grab'; };
  canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);

  const tail = new THREE.Vector3(), back = new THREE.Vector3(), anchor = new THREE.Vector3(), tan = new THREE.Vector3(), pt = new THREE.Vector3(), Yv = new THREE.Vector3(0, 1, 0);
  const dq = new THREE.Quaternion(), dm = new THREE.Matrix4(), ds = new THREE.Vector3();
  let flow = 0, clock = 0, last = performance.now(), raf = 0, disposed = false, sT = 0, sS = 0, jT = 0, jS = 0, rT = 0, rS = 0, compiled = false;
  const ease = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  const lockP = new THREE.Vector3(), winW = new THREE.Vector3();

  function updateTrail(dt, eP) {
    tail.copy(plane.tail).applyMatrix4(plane.body.matrixWorld);
    back.set(-1, 0, 0).transformDirection(plane.body.matrixWorld);
    trailPts[3].copy(tail).addScaledVector(back, 1.0 * planeScale);
    trailPts[4].copy(tail);
    curve.updateArcLengths();
    const len = curve.getLength(), gap = 0.36, cnt = Math.min(200, Math.floor(len / gap));
    flow = (flow + dt * 0.9) % gap;
    for (let i = 0; i < cnt; i++) {
      const dist = len - (i * gap + flow) - 0.2;
      if (dist <= 0) { dm.makeScale(0, 0, 0); dashes.setMatrixAt(i, dm); continue; }
      const tt = dist / len;
      curve.getPointAt(tt, pt); curve.getTangentAt(tt, tan);
      const f = sstep(0, 0.25, tt) * eP;
      dq.setFromUnitVectors(Yv, tan);
      dm.compose(pt, dq, ds.set(f, f, f));
      dashes.setMatrixAt(i, dm);
    }
    dashes.count = cnt; dashes.instanceMatrix.needsUpdate = true;
  }
  let tmo = 0;
  const schedule = () => { if (document.hidden) tmo = setTimeout(() => frame(performance.now()), 100); else raf = requestAnimationFrame(frame); };
  function frame(now) {
    if (disposed) return;
    schedule();
    const dt = Math.min(0.05, (now - last) / 1000); last = now; clock += dt;
    sS += (sT - sS) * (1 - Math.exp(-dt * 4.2));
    if (Math.abs(sT - sS) < 0.0004) sS = sT;
    jS += (jT - jS) * (1 - Math.exp(-dt * 4.2));
    if (Math.abs(jT - jS) < 0.0004) jS = jT;
    rS += (rT - rS) * (1 - Math.exp(-dt * 4.2));
    if (Math.abs(rT - rS) < 0.0004) rS = rT;
    const s = sS;
    mxS += (mx - mxS) * Math.min(1, dt * 2.5); myS += (my - myS) * Math.min(1, dt * 2.5);
    pvx += (mx - pmx) * 26 * dt; pvy += (my - pmy) * 26 * dt;
    const damp = Math.exp(-dt * 6.5); pvx *= damp; pvy *= damp;
    pmx += pvx * dt; pmy += pvy * dt;
    if (!drag) { spin.rotation.y += (-0.045 * S.spin + dragVel) * dt; dragVel *= Math.exp(-dt * 2.2); }
    plane.fans.forEach((f) => { f.rotation.x += dt * 30; });
    MAG.x = pmx; MAG.y = pmy;

    if (s > PSW) {
      if (canvas.style.opacity !== '1') canvas.style.opacity = '1';
      if (jS > 0.46) {
        if (rS > 0.2) { raj.update(dt, clock, rS, mx, my); renderTitled(raj.scene, raj.camera, cardR, sstep(0.46, 0.58, rS)); }
        else { japan.update(dt, clock, jS, mx, my); renderTitled(japan.scene, japan.camera, cardJ, sstep(0.8, 0.9, jS) * (1 - sstep(0.04, 0.14, rS))); }
        if (opts.onFrame) opts.onFrame(s, null, jS, rS);
        if (onPlane) onPlane(0, 0, 0);
        return;
      }
      paris.update(dt, clock, s, mx, my, sstep(0.1, 0.42, jS));
      renderTitled(paris.scene, paris.camera, cardP, sstep(0.68, 0.78, s) * (1 - sstep(0.02, 0.12, jS)));
      if (opts.onFrame) opts.onFrame(s, paris.pins(), jS, 0, 1);
      if (onPlane) onPlane(0, 0, 0);
      return;
    }

    if (ready && started) introT += dt;
    const eE = ease(introT / 2.4), eP = ease((introT - 0.25) / 2.3);
    const iSpin = 1.8 * (1 - eE) * (1 - eE); spin.rotation.y += iSpin - lastISpin; lastISpin = iSpin;
    const t1 = sstep(0, 0.3, s), w = sstep(0.02, 0.285, s), sway = 1 - w, v = 0;
    let winScale = 1;
    earthRoot.position.set(0, earthBaseY - (1 - eE) * (L ? L.drop : 10) - t1 * 4.5, 0);
    camera.position.set(mxS * 0.9 * sway, -myS * 0.45 * sway, CAM_Z);
    camera.lookAt(0, 0, 0);
    const pu = Math.min(eP, 0.9999), arr = sstep(0.8, 1, eP);
    planePath.getPointAt(pu, pathP); planePath.getTangentAt(pu, pathT);
    plane.group.position.copy(pathP);
    plane.group.position.x += (Math.sin(clock * 0.45) * 0.28 + pmx * 0.55 * planeScale) * eP * sway;
    plane.group.position.z += Math.sin(clock * 0.6) * 0.35 * eP * sway;
    plane.group.position.y -= pmy * 0.35 * planeScale * eP * sway;
    const yawF = -Math.PI / 2 + 0.24 + (Math.sin(clock * 0.45 + 1.2) * 0.035 + pmx * 0.24) * sway;
    const yawT = Math.atan2(-pathT.z, pathT.x), pitchT = Math.atan2(pathT.y, Math.hypot(pathT.x, pathT.z));
    plane.group.rotation.y = (yawT + (yawF - yawT) * arr) * (1 - w);
    plane.body.position.y = Math.sin(clock * 1.1) * 0.1 * sway;
    plane.body.rotation.x = (0.1 + (Math.cos(clock * 0.45) * 0.05 + pmx * 0.16 + pvx * 0.05) * sway) * (1 - w) + WIN_ROLL * w + Math.sin(Math.PI * w) * 0.5 + Math.sin(Math.PI * eP) * 0.32 * (1 - w);
    plane.body.rotation.z = (-0.22 + (Math.sin(clock * 1.1 + 0.5) * 0.02 - pmy * 0.14) * sway) * (1 - w) + pitchT * 0.5 * (1 - arr) * (1 - w);
    if (w > 0 && L) {
      const frac = 0.46 * Math.min(L.w, L.h) / L.h, d1 = 0.084 * planeScale / (frac * 2 * Math.tan(FOV * Math.PI / 360)), d0 = CAM_Z - planeBase.z;
      const dW = d0 * Math.pow(d1 / d0, w);
      winScale = d1 / dW;
      lockP.copy(plane.group.position); plane.group.position.set(0, 0, 0); plane.group.updateMatrixWorld(true);
      plane.body.localToWorld(winW.copy(WIN_LOCAL));
      winW.set(-winW.x, -winW.y, CAM_Z - dW - winW.z);
      plane.group.position.lerpVectors(lockP, winW, sstep(0, 0.55, w));
    }
    plane.group.visible = true;
    plane.body.updateWorldMatrix(true, false);

    scene.fog.color.copy(fogBase).lerp(VEIL_C, v);
    scene.fog.near = 26 * (1 - v) + 0.5 * v; scene.fog.far = 62 * (1 - v) + 15 * v;

    for (const vo of VOLC) vo.update(dt, clock);
    waveT.offset.x += dt * 0.003;

    renderer.render(scene, camera);
    // sample the lit fuselage between windows so the DOM porthole wall matches the 3D skin exactly
    if (opts.onWall && w > 0.97 && ++wallTick % 3 === 0) {
      const gl = renderer.getContext(), cw = canvas.width, ch = canvas.height, vm = Math.min(cw, ch);
      let r = 0, g = 0, b = 0, n = 0;
      for (const sx of [-1, 1]) { gl.readPixels(Math.round(cw / 2 + sx * 0.42 * vm), Math.round(ch / 2), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, wallPx); if (wallPx[3] > 250) { r += wallPx[0]; g += wallPx[1]; b += wallPx[2]; n++; } }
      if (n) opts.onWall(r / n, g / n, b / n);
    }
    if (!compiled && ready) { compiled = true; try { renderer.compile(paris.scene, paris.camera); renderer.compile(japan.scene, japan.camera); renderer.compile(raj.scene, raj.camera); } catch (e) {} if (opts.onReady) requestAnimationFrame(() => opts.onReady()); }
    if (opts.onFrame) opts.onFrame(s, null, 0, 0, winScale);
    if (ready && onPlane && L) {
      anchor.copy(plane.anchor).applyMatrix4(plane.body.matrixWorld).project(camera);
      onPlane((anchor.x + 1) / 2 * L.w, (1 - anchor.y) / 2 * L.h, eP * (1 - sstep(0, 0.05, s)));
    }
  }
  schedule();

  return {
    start() { started = true; },
    setProgress(p, jump) { sT = clamp(p, 0, 1); if (jump) sS = sT; },
    setJapan(p, jump) { jT = clamp(p, 0, 1); if (jump) jS = jT; },
    setRajasthan(p, jump) { rT = clamp(p, 0, 1); if (jump) rS = rT; },
    setOptions(o) {
      if (o.spin != null) S.spin = o.spin;
      if (o.axis && o.axis !== S.axis) { S.axis = o.axis; applyAxis(); }
      if (o.golden != null && !!o.golden !== S.golden) { S.golden = !!o.golden; applyMood(); }
    },
    dispose() {
      disposed = true; cancelAnimationFrame(raf); clearTimeout(tmo); ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      paris.dispose(); japan.dispose(); raj.dispose(); renderer.dispose(); canvas.remove();
    },
  };
}
