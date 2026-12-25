import * as THREE from 'three';

const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const easeIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const fract = (x) => x - Math.floor(x);
const TAU = Math.PI * 2;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- terrain field ----------
export const zp = (x) => 7 * Math.sin(x * 0.011 + 0.4) + 3 * Math.sin(x * 0.029 + 1.7);
const dzp = (x) => 0.077 * Math.cos(x * 0.011 + 0.4) + 0.087 * Math.cos(x * 0.029 + 1.7);
const prof = (p, c) => (p < c ? 1 - (1 - p / c) ** 2 : Math.pow(1 - (p - c) / (1 - c), 1.6));
function groundH(x, z) {
  const warp = 34 * Math.sin(x * 0.0042 + 1.3) + 20 * Math.sin(z * 0.0065 + x * 0.0021);
  const d = Math.abs(z - zp(x));
  const p1 = fract((z * 0.86 + x * 0.5 + warp) / 120);
  const A1 = (10 + 6 * Math.sin(x * 0.0031 + 0.7) * Math.cos(z * 0.0043 + 0.2)) * (1 + Math.min(1, d / 700) * 0.9);
  let h = A1 * prof(p1, 0.72);
  const p2 = fract((z * 0.7 - x * 0.71 + 0.6 * warp) / 41);
  h += 1.6 * prof(p2, 0.7) * (0.6 + 0.4 * Math.sin(x * 0.013));
  const base = 0.5 * Math.sin(x * 0.021) + 0.35 * Math.sin(x * 0.047 + z * 0.03);
  return base + h * sstep(5, 46, d);
}

// ---------- textures ----------
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
function grain(g, W, H, n, a) {
  for (let i = 0; i < n; i++) { g.fillStyle = Math.random() < 0.5 ? `rgba(70,40,15,${(a * (0.4 + Math.random())).toFixed(3)})` : `rgba(255,250,240,${(a * (0.4 + Math.random())).toFixed(3)})`; g.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random(), 1 + Math.random()); }
}
const sandTex = () => canvasTex(512, 512, (g, W, H) => {
  g.fillStyle = '#f4e7d3'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { const x = Math.random() * W, y = Math.random() * H, r = 30 + Math.random() * 90, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, Math.random() < 0.5 ? 'rgba(190,120,60,0.12)' : 'rgba(255,245,225,0.14)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  grain(g, W, H, 90000, 0.12);
  for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(${110 + Math.random() * 60 | 0},${60 + Math.random() * 40 | 0},30,0.3)`; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
});
const rippleTex = () => canvasTex(512, 512, (g, W, H) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); g.filter = 'blur(2px)';
  const n = 34;
  for (let k = 0; k < n; k++) {
    const y0 = k * H / n, p1 = Math.random() * TAU, p2 = Math.random() * TAU;
    for (const [dy, col, lw] of [[0, 'rgba(255,255,255,0.55)', 5], [4.5, 'rgba(0,0,0,0.5)', 3]]) {
      g.strokeStyle = col; g.lineWidth = lw; g.beginPath();
      for (let x = 0; x <= W; x += 4) { const y = y0 + dy + 4 * Math.sin(TAU * x / W * 2 + p1) + 2.5 * Math.sin(TAU * x / W * 5 + p2); x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    }
  }
  g.filter = 'none';
}, false);
const furTex = () => canvasTex(512, 512, (g, W, H) => {
  g.fillStyle = '#d2a874'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { const x = Math.random() * W, y = Math.random() * H, r = 20 + Math.random() * 60, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(140,95,55,0.14)'); gr.addColorStop(1, 'rgba(140,95,55,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 26000; i++) {
    const x = Math.random() * W, y = Math.random() * H, l = 3 + Math.random() * 9, a = Math.PI / 2 + (Math.random() - 0.5) * 0.6;
    g.strokeStyle = Math.random() < 0.5 ? `rgba(140,96,54,${(0.18 + Math.random() * 0.2).toFixed(2)})` : `rgba(242,218,175,${(0.15 + Math.random() * 0.2).toFixed(2)})`;
    g.lineWidth = 0.8 + Math.random(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
});
const skinTex = (base = '#8a5434') => canvasTex(256, 256, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); for (let i = 0; i < 30; i++) { const x = Math.random() * W, y = Math.random() * H, r = 20 + Math.random() * 50, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, Math.random() < 0.5 ? 'rgba(110,55,30,0.25)' : 'rgba(170,110,75,0.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); } grain(g, W, H, 9000, 0.08); });
const cottonTex = (base) => canvasTex(256, 256, (g, W, H) => {
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 2) { g.fillStyle = `rgba(80,70,50,${(0.02 + Math.random() * 0.03).toFixed(3)})`; g.fillRect(0, y, W, 1); }
  for (let x = 0; x < W; x += 2) { g.fillStyle = `rgba(80,70,50,${(0.015 + Math.random() * 0.025).toFixed(3)})`; g.fillRect(x, 0, 1, H); }
  for (let i = 0; i < 12; i++) { const x = Math.random() * W, w = 6 + Math.random() * 20, gr = g.createLinearGradient(x - w, 0, x + w, 0); gr.addColorStop(0, 'rgba(90,80,60,0)'); gr.addColorStop(0.5, 'rgba(90,80,60,0.16)'); gr.addColorStop(1, 'rgba(90,80,60,0)'); g.fillStyle = gr; g.fillRect(x - w, 0, 2 * w, H); }
});
const turbanTex = (base, wave) => canvasTex(256, 256, (g, W, H) => {
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  if (wave) for (let k = -12; k < 14; k++) { g.strokeStyle = wave[(k + 24) % wave.length]; g.lineWidth = 8; g.beginPath(); for (let x = 0; x <= W; x += 4) { const y = k * 22 + x * 0.6 + 4 * Math.sin(x * 0.15); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  g.filter = 'blur(1.5px)';
  for (let k = -14; k < 16; k++) {
    g.strokeStyle = 'rgba(60,40,20,0.18)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, k * 18); g.lineTo(W, k * 18 + W * 0.6); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.2)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, k * 18 + 5); g.lineTo(W, k * 18 + 5 + W * 0.6); g.stroke();
  }
  g.filter = 'none';
});
// knitted bead-work for the hero camel's neck
const beadTex = (seq) => canvasTex(512, 512, (g, W, H) => {
  g.fillStyle = '#2a140c'; g.fillRect(0, 0, W, H);
  const cs = 8, cols = W / cs, rows = H / cs;
  for (let r = 0; r < rows; r++) {
    const B = seq[Math.floor(r / 8) % seq.length], br = r % 8;
    for (let c = 0; c < cols; c++) {
      const cc = c % 8, dx = Math.abs(cc - 3.5), dy = Math.abs(br - 3.5);
      let col;
      if (B.t === 0) col = dx < (br + 0.5) / 2 ? B.a : B.b;
      else if (B.t === 1) col = dx + dy < 3 ? (dx + dy < 1.2 ? B.c : B.a) : B.b;
      else if (B.t === 2) col = br < 2 || br > 5 ? B.b : ((c + br) % 4 < 2 ? B.a : B.c);
      else col = br === 0 || br === 7 ? B.c : (cc < 4 ? B.a : B.b);
      const x = c * cs + cs / 2, y = r * cs + cs / 2;
      g.fillStyle = col; g.beginPath(); g.arc(x, y, cs * 0.47, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.arc(x - 1.2, y - 1.2, cs * 0.15, 0, TAU); g.fill();
    }
  }
});
function mirror(g, x, y, r, thread) {
  g.fillStyle = thread; g.beginPath(); g.arc(x, y, r + 3, 0, TAU); g.fill();
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.6, '#c9d0d6'); gr.addColorStop(1, '#7d858c');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
}
// jhool: embroidered camel blanket with mirror-work borders
const blanketTex = (base, c1, c2, c3) => canvasTex(1024, 512, (g, W, H) => {
  g.fillStyle = base; g.fillRect(0, 0, W, H); grain(g, W, H, 9000, 0.06);
  for (let row = 0, y = 52; y < H - 40; y += 64, row++) for (let x = 190 + (row % 2) * 36; x < W - 190; x += 72) {
    for (let k = 0; k < 8; k++) { const a = k * TAU / 8; g.fillStyle = k % 2 ? c2 : c1; g.save(); g.translate(x + Math.cos(a) * 13, y + Math.sin(a) * 13); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 9, 5, 0, 0, TAU); g.fill(); g.restore(); }
    g.fillStyle = c3; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); mirror(g, x, y, 4, c1);
  }
  const band = (sx, dir) => {
    const R = (a, b, col) => { g.fillStyle = col; g.fillRect(dir > 0 ? sx + a : sx - b, 0, b - a, H); };
    R(0, 28, c3); R(28, 34, c1); R(34, 66, base);
    g.fillStyle = c2; for (let y = 0; y < H; y += 20) { g.beginPath(); g.moveTo(sx + dir * 34, y); g.lineTo(sx + dir * 66, y + 10); g.lineTo(sx + dir * 34, y + 20); g.fill(); }
    R(66, 72, c1);
    for (let y = 14; y < H; y += 30) mirror(g, sx + dir * 86, y, 7, c2);
    R(100, 106, c2);
    g.fillStyle = c1; for (let y = 8; y < H; y += 16) { g.beginPath(); g.arc(sx + dir * 116, y, 3.5, 0, TAU); g.fill(); }
    R(124, 128, c3);
  };
  band(0, 1); band(W, -1);
  g.fillStyle = c3; g.fillRect(0, 0, W, 18); g.fillRect(0, H - 18, W, 18);
  g.fillStyle = c1; g.fillRect(0, 18, W, 4); g.fillRect(0, H - 22, W, 4);
  for (let x = 150; x < W - 140; x += 40) { mirror(g, x, 34, 6, c2); mirror(g, x, H - 34, 6, c2); }
});
const quiltTex = (cols) => canvasTex(256, 256, (g, W) => {
  const s = 64;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const a = cols[(i * 3 + j * 5) % cols.length], b = cols[(i * 7 + j * 3 + 2) % cols.length];
    g.fillStyle = a; g.fillRect(i * s, j * s, s, s);
    g.fillStyle = b; g.beginPath(); g.moveTo(i * s + s / 2, j * s + 8); g.lineTo(i * s + s - 8, j * s + s / 2); g.lineTo(i * s + s / 2, j * s + s - 8); g.lineTo(i * s + 8, j * s + s / 2); g.fill();
    mirror(g, i * s + s / 2, j * s + s / 2, 6, a);
  }
  g.strokeStyle = 'rgba(255,248,230,0.85)'; g.lineWidth = 2; g.setLineDash([5, 4]);
  for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * s, 0); g.lineTo(k * s, W); g.stroke(); g.beginPath(); g.moveTo(0, k * s); g.lineTo(W, k * s); g.stroke(); }
  g.setLineDash([]); grain(g, W, W, 3000, 0.06);
});
const juteTex = () => canvasTex(256, 256, (g, W, H) => {
  g.fillStyle = '#b38c5b'; g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 4) { g.fillStyle = `rgba(90,60,30,${(0.2 + Math.random() * 0.15).toFixed(2)})`; g.fillRect(0, y, W, 1.5); }
  for (let x = 0; x < W; x += 4) { g.fillStyle = `rgba(230,200,150,${(0.12 + Math.random() * 0.12).toFixed(2)})`; g.fillRect(x, 0, 1.5, H); }
  g.fillStyle = 'rgba(150,30,30,0.7)'; g.fillRect(0, 100, W, 10); g.fillRect(0, 150, W, 6);
});
const ropeTex = (cols) => canvasTex(256, 64, (g, W, H) => {
  for (let i = -10; i < 40; i++) { g.fillStyle = cols[(i + 40) % cols.length]; g.beginPath(); g.moveTo(i * 10, 0); g.lineTo(i * 10 + 10, 0); g.lineTo(i * 10 + 10 + H * 0.6, H); g.lineTo(i * 10 + H * 0.6, H); g.fill(); }
  grain(g, W, H, 800, 0.1);
});
const printTex = (camel) => canvasTex(64, 64, (g) => {
  g.clearRect(0, 0, 64, 64);
  const lobe = (x, y, rx, ry, a) => {
    g.save(); g.translate(x, y); g.scale(rx / ry, 1);
    const gr = g.createRadialGradient(0, ry * 0.25, 0, 0, 0, ry); gr.addColorStop(0, `rgba(105,58,24,${0.6 * a})`); gr.addColorStop(0.65, `rgba(135,80,38,${0.38 * a})`); gr.addColorStop(1, 'rgba(140,82,38,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, ry, 0, TAU); g.fill(); g.restore();
  };
  if (camel) { lobe(23, 32, 12, 24, 1); lobe(41, 32, 12, 24, 1); } else { lobe(32, 42, 11, 16, 1); lobe(32, 16, 9, 11, 0.9); }
});
const trailTex = () => canvasTex(128, 512, (g, W, H) => {
  g.clearRect(0, 0, W, H);
  for (let i = 0; i < 1600; i++) { const x = W / 2 + (Math.random() + Math.random() + Math.random() - 1.5) * W * 0.42, y = Math.random() * H, r = 3 + Math.random() * 7; g.fillStyle = Math.random() < 0.6 ? `rgba(120,70,32,${(0.05 + Math.random() * 0.08).toFixed(3)})` : `rgba(255,236,205,${(0.06 + Math.random() * 0.08).toFixed(3)})`; g.beginPath(); g.ellipse(x, y, r, r * 1.4, 0, 0, TAU); g.fill(); }
  const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, 'rgba(130,78,36,0)'); gr.addColorStop(0.3, 'rgba(130,78,36,0.16)'); gr.addColorStop(0.5, 'rgba(120,70,32,0.22)'); gr.addColorStop(0.7, 'rgba(130,78,36,0.16)'); gr.addColorStop(1, 'rgba(130,78,36,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
});
const rockTex = () => canvasTex(512, 512, (g, W, H) => {
  g.fillStyle = '#b9824f'; g.fillRect(0, 0, W, H);
  for (let y = 0; y < H;) { const h = 4 + Math.random() * 22, c = ['#c99560', '#a96f42', '#d4a46d', '#9a6239', '#bf8a57'][Math.random() * 5 | 0]; g.fillStyle = c; g.globalAlpha = 0.55; g.fillRect(0, y, W, h); y += h; }
  g.globalAlpha = 1; grain(g, W, H, 50000, 0.16);
  g.strokeStyle = 'rgba(60,32,16,0.45)'; for (let i = 0; i < 70; i++) { let x = Math.random() * W, y = Math.random() * H; g.lineWidth = 0.6 + Math.random() * 1.6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (Math.random() - 0.5) * 30; y += Math.random() * 26; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 30; i++) { const x = Math.random() * W, y = Math.random() * H, r = 10 + Math.random() * 40, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(70,40,20,0.22)'); gr.addColorStop(1, 'rgba(70,40,20,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
});
const tentTex = () => canvasTex(256, 128, (g, W, H) => {
  const c = ['#f3ead8', '#c8202b', '#f3ead8', '#ee7a1c']; for (let i = 0; i < 16; i++) { g.fillStyle = c[i % 4]; g.fillRect(i * 16, 0, 16, H); }
  g.fillStyle = '#8e1420'; g.fillRect(0, H - 18, W, 18); g.fillStyle = '#f2c12e'; for (let x = 4; x < W; x += 16) { g.beginPath(); g.moveTo(x, H - 18); g.lineTo(x + 8, H - 6); g.lineTo(x + 16, H - 18); g.fill(); }
  grain(g, W, H, 4000, 0.06);
});
const dotTex = () => canvasTex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });

// ---------- geometry helpers ----------
function taperTube(src, rad, tub = 16, radial = 12, sn = 1, sb = 1, us = 1, vs = 1) {
  const curve = Array.isArray(src) ? new THREE.CatmullRomCurve3(src) : src;
  const fr = curve.computeFrenetFrames(tub, false), pos = [], uv = [], idx = [], P = new THREE.Vector3(), N = new THREE.Vector3();
  const ring = (i) => { curve.getPointAt(i / tub, P); const r = rad(i / tub); for (let j = 0; j <= radial; j++) { const a = j / radial * TAU; N.copy(fr.normals[i]).multiplyScalar(Math.cos(a) * sn).addScaledVector(fr.binormals[i], Math.sin(a) * sb); pos.push(P.x + N.x * r, P.y + N.y * r, P.z + N.z * r); uv.push(j / radial * us, i / tub * vs); } };
  for (let i = 0; i <= tub; i++) ring(i);
  for (let i = 0; i < tub; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  for (const end of [0, tub]) {
    const base = pos.length / 3; ring(end); curve.getPointAt(end / tub, P); const c = pos.length / 3; pos.push(P.x, P.y, P.z); uv.push(0.5, end / tub * vs);
    for (let j = 0; j < radial; j++) end === 0 ? idx.push(c, base + j + 1, base + j) : idx.push(c, base + j, base + j + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function paramGeo(fn, nu, nv, us = 1, vs = 1) {
  const pos = [], uv = [], idx = [], P = new THREE.Vector3();
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { fn(i / nu, j / nv, P); pos.push(P.x, P.y, P.z); uv.push(i / nu * us, j / nv * vs); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function superEll(sx, sy, sz, e = 1, seg = 20) {
  const g = new THREE.SphereGeometry(1, seg, Math.max(6, seg * 0.75 | 0)), p = g.attributes.position, f = (v) => Math.sign(v) * Math.pow(Math.abs(v), e);
  for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)) * sx, f(p.getY(i)) * sy, f(p.getZ(i)) * sz);
  g.computeVertexNormals(); return g;
}
function mergeColored(list) {
  const parts = list.map(([g, col]) => { const n = g.index ? g.toNonIndexed() : g; g !== n && g.dispose(); const c = new Float32Array(n.attributes.position.count * 3); for (let i = 0; i < c.length; i += 3) { c[i] = col.r; c[i + 1] = col.g; c[i + 2] = col.b; } return [n, c]; });
  let total = 0; for (const [n] of parts) total += n.attributes.position.count;
  const P = new Float32Array(total * 3), N = new Float32Array(total * 3), C = new Float32Array(total * 3); let o = 0;
  for (const [n, c] of parts) { P.set(n.attributes.position.array, o); N.set(n.attributes.normal.array, o); C.set(c, o); o += c.length; n.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(total * 2), 2));
  return g;
}

// ---------- camel body (parametric) ----------
const BZ0 = -0.92, BZ1 = 0.86;
function bodyPt(a, t, out, off = 0) {
  const e = Math.pow(Math.max(0, Math.sin(Math.PI * t)), 0.55), w = 0.35 * e * (0.9 + 0.12 * t), h = 0.42 * e, c = 1.44 + 0.04 * t;
  const hump = 0.34 * Math.exp(-(((t - 0.46) / 0.15) ** 2)) + 0.06 * Math.exp(-(((t - 0.8) / 0.07) ** 2));
  const ca = Math.cos(a), sa = Math.sin(a);
  return out.set(sa * (w + off), c + ca * (h + off) * (ca < 0 ? 1.04 : 1) + (ca > 0 ? ca * ca * ca * hump : 0), lerp(BZ0, BZ1, t));
}
const DA = 2.15, DT0 = 0.24, DT1 = 0.76, DK = 1.42;
function drapePt(u, v, out) {
  const a = lerp(-DA, DA, u), t = lerp(DT0, DT1, v), s = Math.sign(a) || 1, A = Math.abs(a);
  if (A <= DK) return bodyPt(a, t, out, 0.03);
  bodyPt(s * DK, t, out, 0.03); const k = A - DK; out.x += s * k * 0.05; out.y -= k * 0.62; return out;
}

function gaitAngle(p, A, duty) { if (p < duty) return lerp(-A, A, p / duty); const s = (p - duty) / (1 - duty); return lerp(A, -A, s * s * (3 - 2 * s)); }
function gaitKnee(p, duty, K) { return p < duty ? 0 : K * Math.sin(Math.PI * (p - duty) / (1 - duty)); }

const sandstoneTex = () => canvasTex(512, 512, (g, W, H) => {
  g.fillStyle = '#f7e9d2'; g.fillRect(0, 0, W, H);
  for (let y = 0; y < H;) {
    const ch = 14 + Math.random() * 10;
    for (let x = -Math.random() * 40; x < W;) { const bw = 26 + Math.random() * 40; g.fillStyle = (Math.random() < 0.5 ? 'rgba(255,240,205,' : 'rgba(150,95,45,') + (0.08 + Math.random() * 0.16).toFixed(2) + ')'; g.fillRect(x, y, bw, ch); g.fillStyle = 'rgba(110,70,35,0.32)'; g.fillRect(x, y, 1.5, ch); x += bw; }
    g.fillStyle = 'rgba(110,70,35,0.38)'; g.fillRect(0, y + ch - 1.5, W, 1.5); g.fillStyle = 'rgba(255,244,215,0.3)'; g.fillRect(0, y, W, 1); y += ch;
  }
  grain(g, W, H, 40000, 0.12);
  for (let i = 0; i < 40; i++) { const x = Math.random() * W, w = 4 + Math.random() * 22, gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(90,55,25,0)'); gr.addColorStop(0.2 + Math.random() * 0.6, 'rgba(90,55,25,0.2)'); gr.addColorStop(1, 'rgba(90,55,25,0)'); g.fillStyle = gr; g.fillRect(x, 0, w, H); }
});
function triMat(tex, scale, opts) {
  const m = new THREE.MeshStandardMaterial(Object.assign({ map: tex, roughness: 0.92, envMapIntensity: 0.45 }, opts));
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTS = { value: scale };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP; varying vec3 vTN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTP = position; vTN = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP; varying vec3 vTN; uniform float uTS;').replace('#include <map_fragment>', 'vec3 tbw = pow(abs(normalize(vTN)), vec3(4.0)); tbw /= (tbw.x + tbw.y + tbw.z);\nvec4 ttx = texture2D(map, vTP.zy * uTS) * tbw.x + texture2D(map, vTP.xz * uTS) * tbw.y + texture2D(map, vTP.xy * uTS) * tbw.z;\ndiffuseColor *= ttx;');
  };
  m.customProgramCacheKey = () => 'tri' + scale;
  return m;
}

export function createRajasthan(renderer, H) {
  const std0 = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.85, envMapIntensity: 0.55 }, o));
  const scene = new THREE.Scene();
  const FOGC = new THREE.Color(0xecd0a8);
  scene.fog = new THREE.Fog(FOGC, 120, 1700);
  const env = H.makeEnv(renderer, [0x9fbbd4, 0xf2dcbc, 0xc08a58]);
  scene.environment = env;
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 8000);
  const R = H.rng(7311), rr = (a, b) => a + (b - a) * R();
  const SUN = new THREE.Vector3(-0.84, 0.34, 0.42).normalize();
  const mtx = new THREE.Matrix4(), qI = new THREE.Quaternion(), sv = new THREE.Vector3(), pv = new THREE.Vector3(), cc = new THREE.Color(), eu = new THREE.Euler(0, 0, 0, 'YXZ'), qq = new THREE.Quaternion();

  const hemi = new THREE.HemisphereLight(0xc7d8ea, 0xc8915a, 0.8);
  const key = new THREE.DirectionalLight(0xffdcae, 2.3);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -54, right: 54, top: 54, bottom: -54, near: 1, far: 400 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03;
  scene.add(hemi, key, key.target);

  // sky
  const dome = (() => {
    const g = new THREE.SphereGeometry(6000, 64, 32), pa = g.attributes.position, cols = [], c = new THREE.Color(), v = new THREE.Vector3();
    const H2 = new THREE.Color(0xeadfce), MID = new THREE.Color(0xb3c7d8), TOP = new THREE.Color(0x7c9fc2), GLOW = new THREE.Color(0xffd9a0);
    for (let i = 0; i < pa.count; i++) {
      v.fromBufferAttribute(pa, i).normalize(); const y = v.y;
      if (y <= 0) c.copy(FOGC); else if (y < 0.06) c.copy(FOGC).lerp(H2, y / 0.06); else if (y < 0.3) c.copy(H2).lerp(MID, (y - 0.06) / 0.24); else c.copy(MID).lerp(TOP, Math.min(1, (y - 0.3) / 0.5));
      const d = Math.max(0, v.dot(SUN)); if (y > -0.05) c.lerp(GLOW, Math.min(0.85, Math.pow(d, 6) * 0.55 + Math.pow(d, 40) * 0.5));
      cols.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
    m.renderOrder = -10; m.frustumCulled = false; scene.add(m); return m;
  })();
  const dotT = dotTex();
  const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotT, color: 0xfff0cc, fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
  sun.scale.setScalar(520); scene.add(sun);

  // dunes
  const sandT = sandTex(), ripT = rippleTex();
  {
    const xs = []; for (let x = -1300; x <= 1300; x += 4) xs.push(x);
    const zh = []; { let z = 0, st = 1; while (z < 2800) { z += st; zh.push(z); if (z > 26) st *= 1.075; } }
    const zs = [...zh.slice().reverse().map((v) => -v), 0, ...zh], NX = xs.length, NZ = zs.length;
    const P = new Float32Array(NX * NZ * 3), C = new Float32Array(NX * NZ * 3), UV = new Float32Array(NX * NZ * 2);
    const TRO = new THREE.Color(0xc48a55), MIDS = new THREE.Color(0xdea56b), CRE = new THREE.Color(0xf0c690);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const x = xs[i], z = zs[j], h = groundH(x, z), k = j * NX + i, f = clamp(h / 16, 0, 1);
      P[k * 3] = x; P[k * 3 + 1] = h; P[k * 3 + 2] = z; UV[k * 2] = x / 5; UV[k * 2 + 1] = z / 5;
      if (f < 0.5) cc.copy(TRO).lerp(MIDS, f * 2); else cc.copy(MIDS).lerp(CRE, (f - 0.5) * 2);
      const n = 0.96 + 0.08 * Math.sin(x * 0.031 + z * 0.017) * Math.sin(z * 0.023);
      C[k * 3] = cc.r * n; C[k * 3 + 1] = cc.g * n; C[k * 3 + 2] = cc.b * n;
    }
    const idx = new Uint32Array((NX - 1) * (NZ - 1) * 6); let o = 0;
    for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1; idx[o++] = a; idx[o++] = c; idx[o++] = b; idx[o++] = b; idx[o++] = c; idx[o++] = d; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(UV, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
    const nr = g.attributes.normal.array; for (let k = 0; k < NX * NZ; k++) { const s = 0.86 + 0.14 * nr[k * 3 + 1]; C[k * 3] *= s; C[k * 3 + 1] *= s; C[k * 3 + 2] *= s; }
    g.setAttribute('color', new THREE.BufferAttribute(C, 3));
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, map: sandT, bumpMap: ripT, bumpScale: 2.2, roughness: 0.97, envMapIntensity: 0.45 }));
    m.receiveShadow = true; scene.add(m);
  }

  const OCC = [], free = (x, z, rad) => OCC.every(([ox, oz, or]) => Math.hypot(ox - x, oz - z) > or + rad), claim = (x, z, rad) => { OCC.push([x, z, rad]); };
  const ROCKS = [[30, -16, 6], [44, 18, 4.5], [-18, -22, 5], [50, -46, 9], [95, 34, 12], [140, -48, 16], [-40, 40, 10], [18, 26, 2.2], [9, -12, 1.4], [26, 11, 1.1], [190, 70, 22], [-90, -70, 18], [70, 15, 3], [120, -22, 6]];
  const TENTS = [[78, -24], [86, -30], [94, -23], [84, -16], [102, -29]];
  ROCKS.forEach(([x, dz, sc]) => claim(x, zp(x) + dz, sc * (sc > 5 ? 2.2 : 2.0)));
  TENTS.forEach(([x, dz]) => claim(x, zp(x) + dz, 3.2));
  [[92, -37, 2.4], [107, -17, 2.4], [99, -8, 2.4], [-38, -12, 2.4], [88, -9, 0.7], [90.5, -11.5, 0.7], [104, -12, 0.7], [95.5, -14, 0.7], [101, -9.5, 0.7], [-34, -9, 0.7], [-35.5, -7.5, 0.7]].forEach(([x, dz, rad]) => claim(x, zp(x) + dz, rad));
  claim(380, -560, 140);

  // scrub, grass, khejri trees
  {
    const bg = new THREE.IcosahedronGeometry(1, 2), bp = bg.attributes.position;
    for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i), s = 1 + 0.22 * Math.sin(x * 9 + y * 7) * Math.cos(z * 8 + x * 3); bp.setXYZ(i, x * s, y * s * 0.62, z * s); }
    bg.computeVertexNormals();
    const NB = 150, bush = new THREE.InstancedMesh(bg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, envMapIntensity: 0.4 }), NB);
    const tg = mergeColored(Array.from({ length: 9 }, (_, i) => { const c = new THREE.ConeGeometry(0.02, 0.5, 4); c.translate(0, 0.25, 0); c.rotateZ((i / 9 - 0.5) * 1.1); c.rotateY(i * 2.4); return [c, new THREE.Color(1, 1, 1)]; }));
    const NG = 600, grass = new THREE.InstancedMesh(tg, new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xffffff, roughness: 1 }), NG);
    const place = (minD, maxD) => { for (;;) { const x = rr(-500, 700), d = rr(minD, maxD) * (R() < 0.5 ? -1 : 1), z = zp(x) + d; return [x, z]; } };
    for (let i = 0; i < NB; i++) { let x, z, s, tr = 0; do { [x, z] = place(6, i < 40 ? 30 : 260); s = rr(0.35, 1.4); } while (!free(x, z, s * 1.3) && ++tr < 30); claim(x, z, s * 1.2); mtx.compose(pv.set(x, groundH(x, z) + s * 0.15, z), qq.setFromEuler(eu.set(0, rr(0, TAU), 0)), sv.set(s * rr(0.8, 1.3), s, s * rr(0.8, 1.3))); bush.setMatrixAt(i, mtx); bush.setColorAt(i, cc.setHSL(rr(0.12, 0.19), rr(0.22, 0.38), rr(0.24, 0.36))); }
    for (let i = 0; i < NG; i++) { let x, z, tr = 0; do { [x, z] = place(3.6, 60); } while (!free(x, z, 0.35) && ++tr < 20); const s = rr(0.5, 1.4); mtx.compose(pv.set(x, groundH(x, z) - 0.03, z), qq.setFromEuler(eu.set(0, rr(0, TAU), 0)), sv.setScalar(s)); grass.setMatrixAt(i, mtx); grass.setColorAt(i, cc.setHSL(rr(0.1, 0.13), rr(0.35, 0.5), rr(0.5, 0.66))); }
    bush.castShadow = grass.castShadow = true; bush.receiveShadow = true; scene.add(bush, grass);

    const wood = new THREE.MeshStandardMaterial({ color: 0x5a4130, roughness: 0.95 }), leaf = new THREE.MeshStandardMaterial({ color: 0x6d7a3f, roughness: 1, envMapIntensity: 0.4 });
    const trunk = taperTube([v3(0, -0.2, 0), v3(0.15, 1.2, 0.05), v3(0.3, 2.3, 0.1)], (t) => lerp(0.2, 0.09, t), 10, 8);
    const branches = [[0.3, 2.3, 0.1, -1.4, 3.3, 0.4], [0.3, 2.3, 0.1, 1.6, 3.4, -0.3], [0.3, 2.3, 0.1, 0.4, 3.7, 1.2], [0.3, 2.3, 0.1, 0.2, 3.6, -1.3]].map((b) => taperTube([v3(b[0], b[1], b[2]), v3((b[0] + b[3]) / 2, b[1] + 0.7, (b[2] + b[5]) / 2), v3(b[3], b[4], b[5])], (t) => lerp(0.08, 0.035, t), 8, 6));
    const crowns = [[-1.4, 3.5, 0.4, 1.3], [1.6, 3.6, -0.3, 1.4], [0.4, 3.9, 1.2, 1.2], [0.2, 3.8, -1.3, 1.2], [0.3, 4.1, 0, 1.4]];
    for (let i = 0; i < 16; i++) {
      let x, z, s, tr = 0; do { x = rr(-300, 400); z = zp(x) + rr(14, 120) * (R() < 0.5 ? -1 : 1); s = rr(0.85, 1.35); } while (!free(x, z, 3.4 * s) && ++tr < 40); claim(x, z, 3.4 * s); const t = new THREE.Group();
      t.position.set(x, groundH(x, z), z); t.rotation.y = rr(0, TAU); t.scale.setScalar(s);
      t.add(new THREE.Mesh(trunk, wood)); branches.forEach((b) => t.add(new THREE.Mesh(b, wood)));
      crowns.forEach((c) => { const m = new THREE.Mesh(bg, leaf); m.position.set(c[0], c[1], c[2]); m.scale.set(c[3], c[3] * 0.45, c[3]); t.add(m); });
      t.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      scene.add(t);
    }
  }

  // worn caravan trail, sandstone outcrops, tourist camp
  {
    const pos = [], uv = [], idx = [], HW = 2.5;
    for (let i = 0, x = -1250; x <= 1250; x += 1, i++) {
      const z = zp(x), n = 1 + 0.25 * Math.sin(x * 0.17) * Math.sin(x * 0.051);
      for (const s of [-1, 1]) { const zz = z + s * HW * n; pos.push(x, groundH(x, zz) + 0.01, zz); uv.push(s < 0 ? 0 : 1, x / 8); }
      if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: trailTex(), transparent: true, depthWrite: false, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    m.receiveShadow = true; scene.add(m);

    const rT = rockTex(), rockM = new THREE.MeshStandardMaterial({ map: rT, bumpMap: rT, bumpScale: 4, roughness: 0.96, envMapIntensity: 0.35 });
    const rockGeo = (seed) => {
      const q = H.rng(seed), gg = new THREE.IcosahedronGeometry(1, 4), p = gg.attributes.position, ph = [q() * 9, q() * 9, q() * 9];
      for (let i = 0; i < p.count; i++) {
        let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        const n = 1 + 0.22 * Math.sin(x * 3.1 + ph[0]) * Math.cos(z * 2.7 + ph[1]) + 0.1 * Math.sin(y * 7 + x * 5 + ph[2]) + 0.05 * Math.sin(x * 17 + z * 13);
        x *= n; z *= n; y = y * n; if (y > 0) { y = Math.floor(y * 5) / 5 + (y * 5 % 1) ** 3 / 5; } else y *= 0.35;
        p.setXYZ(i, x, Math.max(y, -0.15), z);
      }
      const ng = gg.toNonIndexed(); gg.dispose(); ng.computeVertexNormals();
      const up = ng.attributes.position, u2 = new Float32Array(up.count * 2); for (let i = 0; i < up.count; i++) { u2[i * 2] = (up.getX(i) + up.getZ(i)) * 0.5; u2[i * 2 + 1] = up.getY(i) * 0.9; } ng.setAttribute('uv', new THREE.BufferAttribute(u2, 2));
      return ng;
    };
    const RG = [rockGeo(11), rockGeo(23), rockGeo(37), rockGeo(41)];
    const spots = ROCKS;
    spots.forEach(([dx, dz, sc], i) => {
      const x = dx, z = zp(x) + dz, rk = new THREE.Group(); rk.position.set(x, groundH(x, z) - sc * 0.08, z); rk.rotation.y = rr(0, TAU); scene.add(rk);
      const n = sc > 5 ? 3 : 1 + (i % 2);
      for (let k = 0; k < n; k++) { const m = new THREE.Mesh(RG[(i + k) % 4], rockM); const s2 = sc * (k ? rr(0.35, 0.6) : 1); m.scale.set(s2 * rr(1, 1.5), s2 * rr(0.55, 0.95), s2 * rr(0.8, 1.2)); m.position.set(k ? rr(-1, 1) * sc : 0, 0, k ? rr(-1, 1) * sc : 0); m.rotation.y = rr(0, TAU); m.castShadow = sc < 14; m.receiveShadow = true; rk.add(m); }
    });

    const tT = tentTex(), tentM = std0({ map: tT, side: THREE.DoubleSide }), pole = std0({ color: 0x6a4224 });
    const wall = new THREE.CylinderGeometry(2.4, 2.4, 1.9, 8, 1, true); wall.translate(0, 0.95, 0);
    const roof = new THREE.ConeGeometry(2.9, 1.5, 8, 1, true); roof.translate(0, 2.65, 0);
    const flagT = canvasTex(32, 32, (g) => { g.fillStyle = '#f2c12e'; g.fillRect(0, 0, 32, 32); });
    [[78, -24], [86, -30], [94, -23], [84, -16], [102, -29]].forEach(([x, dz], i) => {
      const z = zp(x) + dz, t = new THREE.Group(); t.position.set(x, groundH(x, z), z); t.rotation.y = i; t.scale.setScalar(rr(0.9, 1.1)); scene.add(t);
      for (const gm of [wall, roof]) { const m = new THREE.Mesh(gm, tentM); m.castShadow = m.receiveShadow = true; t.add(m); }
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 6), pole); p.position.y = 3.8; t.add(p);
      const f = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), std0({ color: ['#c8202b', '#f2c12e', '#ee7a1c'][i % 3], side: THREE.DoubleSide })); f.position.set(0.25, 4.2, 0); t.add(f);
    });
  }

  // golden fort (Jaisalmer-like): craggy hill, double bastioned walls, palace tiers with jharokhas, chhatris, Jain temple spire, old town
  {
    const S1 = new THREE.Color(0xe2b274), S2 = new THREE.Color(0xd09a5c), S3 = new THREE.Color(0xf0cc90), IV = new THREE.Color(0xf4ead8), DK = new THREE.Color(0x3a2416);
    const L = [], LW = [], LF = [];
    const put = (g, col, list = L) => { list.push([g, col]); return g; };
    const box = (w, h, d, x, y, z, col, ry = 0, list = L) => { const g = new THREE.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); g.translate(x, y, z); return put(g, col, list); };
    const cylA = (rb, rt, h, x, y, z, col, seg = 14) => put(new THREE.CylinderGeometry(rt, rb, h, seg).translate(x, y + h / 2, z), col);
    const domeA = (rad, x, y, z, col) => put(new THREE.SphereGeometry(rad, 14, 7, 0, TAU, 0, Math.PI / 2).translate(x, y, z), col);
    const finial = (x, y, z, h, col) => put(new THREE.ConeGeometry(Math.max(0.12, h * 0.12), h, 8).translate(x, y + h / 2, z), col);
    const onion = (rad, x, y, z, col) => put(new THREE.LatheGeometry([[0, 0], [rad * 0.92, 0], [rad * 1.12, rad * 0.45], [rad, rad * 0.95], [rad * 0.55, rad * 1.4], [rad * 0.12, rad * 1.72], [0, rad * 1.85]].map(([a, b]) => new THREE.Vector2(a, b)), 16).translate(x, y, z), col);
    const chhatri = (x, y, z, s, col = S3) => {
      for (const [cx, cz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) box(0.32 * s, 2.1 * s, 0.32 * s, x + cx * 1.05 * s, y + 1.05 * s, z + cz * 1.05 * s, col);
      box(2.9 * s, 0.3 * s, 2.9 * s, x, y + 2.25 * s, z, col); domeA(1.3 * s, x, y + 2.4 * s, z, col); finial(x, y + 3.65 * s, z, 0.9 * s, col);
    };
    const merlons = (x0, z0, x1, z1, y, col, step = 2.6) => { const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.floor(len / step)), a = -Math.atan2(z1 - z0, x1 - x0); for (let k = 0; k <= n; k++) { const t = k / n; box(1.2, 1.4, 0.9, lerp(x0, x1, t), y + 0.7, lerp(z0, z1, t), col, a); } };
    const ringMerlons = (x, z, rad, y, n, col) => { for (let k = 0; k < n; k++) { const a = k / n * TAU; box(1.1, 1.3, 0.8, x + Math.cos(a) * rad, y + 0.65, z + Math.sin(a) * rad, col, -a + Math.PI / 2); } };
    const windows = (cx, cz, w, d, y0, h) => {
      const rows = Math.max(1, Math.floor((h - 1.5) / 3.2));
      for (let k = 0; k < rows; k++) {
        const y = y0 + 2 + k * 3.2;
        for (let x = -w / 2 + 1.8; x <= w / 2 - 1.6; x += 2.5) box(0.9, 1.5, 0.25, cx + x, y, cz + d / 2 + 0.08, DK, 0, LW);
        for (let z = -d / 2 + 1.8; z <= d / 2 - 1.6; z += 2.5) box(0.25, 1.5, 0.9, cx - w / 2 - 0.08, y, cz + z, DK, 0, LW);
      }
    };
    const jharokha = (x, y, z, face) => {
      const ry = face ? Math.PI / 2 : 0, dx = face ? -0.75 : 0, dz = face ? 0 : 0.75;
      box(2.6, 1.9, 1.4, x + dx, y, z + dz, S3, ry);
      box(1.7, 1.1, 0.1, x + dx * 2 - (face ? 0.02 : 0), y + 0.1, z + dz * 2 + (face ? 0 : 0.02), DK, ry, LW);
      const roof = new THREE.CylinderGeometry(0.9, 0.9, 2.9, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2); roof.scale(1, 0.7, 1); if (face) roof.rotateY(Math.PI / 2); roof.translate(x + dx, y + 0.95, z + dz); put(roof, S1);
      put(new THREE.ConeGeometry(0.7, 0.9, 8).rotateX(Math.PI).translate(x + dx, y - 1.4, z + dz), S2);
    };
    const block = (cx, cz, w, d, y0, h, col, jh) => {
      box(w, h, d, cx, y0 + h / 2, cz, col);
      box(w + 0.6, 0.45, d + 0.6, cx, y0 + h + 0.22, cz, S3);
      const yt = y0 + h + 0.45, hw = w / 2, hd = d / 2;
      merlons(cx - hw, cz + hd, cx + hw, cz + hd, yt, col, 2.2); merlons(cx - hw, cz - hd, cx + hw, cz - hd, yt, col, 2.2);
      merlons(cx - hw, cz - hd, cx - hw, cz + hd, yt, col, 2.2); merlons(cx + hw, cz - hd, cx + hw, cz + hd, yt, col, 2.2);
      windows(cx, cz, w, d, y0, h);
      if (jh) { for (let x = -hw + 4; x <= hw - 4; x += 6.5) jharokha(cx + x, y0 + h * 0.62, cz + hd, 0); for (let z = -hd + 4; z <= hd - 4; z += 6.5) jharokha(cx - hw, y0 + h * 0.62, cz + z, 1); }
      return yt;
    };
    const hill = new THREE.CylinderGeometry(80, 124, 34, 56, 8);
    { const p = hill.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (Math.hypot(x, z) < 1) continue; const a = Math.atan2(z, x), n = 1 + 0.07 * Math.sin(a * 7) + 0.045 * Math.sin(a * 17 + y * 0.4) + 0.03 * Math.sin(a * 31 + y * 0.9) + (y < 15 ? 0.035 * Math.sin(y * 1.3 + a * 5) : 0); p.setX(i, x * n); p.setZ(i, z * n); } hill.computeVertexNormals(); hill.translate(0, 17, 0); }
    const ring = (rx, rz, n, y, wh, br, bh, col, crown) => {
      const P = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.12 * Math.sin(i * 2.3), q = 1 + 0.06 * Math.sin(i * 1.7); P.push([Math.cos(a) * rx * q, Math.sin(a) * rz * q]); }
      P.forEach(([x0, z0], i) => {
        const [x1, z1] = P[(i + 1) % n], len = Math.hypot(x1 - x0, z1 - z0), a = -Math.atan2(z1 - z0, x1 - x0);
        box(len, wh, 2.6, (x0 + x1) / 2, y + wh / 2, (z0 + z1) / 2, col, a);
        merlons(x0, z0, x1, z1, y + wh, col);
        cylA(br * 1.14, br, bh, x0, y, z0, S2, 16);
        cylA(br * 1.07, br * 1.07, 0.6, x0, y + bh, z0, S3, 16);
        ringMerlons(x0, z0, br * 0.95, y + bh + 0.6, 10, S2);
        if (crown && i % 3 === 0) chhatri(x0, y + bh + 0.6, z0, 0.9);
      });
    };
    ring(68, 50, 22, 34, 9, 4.6, 13, S1, false);
    ring(50, 36, 14, 34, 15, 4.0, 19, S1, true);
    let yt = block(-6, -10, 34, 20, 34, 15, S1, true);
    for (const [cx, cz] of [[-21, 0], [9, 0], [-21, -20], [9, -20]]) chhatri(cx, yt, cz, 1.1, IV);
    yt = block(-8, -12, 24, 14, yt, 10, S2, true);
    onion(2.2, -18, yt, -6, IV); onion(2.2, 2, yt, -6, IV);
    yt = block(-10, -13, 13, 9, yt, 7, S1, false);
    chhatri(-10, yt, -13, 1.4, IV);
    { const tb = block(22, 6, 10, 10, 34, 8, IV, false);
      const shik = new THREE.LatheGeometry([[5, 0], [4.8, 2], [4.3, 5], [3.5, 8], [2.6, 10.5], [1.6, 12.4], [0.8, 13.5], [0, 13.9]].map(([a, b]) => new THREE.Vector2(a, b)), 24), sp = shik.attributes.position;
      for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i), f = 1 + 0.09 * Math.cos(Math.atan2(z, x) * 8); sp.setX(i, x * f); sp.setZ(i, z * f); }
      shik.computeVertexNormals(); put(shik.translate(22, tb, 6), IV);
      put(new THREE.TorusGeometry(0.9, 0.38, 6, 14).rotateX(Math.PI / 2).translate(22, tb + 13.6, 6), S1); finial(22, tb + 13.9, 6, 1.6, S1);
      box(0.15, 6, 0.15, 22, tb + 16.5, 6, DK); box(3.2, 2, 0.05, 23.6, tb + 18.4, 6, new THREE.Color(0xf08a1c), 0, LF);
    }
    box(0.18, 7, 0.18, -10, yt + 7, -13, DK); box(3.6, 2.2, 0.05, -8.2, yt + 9.3, -13, new THREE.Color(0xc8202b), 0, LF);
    for (let i = 0, t = 0; i < 70 && t < 500; t++) {
      const a = R() * TAU, rd = Math.sqrt(R()) * 0.88, x = Math.cos(a) * 46 * rd, z = Math.sin(a) * 32 * rd;
      if (x > -25 && x < 13 && z > -22 && z < 2) continue; if (x > 15 && x < 29 && z > -1 && z < 13) continue;
      const w = rr(4, 8), d = rr(4, 7), hh = rr(4, 10), col = R() < 0.5 ? S1 : S2;
      box(w, hh, d, x, 34 + hh / 2, z, col); box(w + 0.3, 0.5, d + 0.3, x, 34 + hh + 0.25, z, S3);
      for (let xx = -w / 2 + 1.2; xx <= w / 2 - 1; xx += 2) box(0.8, 1.3, 0.25, x + xx, 34 + hh - 2, z + d / 2 + 0.08, DK, 0, LW);
      if (R() < 0.15) chhatri(x, 34 + hh + 0.5, z, 0.7);
      i++;
    }
    const fort = new THREE.Group();
    const parts = [[mergeColored([[hill, new THREE.Color(1, 0.95, 0.88)]]), triMat(rockTex(), 1 / 22, { vertexColors: true })], [mergeColored(L), triMat(sandstoneTex(), 1 / 16, { vertexColors: true })], [mergeColored(LW), std0({ vertexColors: true, roughness: 1 })], [mergeColored(LF), std0({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 })]];
    parts.forEach(([g, m]) => { const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; fort.add(mesh); });
    const fx = 380, fz = -560; fort.position.set(fx, groundH(fx, fz) - 8, fz); scene.add(fort);
  }

  // ---------- materials ----------
  const furT = furTex();
  const std = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.85, envMapIntensity: 0.55 }, o));
  const PALS = ['#c8202b', '#ee7a1c', '#f2c12e', '#1d8f4e', '#2753b3', '#e04a82', '#f3ede2', '#14837f'];
  const M = {
    fur: std({ map: furT, bumpMap: furT, bumpScale: 2.4, roughness: 0.96, envMapIntensity: 0.4 }),
    pad: std({ color: 0x5d4632, roughness: 1 }), eye: std({ color: 0x0d0907, roughness: 0.15 }), dark: std({ color: 0x3b2c22, roughness: 0.95 }),
    skin: (() => { const t = skinTex(); return std({ map: t, bumpMap: t, bumpScale: 0.6, roughness: 0.55, envMapIntensity: 0.5 }); })(), hair: std({ color: 0x231c17, roughness: 0.7 }),
    cotton: (() => { const t = cottonTex('#f2ede3'); return std({ map: t, bumpMap: t, bumpScale: 1.6, roughness: 0.93, side: THREE.DoubleSide }); })(),
    jutti: std({ color: 0x5b3119, roughness: 0.5 }), wood: std({ color: 0x6a4224, roughness: 0.75 }),
    band: std({ color: 0xb8141f, roughness: 0.75 }), black: std({ color: 0x241612, roughness: 0.8 }),
    gold: std({ color: 0xd1a845, metalness: 0.85, roughness: 0.3, envMapIntensity: 1 }), silver: std({ color: 0xd6d9dc, metalness: 0.9, roughness: 0.25, envMapIntensity: 1 }),
    bead: std({ color: 0xf5efe3, roughness: 0.35 }), pom: std({ color: 0xffffff, roughness: 1, bumpMap: furT, bumpScale: 2 }), thread: std({ color: 0xffffff, roughness: 1 }),
    neck: std({ map: beadTex([
      { t: 0, a: '#c8202b', b: '#f2c12e' }, { t: 1, a: '#1d8f4e', b: '#f3ede2', c: '#c8202b' }, { t: 3, a: '#2753b3', b: '#ee7a1c', c: '#f3ede2' },
      { t: 2, a: '#e04a82', b: '#1d8f4e', c: '#f2c12e' }, { t: 0, a: '#f3ede2', b: '#2753b3' }, { t: 1, a: '#ee7a1c', b: '#c8202b', c: '#f2c12e' },
    ]), roughness: 0.6 }),
    blankets: [
      std({ map: blanketTex('#8e1420', '#f2a81d', '#1d8f4e', '#e8521c'), side: THREE.DoubleSide }),
      std({ map: blanketTex('#163f7a', '#f2c12e', '#d8336b', '#c8202b'), side: THREE.DoubleSide }),
      std({ map: blanketTex('#145c42', '#ee7a1c', '#f3ede2', '#8e1420'), side: THREE.DoubleSide }),
    ],
    quilts: [std({ map: quiltTex(['#c8202b', '#1d8f4e', '#f2c12e', '#2753b3', '#e04a82', '#ee7a1c']) }), std({ map: quiltTex(['#8e1420', '#f2a81d', '#14837f', '#f3ede2', '#163f7a']) })],
    jute: std({ map: juteTex(), roughness: 1 }),
    rope: std({ map: ropeTex(['#c8202b', '#ee7a1c', '#f2c12e', '#c8202b', '#f3ede2']), roughness: 0.9 }),
  };
  M.rope.map.repeat.set(24, 1);
  const turbans = {
    white: std({ map: turbanTex('#f5f1e9'), roughness: 0.9, side: THREE.DoubleSide }),
    saffron: std({ map: turbanTex('#f08a1c', ['#f6b42a', '#e0461f', '#f08a1c', '#fbd36a']), roughness: 0.9, side: THREE.DoubleSide }),
    pink: std({ map: turbanTex('#d8336b', ['#f2c12e', '#d8336b', '#8a1f6a', '#f07aa2']), roughness: 0.9, side: THREE.DoubleSide }),
    red: std({ map: turbanTex('#c41e2a', ['#f2c12e', '#c41e2a', '#7e0f18']), roughness: 0.9, side: THREE.DoubleSide }),
  };

  // tourist wardrobe
  const cottonW = cottonTex('#ffffff'), cloth = {}, hairs = {};
  const clothM = (hex) => cloth[hex] || (cloth[hex] = std({ map: cottonW, bumpMap: cottonW, bumpScale: 1.2, color: hex, roughness: 0.92, side: THREE.DoubleSide }));
  const hairOf = (hex) => hairs[hex] || (hairs[hex] = std({ color: hex, roughness: 0.7 }));
  const skinM = (base) => { const t = skinTex(base); return std({ map: t, bumpMap: t, bumpScale: 0.6, roughness: 0.55, envMapIntensity: 0.5 }); };
  const SKINS = { light: skinM('#e9b994'), mid: skinM('#c48a62') };

  // ---------- instanced trims ----------
  const pomGeo = (() => { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), s = 1 + 0.14 * Math.sin(x * 13 + y * 7) * Math.cos(z * 11 + y * 5); p.setXYZ(i, x * s, y * s, z * s); } g.computeVertexNormals(); return g; })();
  const beadGeo = new THREE.SphereGeometry(1, 8, 6), bellGeo = new THREE.SphereGeometry(1, 10, 8);
  const thrGeo = new THREE.CylinderGeometry(0.004, 0.004, 1, 4); thrGeo.translate(0, -0.5, 0);
  function inst(parent, geo, mat, list, shadow = true) {
    if (!list.length) return;
    const m = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((p, i) => { mtx.compose(pv.set(p[0], p[1], p[2]), qI, p.length > 5 ? sv.set(1, p[3], 1) : sv.setScalar(p[3])); m.setMatrixAt(i, mtx); if (p[4]) m.setColorAt(i, cc.set(p[4])); });
    m.castShadow = shadow; parent.add(m); return m;
  }
  const hang = (pts, poms, x, y, z, len, r, col) => { pts.push([x, y, z, len, '#e8d9c0', 1]); poms.push([x, y - len - r * 0.7, z, r, col]); };

  // ---------- camel geometry (shared) ----------
  const NECK = new THREE.CatmullRomCurve3([v3(0, -0.06, -0.08), v3(0, -0.01, 0.28), v3(0, 0.12, 0.6), v3(0, 0.38, 0.86), v3(0, 0.62, 0.97)]);
  const neckR = (t) => lerp(0.25, 0.112, Math.pow(t, 0.62));
  const neckFr = NECK.computeFrenetFrames(40, false);
  const neckPt = (t, ang, off, out) => { const i = Math.round(t * 40); NECK.getPointAt(t, out); const r = neckR(t) + off; return out.addScaledVector(neckFr.normals[i], Math.cos(ang) * r).addScaledVector(neckFr.binormals[i], Math.sin(ang) * r * 1.18); };
  const CG = {
    body: paramGeo((u, v, o) => bodyPt(lerp(-Math.PI, Math.PI, u), v, o), 56, 44, 3, 3),
    neck: taperTube(NECK, neckR, 40, 20, 1, 1.18, 2, 1.6),
    head: taperTube([v3(0, 0.62, 0.9), v3(0, 0.69, 1.05), v3(0, 0.645, 1.25), v3(0, 0.565, 1.42)], (t) => lerp(0.122, 0.072, t) + 0.022 * Math.sin(Math.PI * Math.min(1, t * 1.7)), 20, 16, 1, 1.1),
    poll: superEll(0.12, 0.13, 0.12, 1, 16), muzzle: superEll(0.07, 0.075, 0.08, 1, 14), lip: superEll(0.058, 0.032, 0.08, 1, 12), ulip: superEll(0.04, 0.04, 0.045, 1, 10),
    eye: superEll(0.026, 0.026, 0.026, 1, 10), lid: superEll(0.034, 0.016, 0.045, 1, 10), nostril: superEll(0.012, 0.008, 0.016, 1, 8),
    ear: new THREE.ConeGeometry(0.032, 0.085, 8),
    fUpper: taperTube([v3(0, 0.12, 0.02), v3(0, -0.25, 0), v3(0, -0.62, 0)], (t) => lerp(0.13, 0.068, Math.pow(t, 0.7)), 10, 14),
    hUpper: taperTube([v3(0, 0.14, 0.05), v3(0, -0.3, -0.02), v3(0, -0.66, 0)], (t) => lerp(0.17, 0.07, Math.pow(t, 0.6)), 10, 14),
    fLower: taperTube([v3(0, 0.02, 0), v3(0, -0.3, 0.01), v3(0, -0.62, 0)], (t) => lerp(0.058, 0.045, t) + 0.012 * Math.exp(-(((t - 0.93) / 0.06) ** 2)), 10, 12),
    hLower: taperTube([v3(0, 0.02, 0), v3(0, -0.32, -0.01), v3(0, -0.64, 0)], (t) => lerp(0.06, 0.045, t) + 0.012 * Math.exp(-(((t - 0.93) / 0.06) ** 2)), 10, 12),
    joint: superEll(0.07, 0.075, 0.075, 1, 12),
    pad: (() => { const g = superEll(0.1, 0.042, 0.13, 0.7, 16); g.translate(0, -0.038, 0.03); return g; })(),
    tail: taperTube([v3(0, 0, 0), v3(0, -0.15, -0.08), v3(0, -0.42, -0.1), v3(0, -0.62, -0.07)], (t) => lerp(0.04, 0.022, t), 12, 8),
    tuft: superEll(0.035, 0.09, 0.035, 1, 10),
    blanket: paramGeo(drapePt, 64, 26),
    shell: paramGeo((u, v, o) => bodyPt(lerp(-1.05, 1.05, u), lerp(0.33, 0.6, v), o, 0.06), 24, 12),
    seat: superEll(0.27, 0.085, 0.3, 0.32, 20), seat2: superEll(0.21, 0.06, 0.23, 0.35, 18),
    post: new THREE.CylinderGeometry(0.025, 0.03, 0.24, 10), knob: superEll(0.045, 0.045, 0.045, 1, 10),
    ring: new THREE.TorusGeometry(1, 0.12, 6, 22),
    sack: superEll(0.2, 0.27, 0.25, 0.55, 18), roll: new THREE.CylinderGeometry(0.12, 0.12, 0.92, 16, 1),
  };
  const HT = bodyPt(0, 0.46, new THREE.Vector3());
  const SEAT_Y = HT.y + 0.06, SEAT_TOP = HT.y + 0.08;

  function makeCamel(o) {
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    const fur = M.fur.clone(); fur.color.set(o.tint || '#ffffff');
    const hero = o.decor === 'hero', rider = o.decor === 'rider', cargo = o.decor === 'cargo';
    const add = (par, geo, mat, x = 0, y = 0, z = 0, sh = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = sh; par.add(m); return m; };
    add(body, CG.body, fur).receiveShadow = true;
    // neck + head
    const neck = new THREE.Group(); neck.position.set(0, 1.6, 0.6); body.add(neck);
    add(neck, CG.neck, hero ? M.neck : fur);
    add(neck, CG.head, fur); add(neck, CG.poll, fur, 0, 0.64, 0.92); add(neck, CG.muzzle, fur, 0, 0.56, 1.43);
    add(neck, CG.lip, fur, 0, 0.5, 1.4, false);
    for (const s of [-1, 1]) {
      add(neck, CG.ulip, fur, s * 0.026, 0.54, 1.47, false); add(neck, CG.nostril, M.dark, s * 0.032, 0.59, 1.49, false);
      add(neck, CG.eye, M.eye, s * 0.104, 0.7, 1.12, false); add(neck, CG.lid, fur, s * 0.1, 0.727, 1.12, false);
      const ear = add(neck, CG.ear, fur, s * 0.075, 0.79, 0.97, false); ear.rotation.set(-0.7, 0, -s * 0.5);
    }
    const muzzle = new THREE.Object3D(); muzzle.position.set(0, 0.52, 1.47); neck.add(muzzle);
    // halter
    const hb = add(neck, CG.ring, hero ? M.band : M.black, 0, 0.6, 1.33, false); hb.rotation.x = 0.35; hb.scale.set(0.088, 0.082, 0.088);
    const pb = add(neck, CG.ring, hero ? M.band : M.black, 0, 0.67, 1.0, false); pb.rotation.x = -0.4; pb.scale.set(0.13, 0.135, 0.13);
    const nPoms = [], nThr = [];
    if (hero || rider) {
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; pv.set(Math.cos(a) * 0.095, Math.sin(a) * 0.09, 0).applyAxisAngle(sv.set(1, 0, 0), 0.35); nPoms.push([pv.x, 0.6 + pv.y, 1.33 + pv.z, 0.022, PALS[k % PALS.length]]); }
      if (hero) {
        for (let k = 0; k < 7; k++) nPoms.push([rr(-0.05, 0.05), 0.82 + rr(0, 0.08), 0.98 + rr(-0.05, 0.05), rr(0.03, 0.045), PALS[k % PALS.length]]);
        const tp = new THREE.Vector3();
        for (const t of [0.12, 0.3, 0.48, 0.66, 0.84]) for (let k = 0; k < 10; k++) { neckPt(t, k / 10 * TAU, 0.012, tp); nPoms.push([tp.x, tp.y, tp.z, 0.026, k % 2 ? '#f3ede2' : '#c8202b']); }
        for (const t of [0.22, 0.42, 0.62, 0.8]) { neckPt(t, -Math.PI / 2, 0.0, tp); const ang = Math.PI * 1.5; neckPt(t, ang, 0, tp); hang(nThr, nPoms, tp.x, tp.y - 0.02, tp.z, 0.16, 0.04, t > 0.5 ? '#c8202b' : '#ee7a1c'); }
        for (const s of [-1, 1]) hang(nThr, nPoms, s * 0.08, 0.5, 1.3, 0.12, 0.03, '#f2c12e');
      } else {
        const tp = new THREE.Vector3();
        for (const t of [0.2, 0.55]) for (let k = 0; k < 8; k++) { neckPt(t, k / 8 * TAU, 0.01, tp); nPoms.push([tp.x, tp.y, tp.z, 0.024, PALS[(k + (t > 0.3 ? 3 : 0)) % PALS.length]]); }
      }
    }
    inst(neck, pomGeo, M.pom, nPoms); inst(neck, thrGeo, M.thread, nThr, false);
    // blanket + saddle
    const bPoms = [], bThr = [], beads = [];
    if (!o.bare) {
      add(body, CG.blanket, M.blankets[o.blanket || 0]).receiveShadow = true;
      for (const u of [0, 1]) for (let k = 0; k <= 22; k++) { drapePt(u, k / 22, pv); hang(bThr, bPoms, pv.x + (u ? 0.006 : -0.006), pv.y, pv.z, 0.06, 0.026, PALS[(k + u * 3) % PALS.length]); }
    }
    if (hero) {
      const loop = (s, a0, a1, ta, tb, n, col) => {
        for (let k = 0; k <= n; k++) { const t = lerp(ta, tb, k / n), a = s * (a0 + (a1 - a0) * Math.sin(Math.PI * k / n)); drapePt((a + DA) / (2 * DA), (t - DT0) / (DT1 - DT0), pv); beads.push([pv.x + s * 0.016, pv.y, pv.z, 0.012]); }
        const tm = (ta + tb) / 2; drapePt((s * a1 + DA) / (2 * DA), (tm - DT0) / (DT1 - DT0), pv); hang(bThr, bPoms, pv.x + s * 0.02, pv.y, pv.z, 0.05, 0.034, col);
      };
      for (const s of [-1, 1]) {
        [[0.26, 0.42], [0.42, 0.58], [0.58, 0.74]].forEach(([a, b], i) => loop(s, 1.0, 1.55, a, b, 24, ['#c8202b', '#f2c12e', '#c8202b'][i]));
        [[0.25, 0.5], [0.5, 0.75]].forEach(([a, b]) => loop(s, 1.45, 2.02, a, b, 30, '#1d8f4e'));
      }
    }
    if (!o.bare) {
      add(body, CG.shell, M.quilts[o.quilt || 0]);
      for (const [x, z] of [[-0.3, -0.24], [0.3, -0.24], [-0.3, 0.24], [0.3, 0.24]]) for (let k = 0; k < (hero ? 3 : 2); k++) hang(bThr, bPoms, x + rr(-0.03, 0.03), HT.y - 0.06, HT.z + z + rr(-0.03, 0.03), rr(0.06, 0.16), 0.03, PALS[(k * 3 + (x > 0 ? 1 : 0)) % PALS.length]);
    }
    if (cargo) {
      for (const s of [-1, 1]) { const sk = add(body, CG.sack, M.jute, s * 0.47, 1.42, -0.08); sk.rotation.z = s * 0.12; }
    }
    inst(body, pomGeo, M.pom, bPoms); inst(body, thrGeo, M.thread, bThr, false); inst(body, beadGeo, M.bead, beads, false);
    const tieBack = new THREE.Object3D(); tieBack.position.set(0, SEAT_Y - 0.05, HT.z - 0.36); body.add(tieBack);
    // tail
    const tail = new THREE.Group(); tail.position.set(0, 1.5, -0.9); body.add(tail);
    add(tail, CG.tail, fur); add(tail, CG.tuft, M.dark, 0, -0.66, -0.07);
    // legs
    const legs = [];
    for (const [x, y, z, front, side, ofs] of [[0.16, 1.32, 0.58, 1, 1, 0], [0.17, 1.38, -0.6, 0, 1, 0.06], [-0.16, 1.32, 0.58, 1, -1, 0.5], [-0.17, 1.38, -0.6, 0, -1, 0.56]]) {
      const hip = new THREE.Group(); hip.position.set(x, y, z); body.add(hip);
      add(hip, front ? CG.fUpper : CG.hUpper, fur);
      const knee = new THREE.Group(); knee.position.y = front ? -0.62 : -0.66; hip.add(knee);
      add(knee, CG.joint, fur); add(knee, front ? CG.fLower : CG.hLower, fur);
      const foot = new THREE.Group(); foot.position.y = front ? -0.62 : -0.64; knee.add(foot);
      add(foot, CG.pad, M.pad);
      const kp = [], kb = [], kt = [];
      if (hero || rider) {
        const b1 = add(knee, CG.ring, hero ? M.band : M.black, 0, -0.08, 0, false); b1.rotation.x = Math.PI / 2; b1.scale.set(0.064, 0.064, 0.12);
        const b2 = add(knee, CG.ring, M.black, 0, front ? -0.52 : -0.54, 0, false); b2.rotation.x = Math.PI / 2; b2.scale.set(0.052, 0.052, 0.1);
        if (hero) for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; kb.push([Math.cos(a) * 0.072, -0.1, Math.sin(a) * 0.072, 0.012]); kb.push([Math.cos(a + 0.4) * 0.06, front ? -0.55 : -0.57, Math.sin(a + 0.4) * 0.06, 0.011]); if (k % 2 === 0) hang(kt, kp, Math.cos(a) * 0.07, -0.12, Math.sin(a) * 0.07, 0.05, 0.022, PALS[(k / 2 + (front ? 0 : 2)) % PALS.length]); }
      }
      inst(knee, bellGeo, M.gold, kb, false); inst(knee, pomGeo, M.pom, kp); inst(knee, thrGeo, M.thread, kt, false);
      legs.push({ hip, knee, foot, L: y, ofs, prevP: 0 });
    }
    return { root, body, neck, tail, legs, muzzle, tieBack, kind: 'camel', A: 0.3, K: 0.85, duty: 0.62, T: (2 * 1.35 * Math.sin(0.3)) / 0.62 };
  }

  // ---------- people ----------
  const HG = {
    thigh: taperTube([v3(0, 0.02, 0), v3(0, -0.22, 0.005), v3(0, -0.44, 0)], (t) => lerp(0.085, 0.064, t), 6, 12),
    shin: taperTube([v3(0, 0, 0), v3(0, -0.21, -0.005), v3(0, -0.42, 0)], (t) => lerp(0.062, 0.046, t), 6, 12),
    knee: superEll(0.064, 0.064, 0.064, 1, 12),
    jutti: (() => { const g = superEll(0.048, 0.034, 0.12, 0.8, 16); g.translate(0, -0.025, 0.04); return g; })(),
    toe: (() => { const g = new THREE.ConeGeometry(0.02, 0.07, 8); g.rotateX(0.97); g.translate(0, -0.005, 0.165); return g; })(),
    kurta: (() => { const g = new THREE.LatheGeometry([[0.25, 0.47], [0.235, 0.56], [0.2, 0.75], [0.18, 0.92], [0.172, 1.05], [0.185, 1.2], [0.2, 1.32], [0.205, 1.39], [0.17, 1.45], [0.1, 1.5], [0.055, 1.53]].map(([r, y]) => new THREE.Vector2(r, y)), 28); g.scale(1, 1, 0.7); return g; })(),
    kurtaSeat: (() => { const g = new THREE.LatheGeometry([[0.21, 0.84], [0.19, 0.92], [0.175, 1.05], [0.185, 1.2], [0.2, 1.32], [0.205, 1.39], [0.17, 1.45], [0.1, 1.5], [0.055, 1.53]].map(([r, y]) => new THREE.Vector2(r, y)), 28); g.scale(1, 1, 0.7); return g; })(),
    upper: taperTube([v3(0, 0, 0), v3(0, -0.15, 0.005), v3(0, -0.3, 0)], (t) => lerp(0.062, 0.05, t), 6, 10),
    fore: taperTube([v3(0, 0, 0), v3(0, -0.13, 0), v3(0, -0.26, 0)], (t) => lerp(0.05, 0.04, t), 6, 10),
    hand: (() => { const g = superEll(0.028, 0.07, 0.045, 0.9, 12); g.translate(0, -0.06, 0); return g; })(),
    neck: new THREE.CylinderGeometry(0.045, 0.05, 0.14, 12),
    head: superEll(0.092, 0.112, 0.1, 1, 24), jaw: superEll(0.075, 0.05, 0.075, 1, 16),
    nose: (() => { const g = new THREE.ConeGeometry(0.018, 0.05, 8); g.rotateX(Math.PI / 2 + 0.3); return g; })(), tip: superEll(0.017, 0.016, 0.016, 1, 8),
    ear: superEll(0.016, 0.03, 0.012, 1, 8), eye: superEll(0.011, 0.011, 0.008, 1, 8), brow: new THREE.BoxGeometry(0.034, 0.008, 0.012),
    must: [1, -1].map((s) => taperTube([v3(s * 0.004, 1.628, 0.104), v3(s * 0.035, 1.622, 0.099), v3(s * 0.07, 1.633, 0.076), v3(s * 0.094, 1.662, 0.05)], (t) => lerp(0.011, 0.003, t), 10, 6)),
    turban: (() => { const g = new THREE.LatheGeometry([[0.101, 1.66], [0.118, 1.69], [0.13, 1.73], [0.136, 1.77], [0.128, 1.805], [0.105, 1.83], [0.06, 1.845], [0.0, 1.85]].map(([r, y]) => new THREE.Vector2(r, y)), 28); g.scale(1, 1, 1.08); return g; })(),
    wrap: new THREE.TorusGeometry(0.128, 0.021, 8, 32), tailCloth: new THREE.BoxGeometry(0.08, 0.32, 0.012),
    stick: (() => { const g = new THREE.CylinderGeometry(0.013, 0.016, 1.3, 8); g.translate(0, -0.5, 0); return g; })(),
    coil: new THREE.TorusGeometry(0.07, 0.009, 6, 20),
    hairCap: new THREE.SphereGeometry(1, 20, 10, 0, TAU, 0, Math.PI * 0.44).scale(0.1, 0.112, 0.108),
    brim: new THREE.CylinderGeometry(0.2, 0.21, 0.012, 28), crown: new THREE.CylinderGeometry(0.092, 0.106, 0.1, 22), hband: new THREE.CylinderGeometry(0.108, 0.108, 0.026, 22),
    capDome: new THREE.SphereGeometry(1, 18, 8, 0, TAU, 0, Math.PI / 2).scale(0.104, 0.09, 0.112), bill: new THREE.BoxGeometry(0.15, 0.012, 0.11),
    camBody: new THREE.BoxGeometry(0.12, 0.075, 0.055), camLens: new THREE.CylinderGeometry(0.028, 0.03, 0.06, 14).rotateX(Math.PI / 2), strap: new THREE.TorusGeometry(0.13, 0.006, 4, 24),
  };
  function makeHuman(o) {
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    const add = (par, geo, mat, x = 0, y = 0, z = 0, sh = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = sh; par.add(m); return m; };
    const T = o.tourist, sk = T && T.skin ? SKINS[T.skin] : M.skin, hairM = T ? hairOf(T.hair || '#3b2a1e') : M.hair;
    const top = T ? clothM(T.shirt) : M.cotton, low = T ? clothM(T.pants) : M.cotton, fore = T ? sk : M.cotton, shoe = T ? clothM('#f1ede4') : M.jutti;
    add(body, o.seated || T ? HG.kurtaSeat : HG.kurta, top);
    add(body, HG.neck, sk, 0, 1.56, 0); add(body, HG.head, sk, 0, 1.665, 0); add(body, HG.jaw, sk, 0, 1.6, 0.02, false);
    add(body, HG.nose, sk, 0, 1.655, 0.1, false); add(body, HG.tip, sk, 0, 1.638, 0.113, false);
    for (const s of [-1, 1]) { add(body, HG.ear, sk, s * 0.094, 1.665, 0, false); add(body, HG.eye, M.eye, s * 0.034, 1.683, 0.09, false); add(body, HG.brow, hairM, s * 0.036, 1.704, 0.092, false); }
    if (!T) {
      HG.must.forEach((g) => add(body, g, o.grey ? std({ color: 0xd8d2c8, roughness: 0.8 }) : M.hair, 0, 0, 0, false));
      const tm = turbans[o.turban || 'white'];
      const tb = add(body, HG.turban, tm, 0, 0, -0.008); tb.rotation.x = -0.08;
      [[1.705, 0.28], [1.745, -0.22], [1.78, 0.12]].forEach(([y, a]) => { const w = add(body, HG.wrap, tm, 0, y, -0.008); w.rotation.x = Math.PI / 2 + a; w.scale.set(1, 1.08, 1); });
      if (o.turban !== 'white') { const tc = add(body, HG.tailCloth, tm, 0.03, 1.6, -0.14); tc.rotation.set(0.2, 0, 0.08); }
    } else {
      const hc = add(body, HG.hairCap, hairM, 0, 1.668, -0.012, false); hc.rotation.x = -0.3;
      if (T.hat === 'sun') { const hm = clothM(T.hatCol || '#efe2c4'); add(body, HG.brim, hm, 0, 1.765, -0.005); add(body, HG.crown, hm, 0, 1.815, -0.005); add(body, HG.hband, M.black, 0, 1.785, -0.005, false); }
      else if (T.hat === 'cap') { const cm = clothM(T.hatCol || '#2753b3'); add(body, HG.capDome, cm, 0, 1.718, -0.008); const b = add(body, HG.bill, cm, 0, 1.722, 0.13); b.rotation.x = 0.12; }
      if (T.cam) {
        const cb = new THREE.Group(); body.add(cb); add(cb, HG.camBody, M.black, 0, 0, 0, false); add(cb, HG.camLens, M.black, 0, 0, 0.05, false);
        if (T.cam === 'photo') cb.position.set(0, 1.64, 0.2);
        else { cb.position.set(0, 1.28, 0.2); const sp = add(body, HG.strap, M.black, 0, 1.42, 0.07, false); sp.rotation.x = Math.PI / 2 + 0.5; sp.scale.set(1, 1.3, 1); }
      }
    }
    const legs = [];
    for (const [s, ofs] of [[1, 0], [-1, 0.5]]) {
      const hip = new THREE.Group(); hip.position.set(s * 0.09, 0.92, 0); body.add(hip);
      add(hip, HG.thigh, low);
      const knee = new THREE.Group(); knee.position.y = -0.44; hip.add(knee); add(knee, HG.knee, low, 0, 0, 0, false); add(knee, HG.shin, low);
      const foot = new THREE.Group(); foot.position.y = -0.44; knee.add(foot); add(foot, HG.jutti, shoe); if (!T) add(foot, HG.toe, M.jutti, 0, 0, 0, false);
      if (o.seated) { hip.rotation.set(-1.45, 0, s * 0.62); knee.rotation.x = 1.35; foot.rotation.x = 0.1; }
      legs.push({ hip, knee, foot, L: 0.92, ofs, prevP: 0, s });
    }
    const arms = [];
    for (const s of [1, -1]) {
      const sh = new THREE.Group(); sh.position.set(s * 0.205, 1.4, 0); body.add(sh); sh.rotation.z = s * 0.1;
      add(sh, HG.upper, top);
      const el = new THREE.Group(); el.position.y = -0.3; sh.add(el); add(el, HG.fore, fore);
      const hand = new THREE.Group(); hand.position.y = -0.27; el.add(hand); add(hand, HG.hand, sk);
      const tip = new THREE.Object3D(); tip.position.set(0, -0.08, 0.02); hand.add(tip);
      arms.push({ sh, el, hand, tip, s });
    }
    if (o.seated) arms.forEach((a) => { a.sh.rotation.set(-0.6, 0, a.s * 0.18); a.el.rotation.x = -0.75; });
    if (T && T.cam === 'photo') arms.forEach((a) => { a.fixed = true; a.sh.rotation.set(-1.2, 0, -a.s * 0.42); a.el.rotation.set(-2.0, 0, 0); });
    if (o.rope) { const a = arms[0]; a.fixed = true; a.sh.rotation.set(0.55, 0, 0.25); a.el.rotation.x = -0.35; const c = add(a.hand, HG.coil, M.rope, 0, -0.1, 0.02, false); c.rotation.y = Math.PI / 2; }
    if (o.stick) { const st = add(arms[1].hand, HG.stick, M.wood, 0, -0.05, 0); st.rotation.x = 0.55; }
    return { root, body, legs, arms, ropeHand: arms[0].tip, kind: 'man', A: 0.36, K: 1.0, duty: 0.62, T: (2 * 0.92 * Math.sin(0.36)) / 0.62, seated: o.seated };
  }

  // ---------- caravan ----------
  const V = 1.0;
  const W = [];
  const addW = (m, off, ph, lat = 0) => { m.off = off; m.ph = ph; m.lat = lat; scene.add(m.root); W.push(m); return m; };
  const man0 = addW(makeHuman({ turban: 'white', rope: 1, stick: 1 }), 0, 0);
  const c1 = addW(makeCamel({ decor: 'hero', blanket: 0, quilt: 0 }), 4.2, 0.3);
  const c2 = addW(makeCamel({ decor: 'rider', blanket: 1, quilt: 1, tint: '#e6cfb2' }), 8.3, 0.62);
  const c3 = addW(makeCamel({ decor: 'rider', blanket: 2, quilt: 0, tint: '#f3e4cf' }), 12.4, 0.12);
  const man4 = addW(makeHuman({ turban: 'red', rope: 1, grey: 1 }), 30, 0.5);
  const c5 = addW(makeCamel({ decor: 'rider', blanket: 2, quilt: 1, tint: '#d6b994' }), 34.2, 0.8);
  const c6 = addW(makeCamel({ decor: 'rider', blanket: 1, quilt: 1, tint: '#ecd6b8' }), 38.3, 0.45);
  const man7 = addW(makeHuman({ turban: 'saffron', rope: 1, stick: 1 }), 52, 0.25);
  const c8 = addW(makeCamel({ decor: 'rider', blanket: 0, quilt: 1, tint: '#e9d3b4' }), 56.2, 0.7);
  const c9 = addW(makeCamel({ decor: 'rider', blanket: 2, quilt: 0, tint: '#dcc09c' }), 60.3, 0.05);
  const c10 = addW(makeCamel({ decor: 'cargo', blanket: 1, quilt: 1, tint: '#f0dcc2' }), 64.4, 0.4);
  // companions walking abreast of the caravan, scattered across the wider trail
  const CR = H.rng(5150), cr = (a, b) => a + (b - a) * CR();
  addW(makeHuman({ turban: 'pink', stick: 1 }), 6.2 + cr(-0.6, 0.6), CR(), 1.45);
  const mB = addW(makeHuman({ turban: 'white', rope: 1 }), 15.5 + cr(-1, 1), CR(), -1.35);
  const cA = addW(makeCamel({ decor: 'rider', blanket: 0, quilt: 1, tint: '#e3c9a6' }), mB.off + 4.2, CR(), -1.35);
  const tA = addW(makeHuman({ tourist: { shirt: '#ffffff', pants: '#3a4252', hat: 'sun', hatCol: '#efe2c4', skin: 'light', hair: '#5a3a22', cam: 'photo' } }), 24 + cr(-1.5, 1.5), CR(), 1.5);
  addW(makeHuman({ tourist: { shirt: '#e04a82', pants: '#efe6d6', hat: 'cap', hatCol: '#f3ede2', skin: 'mid', hair: '#1c1410', cam: 'hang' } }), tA.off + cr(1.2, 2), CR(), 0.75);
  const mC = addW(makeHuman({ turban: 'saffron', rope: 1, grey: 1 }), 43 + cr(-1, 1), CR(), 1.4);
  const cB = addW(makeCamel({ decor: 'cargo', blanket: 2, quilt: 0, tint: '#d9bc96' }), mC.off + 4.2, CR(), 1.4);
  const cC = addW(makeCamel({ decor: 'rider', blanket: 1, quilt: 0, tint: '#f0dcc2' }), 49 + cr(-1, 1), CR(), -1.3);
  addW(makeHuman({ tourist: { shirt: '#86c2ae', pants: '#c9b48e', hat: 'sun', skin: 'mid', hair: '#2a1c14' } }), 70 + cr(-1, 1), CR(), -1.2);
  const riders = [];
  for (const [c, ro] of [
    [c2, { turban: 'saffron' }], [c5, { turban: 'pink' }],
    [c3, { tourist: { shirt: '#ff6a3d', pants: '#efe6d6', hat: 'sun', skin: 'light', hair: '#a8743c', cam: 'hang' } }],
    [c6, { tourist: { shirt: '#2f6fd0', pants: '#3a4252', hat: 'cap', hatCol: '#f3ede2', skin: 'mid', hair: '#1c1410', cam: 'hang' } }],
    [c8, { tourist: { shirt: '#ffffff', pants: '#c9b48e', hat: 'sun', hatCol: '#e9cf8a', skin: 'light', hair: '#5a3a22' } }],
    [c9, { tourist: { shirt: '#f2c12e', pants: '#2b3a55', hat: 'cap', hatCol: '#c8202b', skin: 'mid', hair: '#2a1c14', cam: 'hang' } }],
    [cA, { tourist: { shirt: '#2f6fd0', pants: '#efe6d6', hat: 'sun', skin: 'light', hair: '#a8743c', cam: 'hang' } }], [cC, { turban: 'red' }],
  ]) { const rd = makeHuman(Object.assign({ seated: true }, ro)); rd.root.position.set(0, SEAT_TOP - 0.92, HT.z - 0.02); c.body.add(rd.root); riders.push(rd); }

  const ropes = [];
  function addRope(a, b, sag, r) { const m = new THREE.Mesh(new THREE.BufferGeometry(), M.rope); m.castShadow = true; m.frustumCulled = false; scene.add(m); ropes.push({ m, a, b, sag, r }); }
  addRope(man0.ropeHand, c1.muzzle, 0.42, 0.011); addRope(c2.muzzle, c1.tieBack, 0.3, 0.009); addRope(c3.muzzle, c2.tieBack, 0.3, 0.009);
  addRope(man4.ropeHand, c5.muzzle, 0.36, 0.01); addRope(c6.muzzle, c5.tieBack, 0.3, 0.009);
  addRope(man7.ropeHand, c8.muzzle, 0.42, 0.011); addRope(c9.muzzle, c8.tieBack, 0.3, 0.009); addRope(c10.muzzle, c9.tieBack, 0.3, 0.009);
  addRope(mB.ropeHand, cA.muzzle, 0.42, 0.011); addRope(mC.ropeHand, cB.muzzle, 0.42, 0.011);
  const RA = new THREE.Vector3(), RB = new THREE.Vector3();
  function updateRopes() {
    for (const rp of ropes) {
      rp.a.getWorldPosition(RA); rp.b.getWorldPosition(RB);
      const len = RA.distanceTo(RB), pts = [];
      for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector3().lerpVectors(RA, RB, t).add(sv.set(0, -Math.sin(Math.PI * t) * rp.sag * Math.min(1.4, len / 2), 0))); }
      rp.m.geometry.dispose(); rp.m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, rp.r, 5);
    }
  }

  // ---------- painted huts, resting camels & tourists ----------
  const huts = [];
  {
    const hutAt = (x, z, s) => {
      if (Math.abs(z - zp(x)) < 9 || !free(x, z, s * 1.45)) return false;
      claim(x, z, s * 1.45); huts.push([x, z, s, (z < zp(x) ? 0 : Math.PI) + rr(-0.5, 0.5)]); return true;
    };
    [[72, -14], [80, -40], [96, -42], [110, -34], [116, -12], [78, 16], [88, 20], [100, 14]].forEach(([x, dz]) => hutAt(x, zp(x) + dz, rr(1.2, 1.5)));
    for (let v = 0, vx = -40; vx > -1000; vx -= 120, v++) {
      const side = v % 2 ? 1 : -1;
      for (let i = 0, t = 0; i < 4 + (v % 3) && t < 60; t++) { const x = vx + rr(-16, 16); if (hutAt(x, zp(x) + side * rr(14, 38), rr(1.15, 1.5))) i++; }
    }
    const hutT = canvasTex(256, 128, (g, cw, ch) => {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, cw, ch); grain(g, cw, ch, 4000, 0.05);
      for (let i = 0; i < 16; i++) { const x = Math.random() * cw, y = Math.random() * ch * 0.7, rd = 10 + Math.random() * 26, gr = g.createRadialGradient(x, y, 0, x, y, rd); gr.addColorStop(0, 'rgba(150,110,70,0.08)'); gr.addColorStop(1, 'rgba(150,110,70,0)'); g.fillStyle = gr; g.fillRect(x - rd, y - rd, 2 * rd, 2 * rd); }
      const by = ch * 0.74; g.fillStyle = 'rgba(140,62,34,0.62)'; g.fillRect(0, by, cw, ch - by);
      g.fillStyle = '#fffaf0'; for (let x = 0; x < cw; x += 16) { g.beginPath(); g.moveTo(x, by); g.lineTo(x + 8, by + 13); g.lineTo(x + 16, by); g.fill(); g.beginPath(); g.arc(x + 8, ch - 8, 2.4, 0, TAU); g.fill(); }
      g.fillStyle = 'rgba(140,62,34,0.5)'; g.fillRect(0, 10, cw, 5);
      for (let x = 6; x < cw; x += 12) { g.beginPath(); g.arc(x, 24, 2.2, 0, TAU); g.fill(); }
    });
    hutT.repeat.set(3, 1);
    const thatchT = canvasTex(256, 128, (g, cw, ch) => {
      g.fillStyle = '#d7b26a'; g.fillRect(0, 0, cw, ch);
      for (let i = 0; i < 2600; i++) { const x = Math.random() * cw, y = Math.random() * ch, l = 6 + Math.random() * 16; g.strokeStyle = Math.random() < 0.5 ? 'rgba(120,85,40,' + (0.2 + Math.random() * 0.25).toFixed(2) + ')' : 'rgba(250,226,160,' + (0.2 + Math.random() * 0.3).toFixed(2) + ')'; g.lineWidth = 0.8 + Math.random(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 2, y + l); g.stroke(); }
      g.fillStyle = 'rgba(90,60,28,0.45)'; for (const y of [30, 70, 104]) g.fillRect(0, y, cw, 3);
    });
    thatchT.repeat.set(5, 1);
    const HGEO = {
      wall: new THREE.CylinderGeometry(1, 1.06, 1.15, 18, 1, true).translate(0, 0.575, 0), roof: new THREE.ConeGeometry(1.34, 1.15, 18, 1, true).translate(0, 1.67, 0),
      plinth: new THREE.CylinderGeometry(1.24, 1.32, 0.14, 18).translate(0, 0.07, 0), frame: new THREE.BoxGeometry(0.56, 0.86, 0.05).translate(0, 0.45, 1.035),
      door: new THREE.BoxGeometry(0.4, 0.7, 0.04).translate(0, 0.4, 1.05), knob: new THREE.SphereGeometry(0.08, 10, 8).translate(0, 2.27, 0),
    };
    const HMAT = {
      wall: std({ map: hutT, roughness: 0.95, side: THREE.DoubleSide }), roof: std({ map: thatchT, bumpMap: thatchT, bumpScale: 3, roughness: 1, side: THREE.DoubleSide }),
      plinth: std({ color: 0xffffff, roughness: 1 }), frame: std({ color: 0xffffff, roughness: 0.9 }), door: std({ color: 0xffffff, roughness: 0.7 }), knob: std({ color: 0xffffff, roughness: 0.8 }),
    };
    const HC = ['#f7f2e8', '#ecbf55', '#f7f2e8', '#7d9be0', '#e892a8', '#f2e8d6', '#dd8a56', '#8fcab4', '#f2a548', '#f7f2e8', '#c9a2e0'];
    const DC = ['#2753b3', '#1d8f4e', '#c8202b', '#6a3a1c', '#14837f', '#e04a82'];
    const ims = {}; for (const k in HGEO) ims[k] = new THREE.InstancedMesh(HGEO[k], HMAT[k], Math.max(1, huts.length));
    huts.forEach(([x, z, s, ry], i) => {
      mtx.compose(pv.set(x, groundH(x, z) - 0.08, z), qq.setFromEuler(eu.set(0, ry, 0)), sv.setScalar(s));
      for (const k in ims) ims[k].setMatrixAt(i, mtx);
      const wc = HC[i % HC.length], white = wc === '#f7f2e8' || wc === '#f2e8d6';
      ims.wall.setColorAt(i, cc.set(wc)); ims.knob.setColorAt(i, cc.set(wc)); ims.plinth.setColorAt(i, cc.set('#d9a774'));
      ims.frame.setColorAt(i, cc.set(white ? '#c8502c' : '#fbf6ec')); ims.door.setColorAt(i, cc.set(DC[(i * 7) % DC.length]));
      ims.roof.setColorAt(i, cc.setHSL(0.1, 0.25, 0.84 + (i % 3) * 0.05));
    });
    for (const k in ims) { ims[k].count = huts.length; ims[k].castShadow = true; ims[k].receiveShadow = true; scene.add(ims[k]); }
  }
  // static figures are merged into a few meshes per material to keep draw calls low
  const bakeMats = new Map();
  const vcMat = (m) => { if (!bakeMats.has(m)) { const c = m.clone(); c.vertexColors = true; bakeMats.set(m, c); } return bakeMats.get(m); };
  function bake(root) {
    root.updateMatrixWorld(true);
    const groups = new Map(), m4 = new THREE.Matrix4(), im = new THREE.Matrix4(), col = new THREE.Color();
    root.traverse((o) => {
      if (!o.isMesh) return;
      const n = o.isInstancedMesh ? o.count : 1;
      for (let i = 0; i < n; i++) {
        m4.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(i, im); m4.multiply(im); }
        const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(m4);
        if (o.isInstancedMesh && o.instanceColor) o.getColorAt(i, col); else col.setRGB(1, 1, 1);
        const cnt = g.attributes.position.count, C = new Float32Array(cnt * 3), src = g.attributes.color;
        for (let k = 0; k < cnt; k++) { C[k * 3] = col.r * (src ? src.getX(k) : 1); C[k * 3 + 1] = col.g * (src ? src.getY(k) : 1); C[k * 3 + 2] = col.b * (src ? src.getZ(k) : 1); }
        g.setAttribute('color', new THREE.BufferAttribute(C, 3));
        if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(cnt * 2), 2));
        if (!groups.has(o.material)) groups.set(o.material, []);
        groups.get(o.material).push(g);
      }
    });
    const out = new THREE.Group();
    for (const [mat, list] of groups) {
      let tot = 0; list.forEach((g) => (tot += g.attributes.position.count));
      const P = new Float32Array(tot * 3), N = new Float32Array(tot * 3), C = new Float32Array(tot * 3), U = new Float32Array(tot * 2); let o3 = 0, o2 = 0;
      for (const g of list) { const c = g.attributes.position.count; P.set(g.attributes.position.array, o3); N.set(g.attributes.normal.array, o3); C.set(g.attributes.color.array, o3); U.set(g.attributes.uv.array, o2); o3 += c * 3; o2 += c * 2; g.dispose(); }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
      const m = new THREE.Mesh(g, mat.vertexColors ? mat : vcMat(mat)); m.castShadow = m.receiveShadow = true; out.add(m);
    }
    return out;
  }
  const placeStatic = (obj, x, dz, ry) => { const z = zp(x) + dz; obj.position.set(x, groundH(x, z), z); obj.rotation.y = ry; scene.add(obj); };
  const staticCamel = (x, dz, ry, o) => { const c = makeCamel(o); c.neck.rotation.x = 0.2 + R() * 0.18; c.tail.rotation.z = rr(-0.12, 0.12); placeStatic(bake(c.root), x, dz, ry); };
  const staticPerson = (x, dz, ry, o) => placeStatic(bake(makeHuman(o).root), x, dz, ry);
  staticCamel(92, -37, 0.8, { decor: 'rider', blanket: 2, quilt: 1, tint: '#e2c7a2' });
  staticCamel(107, -17, -1.2, { decor: 'rider', blanket: 0, quilt: 0, tint: '#f0dcc0' });
  staticCamel(99, -8, 2.6, { decor: 'cargo', blanket: 1, quilt: 1, tint: '#d9bc96' });
  staticCamel(-38, -12, 0.3, { decor: 'rider', blanket: 1, quilt: 0, tint: '#e6cfb2' });
  staticPerson(88, -9, -1.57, { tourist: { shirt: '#ff6a3d', pants: '#f1e8d8', hat: 'sun', skin: 'light', hair: '#a8743c', cam: 'photo' } });
  staticPerson(90.5, -11.5, -1.3, { tourist: { shirt: '#ffffff', pants: '#2b3a55', hat: 'cap', hatCol: '#1d8f4e', skin: 'mid', hair: '#1c1410', cam: 'hang' } });
  staticPerson(104, -12, -2.1, { tourist: { shirt: '#86c2ae', pants: '#e9dcc4', hat: 'sun', hatCol: '#f3ede2', skin: 'light', hair: '#5a3a22' } });
  staticPerson(95.5, -14, -1.8, { tourist: { shirt: '#f2c12e', pants: '#3a4252', skin: 'mid', hair: '#2a1c14', cam: 'photo' } });
  staticPerson(101, -9.5, 2.4, { turban: 'red', stick: 1 });
  staticPerson(-34, -9, 1.2, { tourist: { shirt: '#e04a82', pants: '#efe6d6', hat: 'sun', skin: 'light', hair: '#a8743c', cam: 'photo' } });
  staticPerson(-35.5, -7.5, 0.9, { tourist: { shirt: '#2f6fd0', pants: '#c9b48e', hat: 'cap', hatCol: '#ffffff', skin: 'mid', hair: '#1c1410' } });

  // footprints
  const mkPrints = (camel, cap) => { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: printTex(camel), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), cap); m.count = 0; m.userData = { n: 0, cap, sx: camel ? 0.24 : 0.11, sy: camel ? 0.28 : 0.27 }; m.frustumCulled = false; m.receiveShadow = true; scene.add(m); return m; };
  const camPrints = mkPrints(true, 9000), manPrints = mkPrints(false, 4400);
  function stamp(pm, x, z, hd) {
    const u = pm.userData, i = u.n % u.cap; u.n++;
    mtx.compose(pv.set(x, groundH(x, z) + 0.012, z), qq.setFromEuler(eu.set(-Math.PI / 2, hd + rr(-0.12, 0.12), 0)), sv.set(u.sx * rr(0.9, 1.1), u.sy * rr(0.9, 1.1), 1));
    pm.setMatrixAt(i, mtx); pm.count = Math.min(u.cap, u.n); pm.instanceMatrix.needsUpdate = true;
  }
  const heading = (x) => Math.atan2(-1, -dzp(x));
  let dist = 0;
  function seed() {
    camPrints.userData.n = manPrints.userData.n = 0;
    for (const w of W) {
      const x0 = -dist + w.off, camel = w.kind === 'camel', step = camel ? 0.67 : 0.54, lat = camel ? 0.19 : 0.1;
      for (let k = 2; k * step < 230; k++) { const x = x0 + k * step, z = zp(x) + (w.lat || 0) + (k % 2 ? lat : -lat) + rr(-0.03, 0.03); stamp(camel ? camPrints : manPrints, x + rr(-0.04, 0.04), z, heading(x)); }
    }
  }
  seed();

  // drifting dust
  const ND = 1400, dPos = new Float32Array(ND * 3);
  for (let i = 0; i < ND; i++) { dPos[i * 3] = rr(-40, 40); dPos[i * 3 + 1] = rr(0, 5) ** 1.4 / 2; dPos[i * 3 + 2] = rr(-30, 30); }
  const dGeo = new THREE.BufferGeometry(); dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  const dust = new THREE.Points(dGeo, new THREE.PointsMaterial({ map: dotT, color: 0xf6dcb0, size: 0.07, transparent: true, depthWrite: false, opacity: 0.4 })); dust.frustumCulled = false; scene.add(dust);

  // wind: flowing ribbon streaks + sand grains carried in gusts
  const WIND = new THREE.Vector3(1, 0, 0.2).normalize();
  const NRB = 30, SEG = 56, rbP = [], rbU = [], rbS = [], rbD = [], rbI = [];
  for (let k = 0; k < NRB; k++) {
    const d = [R(), R(), rr(8, 16), R()];
    for (let i = 0; i <= SEG; i++) for (const s of [-1, 1]) { rbP.push(0, 0, 0); rbU.push(i / SEG); rbS.push(s); rbD.push(d[0], d[1], d[2], d[3]); }
    const b = k * (SEG + 1) * 2; for (let i = 0; i < SEG; i++) { const a = b + i * 2; rbI.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const rbG = new THREE.BufferGeometry();
  rbG.setAttribute('position', new THREE.Float32BufferAttribute(rbP, 3)); rbG.setAttribute('aU', new THREE.Float32BufferAttribute(rbU, 1)); rbG.setAttribute('aSide', new THREE.Float32BufferAttribute(rbS, 1)); rbG.setAttribute('aSeed', new THREE.Float32BufferAttribute(rbD, 4)); rbG.setIndex(rbI);
  const windU = { uTime: { value: 0 }, uCenter: { value: new THREE.Vector3() }, uWind: { value: WIND }, uSpread: { value: 30 }, uScale: { value: 1 }, uGround: { value: 0 }, uOp: { value: 0.5 } };
  const windM = new THREE.ShaderMaterial({
    uniforms: windU, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: [
      'attribute float aU; attribute float aSide; attribute vec4 aSeed;',
      'uniform float uTime, uSpread, uScale, uGround; uniform vec3 uCenter, uWind;',
      'varying float vA; varying float vS;',
      'float h1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }',
      'void main() {',
      '  float per = 2.4 + aSeed.y * 2.4, t = uTime / per + aSeed.x * 9.17, cyc = floor(t), life = fract(t), s = aSeed.x * 93.7 + cyc * 17.31;',
      '  vec3 side = normalize(vec3(-uWind.z, 0.0, uWind.x));',
      '  float L = aSeed.z * uScale;',
      '  vec3 o = uCenter + side * (h1(s) - 0.5) * uSpread + uWind * ((h1(s + 1.7) - 0.5) * uSpread - L * 0.8);',
      '  o.y = uGround + (0.3 + pow(h1(s + 3.1), 1.5) * 3.0) * uScale;',
      '  float ph = h1(s + 5.3) * 6.2831, wv = aU * 7.0 + ph + uTime * 1.6;',
      '  vec3 p = o + uWind * (aU * L + life * L * 0.9);',
      '  p.y += (sin(wv) * 0.22 + sin(aU * 19.0 + ph * 2.0) * 0.035) * uScale;',
      '  p += side * sin(aU * 4.2 + ph * 1.3 + uTime * 0.8) * 0.5 * uScale;',
      '  vec3 tang = normalize(uWind * L + vec3(0.0, cos(wv) * 1.54 * uScale, 0.0));',
      '  vec3 wdir = normalize(cross(tang, normalize(cameraPosition - p)));',
      '  float head = life * 1.6, tail = head - 0.65;',
      '  vA = smoothstep(tail, tail + 0.35, aU) * (1.0 - smoothstep(head - 0.1, head, aU)) * sin(3.14159 * life);',
      '  p += wdir * aSide * (0.03 + aSeed.w * 0.035) * uScale;',
      '  vS = aSide;',
      '  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);',
      '}'].join('\n'),
    fragmentShader: [
      'uniform float uOp; varying float vA; varying float vS;',
      'void main() { float a = vA * (1.0 - vS * vS) * uOp; if (a < 0.003) discard; gl_FragColor = vec4(1.0, 0.96, 0.88, a); }'].join('\n'),
  });
  const wind = new THREE.Mesh(rbG, windM); wind.visible = false; scene.add(wind);
  const NSG = 2600, sandI = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, emissive: 0x8a6238, emissiveIntensity: 0.45 }), NSG);
  sandI.frustumCulled = false; sandI.instanceMatrix.setUsage(THREE.DynamicDrawUsage); sandI.renderOrder = 7; scene.add(sandI);
  const SCOL = ['#f6e2bc', '#e2b77e', '#c98a52', '#fff3dc', '#d9a466', '#a8703e'], SG = [];
  for (let i = 0; i < NSG; i++) { SG.push({ x: rr(-1.15, 1.15), y: rr(-1.15, 1.15), d: 1.8 + Math.pow(R(), 1.4) * 40, s: rr(0.6, 1.6), ph: R() * TAU, f: rr(1.2, 3.5), sp: rr(0.7, 1.35) }); sandI.setColorAt(i, cc.set(SCOL[i % SCOL.length])); }
  const qW = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), WIND), qG = new THREE.Quaternion(), eG = new THREE.Euler(), gP = new THREE.Vector3(), gS = new THREE.Vector3(), wC = new THREE.Vector3();
  const vW = new THREE.Vector3(), cR = new THREE.Vector3(), cU = new THREE.Vector3(), cF = new THREE.Vector3();

  // ---------- per-frame ----------
  const FW = new THREE.Vector3();
  function stepWalker(w, cyc, plant) {
    let by = -1;
    for (const l of w.legs) {
      const p = fract(cyc + l.ofs), ang = gaitAngle(p, w.A, w.duty), kn = gaitKnee(p, w.duty, w.K);
      if (!w.seated) { l.hip.rotation.x = ang; l.knee.rotation.x = kn; l.foot.rotation.x = -(ang + kn); }
      if (p < w.duty) by = Math.max(by, l.L * (Math.cos(ang) - 1));
      l.plant = plant && l.prevP > p + 0.5; l.prevP = p; l.ang = ang;
    }
    w.body.position.y = by < -0.5 ? 0 : by;
  }
  const P = new THREE.Vector3(), tg = new THREE.Vector3(), ofs = new THREE.Vector3(), o0 = new THREE.Vector3(), Yax = new THREE.Vector3(0, 1, 0);
  const SA0 = v3(5, 3.2, 24), SA = v3(4, 2.6, 17), TA = v3(8, 1.1, 0), SB = v3(-26, 17, 34), TB = v3(22, 0.6, -2);
  let yawOff = 0, yawVel = 0, lastDrag = 0, zoom = 1, smx = 0, smy = 0, svx = 0, svy = 0;
  function layout(w, h) { camera.aspect = w / h; const a = w / h; zoom = a < 0.8 ? 1.65 : a < 1.2 ? 1.25 : 1; camera.updateProjectionMatrix(); }
  function update(dt, clock, r, mx, my) {
    const moving = r > 0.2;
    if (moving) dist += dt * V;
    if (dist > 950) { dist = 0; seed(); }
    const lx = -dist;
    for (const w of W) {
      const x = lx + w.off, z = zp(x) + (w.lat || 0), hd = heading(x);
      w.root.position.set(x, groundH(x, z), z); w.root.rotation.y = hd;
      const cyc = dist / (V * w.T) + w.ph;
      stepWalker(w, cyc, moving);
      if (w.kind === 'camel') {
        w.body.rotation.z = 0.035 * Math.sin(TAU * cyc); w.neck.rotation.x = 0.05 * Math.sin(TAU * 2 * cyc + 0.6) - 0.02; w.tail.rotation.z = 0.12 * Math.sin(TAU * cyc + 1);
      } else {
        for (const a of w.arms) if (!a.fixed) { const l = w.legs.find((q) => q.s === a.s); a.sh.rotation.x = -0.75 * l.ang; a.el.rotation.x = -0.22 - 0.2 * Math.max(0, -l.ang); }
        w.body.rotation.y = 0.05 * Math.sin(TAU * cyc);
      }
    }
    riders.forEach((rd, i) => { rd.body.rotation.x = 0.05 * Math.sin(TAU * 2 * (dist / (V * c2.T)) + i); });
    if (moving) {
      for (const w of W) { w.root.updateMatrixWorld(true); for (const l of w.legs) if (l.plant) { l.foot.getWorldPosition(FW); stamp(w.kind === 'camel' ? camPrints : manPrints, FW.x, FW.z, w.root.rotation.y); } }
      updateRopes();
    }
    // camera
    svx += (mx - smx) * 24 * dt; svy += (my - smy) * 24 * dt;
    const dm = Math.exp(-dt * 6.5); svx *= dm; svy *= dm; smx += svx * dt; smy += svy * dt;
    if (performance.now() - lastDrag > 80) { yawOff += yawVel * dt; yawVel *= Math.exp(-dt * 3); }
    yawOff = clamp(yawOff, -0.5, 0.5);
    const kin = easeIO(sstep(0.2, 0.44, r)), k = easeIO(sstep(0.44, 0.98, r));
    P.set(lx, groundH(lx, zp(lx)), zp(lx));
    o0.lerpVectors(SA0, SA, kin); ofs.lerpVectors(o0, SB, k); tg.lerpVectors(TA, TB, k);
    ofs.y += Math.sin(Math.PI * k) * 4;
    ofs.sub(tg).multiplyScalar(zoom).applyAxisAngle(Yax, yawOff - smx * 0.08 + Math.sin(clock * 0.07) * 0.01);
    ofs.y += smy * (0.5 + 3 * k);
    tg.add(P); camera.position.copy(tg).add(ofs); camera.lookAt(tg);
    dome.position.copy(camera.position); sun.position.copy(camera.position).addScaledVector(SUN, 5000);
    key.target.position.set(P.x + 26, P.y, P.z); key.position.copy(key.target.position).addScaledVector(SUN, 150);
    const cl = sstep(0.2, 0.5, r);
    scene.fog.near = lerp(2, 140, cl); scene.fog.far = lerp(40, 1700, cl);
    dust.material.opacity = lerp(0.9, 0.35, cl); dust.material.size = lerp(0.12, 0.07, cl);
    const gust = 0.75 + 0.35 * Math.sin(clock * 0.62) + 0.2 * Math.sin(clock * 1.7 + 1.3);
    const cx = (camera.position.x + tg.x) / 2, cy = Math.min(camera.position.y, tg.y + 3), cz = (camera.position.z + tg.z) / 2;
    for (let i = 0; i < ND; i++) {
      let x = dPos[i * 3] + dt * (0.5 + (i % 7) * 0.08) * gust, y = dPos[i * 3 + 1] + Math.sin(clock * 1.3 + i) * dt * 0.2, z = dPos[i * 3 + 2] + dt * 0.4;
      if (x < cx - 40) x += 80; else if (x > cx + 40) x -= 80;
      if (z < cz - 30) z += 60; else if (z > cz + 30) z -= 60;
      const gy = groundH(x, z); if (y < gy || y > gy + 6 || Math.abs(y - cy) > 30) y = gy + R() ** 2 * 4;
      dPos[i * 3] = x; dPos[i * 3 + 1] = y; dPos[i * 3 + 2] = z;
    }
    dGeo.attributes.position.needsUpdate = true;
    const camD = camera.position.distanceTo(tg), us = Math.max(1, camD / 20);
    wC.copy(camera.position).lerp(tg, 0.45);
    windU.uTime.value = clock; windU.uCenter.value.copy(wC); windU.uGround.value = groundH(wC.x, wC.z); windU.uSpread.value = camD * 1.1; windU.uScale.value = us;
    windU.uOp.value = 0.32 + 0.3 * clamp(gust - 0.5, 0, 1);
    camera.updateMatrixWorld();
    const tanV = Math.tan(camera.fov * Math.PI / 360), asp = camera.aspect, spd = 1.1;
    vW.copy(WIND).transformDirection(camera.matrixWorldInverse);
    cR.setFromMatrixColumn(camera.matrixWorld, 0); cU.setFromMatrixColumn(camera.matrixWorld, 1); cF.setFromMatrixColumn(camera.matrixWorld, 2).negate();
    for (let i = 0; i < NSG; i++) {
      const gr = SG[i], hh = gr.d * tanV, hw = hh * asp, v = spd * gr.sp;
      gr.x += ((vW.x * 0.8 + 0.45) * v + Math.sin(clock * gr.f + gr.ph) * 0.6) * dt / hw;
      gr.y += ((vW.y - 0.12) * v * 0.6 + Math.sin(clock * gr.f * 1.3 + gr.ph) * 0.5 - 0.12) * dt / hh;
      gr.d -= vW.z * v * dt * 0.4;
      if (gr.x > 1.15) gr.x -= 2.3; else if (gr.x < -1.15) gr.x += 2.3;
      if (gr.y > 1.15) gr.y -= 2.3; else if (gr.y < -1.15) gr.y += 2.3;
      if (gr.d < 1.6) gr.d += 38; else if (gr.d > 42) gr.d -= 38;
      const st = 0.0022 * gr.s * (1 + gr.d * 0.05);
      gP.copy(camera.position).addScaledVector(cR, gr.x * hw).addScaledVector(cU, gr.y * hh).addScaledVector(cF, gr.d);
      eG.set(Math.sin(clock * gr.f + gr.ph) * 0.6, 0, Math.sin(clock * gr.f * 0.7 + gr.ph) * 0.5); qG.setFromEuler(eG).premultiply(qW);
      mtx.compose(gP, qG, gS.set(st * 1.5, st, st * 1.1)); sandI.setMatrixAt(i, mtx);
    }
    sandI.instanceMatrix.needsUpdate = true;
  }
  function drag(d) { yawOff = clamp(yawOff - d * 0.6, -0.5, 0.5); yawVel = clamp(-d * 40, -2, 2); lastDrag = performance.now(); }
  function dispose() {
    const seen = new Set();
    scene.traverse((o) => {
      if (o.geometry && !seen.has(o.geometry)) { seen.add(o.geometry); o.geometry.dispose(); }
      const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of ms) if (!seen.has(m)) { seen.add(m); for (const k of ['map', 'bumpMap']) if (m[k] && !seen.has(m[k])) { seen.add(m[k]); m[k].dispose(); } m.dispose(); }
    });
    env.dispose();
  }
  updateRopes();
  return { scene, camera, layout, update, drag, dispose, hero: W.map((w) => w.root) };
}
