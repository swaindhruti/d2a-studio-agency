import * as THREE from 'three';

const FOVP = 38;
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const easeIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
function latticeTex(opaque) {
  return canvasTex(128, 128, (g, S) => {
    if (opaque) { g.fillStyle = '#2a1a0e'; g.fillRect(0, 0, S, S); } else g.clearRect(0, 0, S, S);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 26; g.strokeRect(0, 0, S, S);
    g.lineWidth = 15; g.beginPath(); g.moveTo(0, 0); g.lineTo(S, S); g.moveTo(S, 0); g.lineTo(0, S); g.stroke();
    g.lineWidth = 7; g.beginPath(); g.moveTo(S / 2, 0); g.lineTo(S / 2, S); g.stroke();
  });
}
function glowTex() {
  return canvasTex(64, 64, (g, S) => {
    const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.22, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
  });
}
function facadeTex(rand, lit, cols, rows) {
  const L = Array.from({ length: cols * rows + 4 }, (_, i) => rand() < (i >= cols * rows ? 0.75 : lit));
  const draw = (g, S, em) => {
    g.fillStyle = em ? '#000000' : '#5b6178'; g.fillRect(0, 0, S, S);
    if (!em) { g.fillStyle = '#727a95'; g.fillRect(0, 0, S, 5); g.fillRect(0, 98, S, 3); }
    const cw = (S - 12) / cols, rh = 88 / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const on = L[r * cols + c];
      g.fillStyle = on ? (em ? '#ffffff' : '#ffd9a0') : (em ? '#000000' : '#252c41');
      g.fillRect(6 + c * cw + cw * 0.22, 9 + r * rh + rh * 0.16, cw * 0.56, rh * 0.66);
    }
    for (let c = 0; c < 4; c++) { const on = L[cols * rows + c]; g.fillStyle = on ? (em ? '#ffffff' : '#ffe2b0') : (em ? '#000000' : '#2a3146'); g.fillRect(8 + c * 30, 105, 20, 19); }
  };
  return { map: canvasTex(128, 128, (g, S) => draw(g, S, false)), em: canvasTex(128, 128, (g, S) => draw(g, S, true)) };
}

function loft(rings, nu, cellV) {
  const pos = [], uv = [];
  for (let f = 0; f < 4; f++) {
    for (let i = 0; i < rings.length - 1; i++) {
      const A = rings[i], B = rings[i + 1];
      const a0 = A.pts[f], a1 = A.pts[(f + 1) % 4], b0 = B.pts[f], b1 = B.pts[(f + 1) % 4];
      const va = A.y / cellV, vb = B.y / cellV;
      const q = [[a0, A.y, 0, va], [a1, A.y, nu, va], [b1, B.y, nu, vb], [a0, A.y, 0, va], [b1, B.y, nu, vb], [b0, B.y, 0, vb]];
      for (const [p, y, u, v] of q) { pos.push(p[0], y, p[1]); uv.push(u, v); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}
function tube(y0, y1, fx, fz, hf, n) {
  const R = [];
  for (let i = 0; i <= n; i++) { const y = lerp(y0, y1, i / n), x = fx(y), z = fz(y), h = hf(y); R.push({ y, pts: [[x + h, z + h], [x + h, z - h], [x - h, z - h], [x - h, z + h]] }); }
  return R;
}
function shear(g, yA, yTop, zA, zT, depth) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, p.getZ(i) - depth / 2 + lerp(zA, zT, (y - yA) / (yTop - yA))); }
  g.computeVertexNormals();
  return g;
}
function archPanel(yA, yTop, yPeak, cf, hf, depth) {
  const sh = new THREE.Shape(), N = 8;
  sh.moveTo(-cf(yA), yA);
  for (let i = 1; i <= N; i++) { const y = lerp(yA, yTop, i / N); sh.lineTo(-cf(y), y); }
  for (let i = N; i >= 0; i--) { const y = lerp(yA, yTop, i / N); sh.lineTo(cf(y), y); }
  const X0 = cf(yA) - hf(yA) - 0.03;
  sh.lineTo(X0, yA);
  for (let i = 1; i < 28; i++) { const th = (i / 28) * Math.PI; sh.lineTo(X0 * Math.cos(th), yA + (yPeak - yA) * Math.sin(th)); }
  sh.lineTo(-X0, yA); sh.closePath();
  return shear(new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 4 }), yA, yTop, cf(yA), cf(yTop), depth);
}
function archRib(yA, yTop, yPeak, cf, hf, depth, w) {
  const X0 = cf(yA) - hf(yA) - 0.03, sh = new THREE.Shape(), N = 32;
  for (let i = 0; i <= N; i++) { const th = (i / N) * Math.PI, x = X0 * Math.cos(th), y = yA + (yPeak - yA) * Math.sin(th); i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  for (let i = N; i >= 0; i--) { const th = (i / N) * Math.PI; sh.lineTo((X0 - w) * Math.cos(th), yA + (yPeak - w - yA) * Math.sin(th)); }
  sh.closePath();
  return shear(new THREE.ExtrudeGeometry(sh, { depth: depth * 1.4, bevelEnabled: false, curveSegments: 4 }), yA, yTop, cf(yA), cf(yTop), depth * 1.4);
}

function buildTower(GLOW) {
  const g = new THREE.Group();
  const base = latticeTex(false), bandT = latticeTex(true);
  const lat = (rx, ry) => { const t = base.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ color: 0x7d5638, map: t, roughness: 0.6, metalness: 0.25, alphaTest: 0.35, alphaToCoverage: true, side: THREE.DoubleSide, envMapIntensity: 0.8 }); };
  const band = (rx, ry) => { const t = bandT.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ color: 0x80583a, map: t, roughness: 0.6, metalness: 0.25, envMapIntensity: 0.8 }); };
  const bronze = new THREE.MeshStandardMaterial({ color: 0x6a4529, roughness: 0.55, metalness: 0.3, envMapIntensity: 0.8 });
  const stone = new THREE.MeshStandardMaterial({ color: 0xd8cfbf, roughness: 0.9 });
  const add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
  const curve = (y0, y1, c0, c1, pw) => (y) => { const t = clamp((y - y0) / (y1 - y0), 0, 1); return c1 + (c0 - c1) * Math.pow(1 - t, pw); };
  const lin = (y0, y1, a, b) => (y) => lerp(a, b, clamp((y - y0) / (y1 - y0), 0, 1));
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const C4 = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
  const glow = [];
  const chords = (y0, y1, cf, hf, sx, sz, r, n) => {
    for (const [ex, ez] of C4) {
      const fx = (y) => sx * cf(y) + ex * hf(y), fz = (y) => sz * cf(y) + ez * hf(y);
      add(loft(tube(y0, y1, fx, fz, () => r, n), 1, 1), bronze);
      for (let i = 0; i <= n * 2; i++) { const y = lerp(y0, y1, i / (n * 2)); glow.push(fx(y), y, fz(y)); }
    }
  };

  const c1 = curve(0.1, 1.75, 1.9, 1.05, 1.6), h1 = lin(0.1, 1.75, 0.38, 0.22), legM = lat(1, 1);
  for (const [sx, sz] of C4) {
    add(loft(tube(0.1, 1.75, (y) => sx * c1(y), (y) => sz * c1(y), h1, 10), 2, 0.26), legM);
    chords(0.1, 1.75, c1, h1, sx, sz, 0.032, 10);
    add(box(0.92, 0.14, 0.92), stone, sx * 1.9, 0.05, sz * 1.9);
  }
  const a1 = archPanel(0.45, 1.75, 1.36, c1, h1, 0.09), r1 = archRib(0.45, 1.75, 1.36, c1, h1, 0.09, 0.07), m1 = lat(3.6, 3.6);
  for (let k = 0; k < 4; k++) { add(a1.clone().rotateY(k * Math.PI / 2), m1); add(r1.clone().rotateY(k * Math.PI / 2), bronze); }
  add(box(2.9, 0.06, 2.9), bronze, 0, 1.78, 0);
  add(box(2.76, 0.24, 2.76), band(10, 1), 0, 1.93, 0);
  add(box(3.0, 0.05, 3.0), bronze, 0, 2.075, 0);

  const c2 = curve(2.1, 3.5, 0.92, 0.58, 1.3), h2 = lin(2.1, 3.5, 0.2, 0.14), legM2 = lat(1, 1);
  for (const [sx, sz] of C4) {
    add(loft(tube(2.1, 3.5, (y) => sx * c2(y), (y) => sz * c2(y), h2, 8), 2, 0.24), legM2);
    chords(2.1, 3.5, c2, h2, sx, sz, 0.026, 8);
  }
  const a2 = archPanel(3.05, 3.5, 3.32, c2, h2, 0.07), m2 = lat(4.5, 4.5);
  for (let k = 0; k < 4; k++) add(a2.clone().rotateY(k * Math.PI / 2), m2);
  add(box(1.56, 0.05, 1.56), bronze, 0, 3.525, 0);
  add(box(1.46, 0.16, 1.46), band(6, 1), 0, 3.63, 0);
  add(box(1.6, 0.04, 1.6), bronze, 0, 3.73, 0);

  const hw = curve(3.75, 8.3, 0.5, 0.14, 1.7), hr = lin(3.75, 8.3, 0.04, 0.024);
  add(loft(tube(3.75, 8.3, () => 0, () => 0, hw, 16), 3, 0.3), lat(1, 1));
  for (const [sx, sz] of C4) {
    const fx = (y) => sx * hw(y), fz = (y) => sz * hw(y);
    add(loft(tube(3.75, 8.3, fx, fz, hr, 16), 1, 1), bronze);
    for (let i = 0; i <= 48; i++) { const y = lerp(3.75, 8.3, i / 48); glow.push(fx(y), y, fz(y)); }
  }
  add(box(0.4, 0.16, 0.4), band(2, 1), 0, 8.38, 0);
  add(box(0.48, 0.035, 0.48), bronze, 0, 8.475, 0);
  add(box(0.26, 0.2, 0.26), bronze, 0, 8.59, 0);
  add(new THREE.CylinderGeometry(0.09, 0.11, 0.22, 10), bronze, 0, 8.8, 0);
  add(new THREE.CylinderGeometry(0.022, 0.035, 1.06, 6), new THREE.MeshStandardMaterial({ color: 0x8b8f99, roughness: 0.5, metalness: 0.5 }), 0, 9.44, 0);

  for (const y of [1.93, 3.63, 8.38]) {
    const hh = y < 2 ? 1.38 : y < 4 ? 0.73 : 0.2, n = y < 2 ? 14 : y < 4 ? 8 : 3;
    for (let i = 0; i <= n; i++) { const t = -hh + (2 * hh * i) / n; glow.push(t, y, hh, t, y, -hh, hh, y, t, -hh, y, t); }
  }
  return g;
}


const WY = -0.55;
function hiTex(w, h, draw) { return canvasTex(w * 2, h * 2, (g) => { g.scale(2, 2); draw(g, w, h); }); }
function grain(g, W, Hh, n, a = 0.06) {
  for (let i = 0; i < n; i++) { const l = Math.random() < 0.5; g.fillStyle = l ? `rgba(255,255,255,${a * (0.5 + Math.random())})` : `rgba(60,50,40,${a * (0.5 + Math.random())})`; g.fillRect(Math.random() * W, Math.random() * Hh, 0.6 + Math.random() * 1.2, 0.6 + Math.random() * 1.2); }
}
function panes(g, x, y, w, h) {
  const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, 'rgba(255,255,255,0.28)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.04)'); gr.addColorStop(1, 'rgba(0,0,0,0.12)');
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(240,242,246,0.85)'; g.fillRect(x + w / 2 - 0.4, y, 0.8, h); g.fillRect(x, y + h * 0.38 - 0.4, w, 0.8);
}
function haussDetail(g, W, Hh) {
  const cols = 8, cw = W / cols;
  g.strokeStyle = 'rgba(80,65,45,0.07)'; g.lineWidth = 0.6;
  for (let y = 3, r = 0; y < Hh - 26; y += 5.5, r++) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); for (let x = (r % 2) * 7; x < W; x += 14) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 5.5); g.stroke(); } }
  g.strokeStyle = 'rgba(70,55,40,0.16)'; g.lineWidth = 0.8;
  for (let y = Hh - 25; y < Hh; y += 4.5) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  for (let r = 0; r < 4; r++) for (let c = 0; c < cols; c++) {
    const x = c * cw + cw * 0.28, y = 8 + r * 22, w = cw * 0.44;
    panes(g, x, y, w, 13);
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(x - 2.5, y + 15, w + 5, 1.4);
    const sg = g.createLinearGradient(0, y + 16.5, 0, y + 21); sg.addColorStop(0, 'rgba(70,60,50,0.1)'); sg.addColorStop(1, 'rgba(70,60,50,0)'); g.fillStyle = sg; g.fillRect(x, y + 16.5, w, 4.5);
  }
  g.fillStyle = '#3d4658';
  for (const by of [27, 71]) { g.fillRect(0, by + 7.5, W, 0.9); for (let x = 0; x < W; x += 2.2) g.fillRect(x, by + 2.5, 0.55, 5.5); }
  grain(g, W, Hh, 1600);
}
function hausTex() {
  return hiTex(256, 128, (g, W, Hh) => {
    g.fillStyle = '#f6eddc'; g.fillRect(0, 0, W, Hh);
    g.fillStyle = '#e8dbc2'; g.fillRect(0, Hh - 26, W, 26);
    const cols = 8, cw = W / cols;
    for (let r = 0; r < 4; r++) for (let c = 0; c < cols; c++) {
      const x = c * cw + cw * 0.28, y = 8 + r * 22;
      g.fillStyle = '#fffaf1'; g.fillRect(x - 2, y - 2, cw * 0.44 + 4, 17);
      g.fillStyle = '#6d7a92'; g.fillRect(x, y, cw * 0.44, 13);
    }
    g.fillStyle = '#3d4658'; g.fillRect(0, 27, W, 2.5); g.fillRect(0, 71, W, 2.5);
    for (let c = 0; c < cols; c++) { g.fillStyle = c % 3 === 1 ? '#2f4f6e' : '#4a5670'; g.fillRect(c * cw + cw * 0.2, Hh - 22, cw * 0.6, 20); }
    haussDetail(g, W, Hh);
  });
}
function stripeTex(col = '#ff6a3d') {
  return canvasTex(128, 32, (g, W, Hh) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : col; g.fillRect(i * 16, 0, 16, Hh); } g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, Hh - 4, W, 4); });
}
function pavingTex() {
  return canvasTex(256, 256, (g, S) => {
    g.fillStyle = '#d6ccbb'; g.fillRect(0, 0, S, S);
    const rows = 8, h = S / rows, w = S / 4;
    for (let r = 0; r < rows; r++) for (let c = -1; c < 4; c++) { const x = c * w + (r % 2) * w / 2, l = (232 + Math.random() * 16) | 0; g.fillStyle = `rgb(${l},${l - 7},${l - 18})`; g.fillRect(x + 1.2, r * h + 1.2, w - 2.4, h - 2.4); }
    grain(g, S, S, 2500, 0.07);
  });
}
function wrapDraw(S, x, y, r, fn) { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { if (x + dx < -r || x + dx > S + r || y + dy < -r || y + dy > S + r) continue; fn(x + dx, y + dy); } }
function grassTexP(stripes) {
  return canvasTex(256, 256, (g, S) => {
    g.fillStyle = '#eef2e6'; g.fillRect(0, 0, S, S);
    if (stripes) for (let x = 0; x < S; x += 64) { g.fillStyle = 'rgba(255,255,240,0.18)'; g.fillRect(x, 0, 32, S); g.fillStyle = 'rgba(40,70,20,0.07)'; g.fillRect(x + 32, 0, 32, S); }
    for (let i = 0; i < 30; i++) { const x = Math.random() * S, y = Math.random() * S, r = 20 + Math.random() * 50, l = Math.random() < 0.5; wrapDraw(S, x, y, r, (px, py) => { const gr = g.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, l ? 'rgba(255,255,230,0.2)' : 'rgba(60,90,30,0.14)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(px - r, py - r, r * 2, r * 2); }); }
    g.lineCap = 'round';
    for (let i = 0; i < 3500; i++) {
      const x = Math.random() * S, y = Math.random() * S, a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6, len = 2 + Math.random() * 5, v = Math.random();
      g.strokeStyle = v < 0.45 ? `rgba(60,95,35,${0.2 + Math.random() * 0.3})` : v < 0.88 ? `rgba(255,255,230,${0.25 + Math.random() * 0.35})` : `rgba(220,205,140,${0.3 + Math.random() * 0.3})`;
      g.lineWidth = 0.6 + Math.random() * 1.0;
      wrapDraw(S, x, y, len, (px, py) => { g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len); g.stroke(); });
    }
  });
}
function concreteTex() {
  return canvasTex(256, 256, (g, S) => {
    g.fillStyle = '#efece6'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 40; i++) { const x = Math.random() * S, y = Math.random() * S, r = 15 + Math.random() * 45, l = Math.random() < 0.5; wrapDraw(S, x, y, r, (px, py) => { const gr = g.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, l ? 'rgba(255,255,255,0.18)' : 'rgba(110,100,85,0.1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(px - r, py - r, r * 2, r * 2); }); }
    grain(g, S, S, 4000, 0.09);
    for (let i = 0; i <= 4; i++) { g.fillStyle = 'rgba(90,85,75,0.28)'; g.fillRect(i * 64 - 0.6, 0, 1.2, S); g.fillRect(0, i * 64 - 0.6, S, 1.2); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(i * 64 + 0.6, 0, 0.8, S); g.fillRect(0, i * 64 + 0.6, S, 0.8); }
    g.strokeStyle = 'rgba(80,75,70,0.22)'; g.lineWidth = 0.7;
    for (let i = 0; i < 6; i++) { let x = 10 + Math.random() * (S - 20), y = 10 + Math.random() * (S - 20); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (Math.random() - 0.5) * 14; y += (Math.random() - 0.5) * 14; g.lineTo(x, y); } g.stroke(); }
  });
}
function gravelTex() {
  return canvasTex(128, 128, (g, S) => {
    g.fillStyle = '#efe5cf'; g.fillRect(0, 0, S, S);
    const cs = ['rgba(255,252,240,0.8)', 'rgba(190,172,138,0.6)', 'rgba(220,205,175,0.7)', 'rgba(150,135,110,0.45)'];
    for (let i = 0; i < 2200; i++) { const x = Math.random() * S, y = Math.random() * S, r = 0.5 + Math.random() * 1.4, rot = Math.random() * 3; g.fillStyle = cs[i % cs.length]; wrapDraw(S, x, y, r, (px, py) => { g.beginPath(); g.ellipse(px, py, r, r * 0.75, rot, 0, 6.283); g.fill(); }); }
  });
}
function noiseTex() { return canvasTex(128, 128, (g, S) => { g.fillStyle = '#f0f0f0'; g.fillRect(0, 0, S, S); grain(g, S, S, 2500, 0.12); }); }
function asphalt(g, W, Hh) {
  g.fillStyle = '#9a9ea5'; g.fillRect(0, 0, W, Hh);
  for (let i = 0; i < (W * Hh) / 900; i++) { g.fillStyle = 'rgba(70,72,80,0.1)'; g.fillRect(Math.random() * W, Math.random() * Hh, 10 + Math.random() * 40, 6 + Math.random() * 20); }
  for (let i = 0; i < (W * Hh) / 10; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(40,42,48,0.22)'; g.fillRect(Math.random() * W, Math.random() * Hh, 1, 1); }
}
function streetTex() {
  return canvasTex(1024, 160, (g, W, Hh) => {
    asphalt(g, W, Hh);
    const cw = 13;
    g.fillStyle = 'rgba(60,62,68,0.1)'; g.fillRect(0, Hh * 0.27, W, 14); g.fillRect(0, Hh * 0.64, W, 14);
    g.fillStyle = '#e4dfd4'; g.fillRect(0, 0, W, cw); g.fillRect(0, Hh - cw, W, cw);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, cw, W, 1.5); g.fillRect(0, Hh - cw - 1.5, W, 1.5);
    g.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = 0; x < W; x += 24) { g.fillRect(x, 0, 1, cw); g.fillRect(x + 12, Hh - cw, 1, cw); }
    g.fillStyle = 'rgba(250,246,232,0.92)';
    for (let x = 110; x < W - 140; x += 72) g.fillRect(x, Hh / 2 - 1.5, 40, 3);
    for (const x0 of [10, W - 62]) for (let y = cw + 7; y < Hh - cw - 10; y += 13) g.fillRect(x0, y, 52, 7);
    g.fillRect(70, Hh / 2 + 2, 3, Hh / 2 - cw - 6); g.fillRect(W - 73, cw + 4, 3, Hh / 2 - cw - 6);
  });
}
function junctionTex() { return canvasTex(160, 160, (g, W, Hh) => asphalt(g, W, Hh)); }
function quayRoadTex() {
  return canvasTex(128, 512, (g, W, Hh) => {
    asphalt(g, W, Hh);
    g.fillStyle = 'rgba(60,62,68,0.1)'; g.fillRect(W * 0.22, 0, 12, Hh); g.fillRect(W * 0.7, 0, 12, Hh);
    g.fillStyle = 'rgba(250,246,232,0.92)'; for (let y = 0; y < Hh; y += 128) g.fillRect(W / 2 - 1.5, y + 16, 3, 64);
    g.fillStyle = 'rgba(250,246,232,0.75)'; g.fillRect(7, 0, 2, Hh); g.fillRect(W - 9, 0, 2, Hh);
  });
}
function zincTex() {
  return hiTex(256, 64, (g, W, Hh) => {
    g.fillStyle = '#e4e8ee'; g.fillRect(0, 0, W, Hh);
    for (let x = 0; x < W; x += 3) { g.fillStyle = 'rgba(50,60,80,0.22)'; g.fillRect(x, 0, 0.6, Hh); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x + 0.6, 0, 0.5, Hh); }
    for (let i = 0; i < 60; i++) { const x = Math.random() * W, gr = g.createLinearGradient(0, 0, 0, Hh); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, `rgba(60,70,90,${(0.05 + Math.random() * 0.08).toFixed(2)})`); g.fillStyle = gr; g.fillRect(x, 0, 2 + Math.random() * 8, Hh); }
    for (let f = 0; f < 4; f++) for (let k = 0; k < 4; k++) {
      const cx = f * 64 + 8 + k * 16, y0 = 18;
      g.fillStyle = 'rgba(40,40,50,0.25)'; g.fillRect(cx - 2.6, y0 - 1, 6.4, 31);
      g.fillStyle = '#f5f1e8'; g.fillRect(cx - 3, y0, 6, 30); g.beginPath(); g.arc(cx, y0, 3, Math.PI, 0); g.fill();
      g.fillStyle = '#4a566c'; g.fillRect(cx - 2, y0 + 1, 4, 25); g.beginPath(); g.arc(cx, y0 + 1, 2, Math.PI, 0); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(cx - 0.25, y0, 0.5, 26); g.fillRect(cx - 2, y0 + 10, 4, 0.5);
    }
    g.fillStyle = 'rgba(40,45,60,0.35)'; g.fillRect(0, Hh - 4, W, 4);
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(0, 0, W, 2);
  });
}
function clayTex() {
  return hiTex(192, 128, (g, W, Hh) => {
    g.fillStyle = '#f2ebe4'; g.fillRect(0, 0, W, Hh);
    const row = 8;
    const slope = (x0, dir) => {
      for (let r = 0; r < 8; r++) {
        const x = x0 + r * row, gr = g.createLinearGradient(x, 0, x + row, 0);
        gr.addColorStop(dir > 0 ? 0 : 1, 'rgba(255,255,255,0.25)'); gr.addColorStop(dir > 0 ? 1 : 0, 'rgba(60,30,20,0.35)');
        g.fillStyle = gr; g.fillRect(x, 0, row, Hh);
        g.fillStyle = 'rgba(60,30,20,0.28)'; for (let y = (r % 2) * 2.5; y < Hh; y += 5) g.fillRect(x, y, row, 0.6);
        for (let k = 0; k < 8; k++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '80,40,25'},${(0.05 + Math.random() * 0.1).toFixed(2)})`; g.fillRect(x, Math.random() * Hh, row, 3 + Math.random() * 8); }
      }
    };
    slope(0, 1); slope(128, -1);
    g.fillStyle = 'rgba(40,30,25,0.55)'; g.fillRect(64, 0, 64, Hh);
  });
}
function foamTex() {
  return canvasTex(64, 256, (g, W, Hh) => {
    g.clearRect(0, 0, W, Hh);
    const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.7, 'rgba(235,250,255,0.15)'); gr.addColorStop(1, 'rgba(255,255,255,0.75)'); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
    for (let i = 0; i < 90; i++) { const x = Math.sqrt(Math.random()) * W, y = Math.random() * Hh, len = 6 + Math.random() * 22, w = 0.8 + Math.random() * 1.8; g.fillStyle = `rgba(255,255,255,${(0.2 + 0.6 * x / W).toFixed(2)})`; for (const dy of [-Hh, 0, Hh]) { g.beginPath(); g.ellipse(x, y + dy, w, len, 0, 0, Math.PI * 2); g.fill(); } }
  });
}
function leafTex(R) {
  return canvasTex(256, 256, (g, S) => {
    g.fillStyle = '#cfe6b4'; g.fillRect(0, 0, S, S);
    const cols = ['#a7cd84', '#e8f5d6', '#91bb6e', '#f3faea', '#b8d998', '#7aa65a'];
    for (let i = 0; i < 1500; i++) {
      const x = R() * S, y = R() * S, r = 2 + R() * 7, rot = R() * 3, col = cols[Math.floor(R() * cols.length)], al = 0.5 + R() * 0.5;
      g.fillStyle = col; g.globalAlpha = al;
      for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { g.beginPath(); g.ellipse(x + dx, y + dy, r, r * 0.7, rot, 0, Math.PI * 2); g.fill(); }
    }
    g.globalAlpha = 1;
  });
}
function waterNormals() {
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
function streakTex(R) {
  return canvasTex(128, 256, (g, W, Hh) => {
    g.clearRect(0, 0, W, Hh);
    for (let i = 0; i < 70; i++) {
      const x = R() * W, y = R() * Hh, len = 12 + R() * 40, w = 0.8 + R() * 1.6;
      g.fillStyle = 'rgba(255,255,255,' + (0.15 + R() * 0.35).toFixed(2) + ')';
      for (const dx of [-W, 0, W]) for (const dy of [-Hh, 0, Hh]) { g.beginPath(); g.ellipse(x + dx, y + dy, w, len, 0, 0, Math.PI * 2); g.fill(); }
    }
  });
}
function mergeGeos(list) {
  const pos = [], nor = [], uv = [], idx = []; let off = 0;
  for (const g of list) {
    const P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.uv.array;
    for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]); }
    for (let i = 0; i < U.length; i++) uv.push(U[i]);
    const I = g.index.array;
    for (let i = 0; i < I.length; i++) idx.push(I[i] + off);
    off += P.length / 3;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}
function canopyGeo(blobs, seed) {
  return mergeGeos(blobs.map(([x, y, z, r], k) => {
    const g = new THREE.SphereGeometry(1, 12, 8), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
      const n = 1 + 0.14 * Math.sin(vx * 4.1 + seed + k) * Math.sin(vy * 3.7 + k * 1.3) + 0.08 * Math.sin(vz * 5.3 + vx * 2.1 + seed * 0.7);
      p.setXYZ(i, x + vx * r * n, y + vy * r * n * 0.9, z + vz * r * n);
    }
    return g;
  }));
}

function aptTex() {
  return hiTex(256, 128, (g, W, Hh) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, Hh);
    g.fillStyle = '#ece5da'; g.fillRect(0, Hh - 26, W, 26);
    const cols = 8, cw = W / cols;
    for (let r = 0; r < 4; r++) for (let c = 0; c < cols; c++) { const x = c * cw + cw * 0.28, y = 8 + r * 22; g.fillStyle = '#fcfcfc'; g.fillRect(x - 2, y - 2, cw * 0.44 + 4, 17); g.fillStyle = '#5f6d86'; g.fillRect(x, y, cw * 0.44, 13); }
    g.fillStyle = '#3d4658'; g.fillRect(0, 27, W, 2.5); g.fillRect(0, 71, W, 2.5);
    for (let c = 0; c < cols; c++) { g.fillStyle = '#46526a'; g.fillRect(c * cw + cw * 0.2, Hh - 22, cw * 0.6, 20); }
    haussDetail(g, W, Hh);
  });
}
function homeTex() {
  return hiTex(128, 128, (g, S) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, S, S);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      const x = 14 + c * 38, y = 14 + r * 42;
      g.fillStyle = '#7d8c80'; g.fillRect(x - 8, y, 6, 26); g.fillRect(x + 24, y, 6, 26);
      g.fillStyle = '#fafafa'; g.fillRect(x - 1, y - 1, 24, 28); g.fillStyle = '#4d5a70'; g.fillRect(x + 1, y + 1, 20, 24);
    }
    g.fillStyle = '#8a5a3a'; g.fillRect(54, 100, 20, 28);
    for (let i = 0; i < 40; i++) { const x = Math.random() * S, y = Math.random() * S, r = 8 + Math.random() * 22, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, Math.random() < 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(90,70,50,0.07)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      const x = 14 + c * 38, y = 14 + r * 42;
      panes(g, x + 1, y + 1, 20, 24); g.fillStyle = 'rgba(255,255,255,0.95)'; g.fillRect(x - 3, y + 27, 28, 2);
      g.fillStyle = 'rgba(0,0,0,0.14)'; for (const sx of [x - 8, x + 24]) for (let k = 2; k < 26; k += 3) g.fillRect(sx, y + k, 6, 0.7);
    }
    const eg = g.createLinearGradient(0, 0, 0, 8); eg.addColorStop(0, 'rgba(40,30,20,0.25)'); eg.addColorStop(1, 'rgba(40,30,20,0)'); g.fillStyle = eg; g.fillRect(0, 0, S, 8);
    g.fillStyle = 'rgba(80,70,60,0.18)'; g.fillRect(0, S - 7, S, 7);
    g.fillStyle = 'rgba(0,0,0,0.2)'; for (const [dx, dy] of [[56, 103], [65, 103], [56, 115], [65, 115]]) g.fillRect(dx, dy, 7, 10);
    g.fillStyle = '#d9b46a'; g.fillRect(68, 113, 2, 2);
    grain(g, S, S, 900, 0.07);
  });
}
function shopTex() {
  return hiTex(128, 128, (g, S) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, S, S);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { g.fillStyle = '#56637a'; g.fillRect(8 + c * 30, 10 + r * 30, 18, 20); }
    g.fillStyle = '#d9d2c6'; g.fillRect(0, 74, S, 6);
    g.fillStyle = '#3f566f'; g.fillRect(4, 84, S - 8, 44);
    g.fillStyle = '#e8eef3'; for (let c = 1; c < 4; c++) g.fillRect(c * 32 - 1, 84, 3, 44);
    g.strokeStyle = 'rgba(80,65,45,0.07)'; g.lineWidth = 0.6; for (let y = 4; y < 72; y += 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke(); }
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const x = 8 + c * 30, y = 10 + r * 30; panes(g, x, y, 18, 20); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(x - 2, y + 20, 22, 1.6); }
    const gr = g.createLinearGradient(4, 84, 60, 128); gr.addColorStop(0, 'rgba(255,255,255,0.3)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.05)'); gr.addColorStop(1, 'rgba(255,255,255,0.15)'); g.fillStyle = gr; g.fillRect(4, 84, S - 8, 44);
    g.fillStyle = 'rgba(255,230,180,0.22)'; g.fillRect(4, 110, S - 8, 18);
    grain(g, S, S, 700);
  });
}
function restTex() {
  return hiTex(128, 64, (g, W, Hh) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, Hh);
    for (let c = 0; c < 4; c++) { g.fillStyle = '#5b4a3c'; g.fillRect(10 + c * 30, 6, 16, 14); }
    g.fillStyle = '#d9a463'; g.fillRect(4, 30, W - 8, 34);
    g.fillStyle = '#5b3f2c'; for (let c = 1; c < 4; c++) g.fillRect(c * 32 - 1, 30, 3, 34);
    for (let c = 0; c < 4; c++) { panes(g, 10 + c * 30, 6, 16, 14); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(8 + c * 30, 21, 20, 1.4); }
    const wg = g.createLinearGradient(0, 30, 0, 64); wg.addColorStop(0, 'rgba(255,240,200,0.3)'); wg.addColorStop(1, 'rgba(120,60,20,0.15)'); g.fillStyle = wg; g.fillRect(4, 30, W - 8, 34);
    grain(g, W, Hh, 500);
  });
}
function barTex(em) {
  return canvasTex(128, 128, (g, S) => {
    g.fillStyle = em ? '#000000' : '#ffffff'; g.fillRect(0, 0, S, S);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { g.fillStyle = em ? ((r + c) % 2 ? '#ffffff' : '#000000') : '#3a3030'; g.fillRect(12 + c * 38, 12 + r * 30, 24, 18); }
    g.fillStyle = em ? '#ffe2b0' : '#2a2020'; g.fillRect(6, 82, S - 12, 46);
    if (!em) grain(g, S, S, 600, 0.08);
  });
}
function officeTex() {
  return canvasTex(128, 256, (g, W, Hh) => {
    g.fillStyle = '#b4cde2'; g.fillRect(0, 0, W, Hh);
    for (let y = 0; y < Hh; y += 16) for (let x = 0; x < W; x += 21) { g.fillStyle = (x * 7 + y * 3) % 5 === 0 ? '#8eadc8' : '#c3d8ea'; g.fillRect(x + 1, y + 1, 19, 13); }
    g.fillStyle = '#eef4f9'; for (let y = 0; y < Hh; y += 16) g.fillRect(0, y, W, 2);
    g.fillStyle = 'rgba(90,110,130,0.35)'; for (let x = 0; x < W; x += 21) g.fillRect(x, 0, 1, Hh);
    const sh = g.createLinearGradient(0, 0, W, Hh); sh.addColorStop(0, 'rgba(255,255,255,0.25)'); sh.addColorStop(0.4, 'rgba(255,255,255,0)'); sh.addColorStop(0.7, 'rgba(255,255,255,0.12)'); sh.addColorStop(1, 'rgba(0,0,0,0.05)'); g.fillStyle = sh; g.fillRect(0, 0, W, Hh);
  });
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
function parisTree(r, style) {
  const wood = [], leaf = [], th = style ? 0.62 : 0.5, nb = style ? 4 : 5, a0 = r() * 6.283;
  wood.push(limb(V3(0, -0.02, 0), V3(0.015, th, 0), 0.07, 0.048, 7));
  for (let k = 0; k < nb; k++) {
    const a = a0 + k * 6.283 / nb + (r() - 0.5) * 0.5, y0 = th * (0.7 + 0.3 * k / nb), rad = (style ? 0.22 : 0.27) + r() * 0.06, y1 = th + (style ? 0.3 : 0.2) + r() * 0.12;
    const st = V3(0, y0, 0), end = V3(Math.cos(a) * rad, y1, Math.sin(a) * rad), mid = st.clone().lerp(end, 0.6), ta = a + (r() < 0.5 ? 0.8 : -0.8);
    const te = V3(mid.x + Math.cos(ta) * 0.14, mid.y + 0.13, mid.z + Math.sin(ta) * 0.14);
    wood.push(limb(st, end, 0.036, 0.018, 5), limb(mid, te, 0.016, 0.008, 4));
    leaf.push(clumpG(end.x * 1.08, end.y + 0.06, end.z * 1.08, (style ? 0.18 : 0.19) + r() * 0.04, k * 3.1 + 1), clumpG(te.x, te.y + 0.05, te.z, 0.11 + r() * 0.03, k * 5.7 + 2, 0));
  }
  wood.push(limb(V3(0.015, th, 0), V3(0.03, th + (style ? 0.5 : 0.34), 0), 0.045, 0.02, 5));
  leaf.push(clumpG(0.03, th + (style ? 0.6 : 0.44), 0, style ? 0.22 : 0.23, 9.3));
  return { wood: mergeNI(wood), leaf: mergeNI(leaf) };
}
// skyscraper facades: grid curtain wall, ribbon windows, vertical fins (+ lit-window emissive maps)
function facadeSet(kind, R) {
  const W = 128, Hh = 256, fh = 32, c1 = document.createElement('canvas'), c2 = document.createElement('canvas');
  c1.width = c2.width = W; c1.height = c2.height = Hh;
  const g = c1.getContext('2d'), e = c2.getContext('2d'), glass = (l) => 'rgb(' + (l - 12) + ',' + l + ',' + (l + 16) + ')';
  g.fillStyle = '#f5f6f7'; g.fillRect(0, 0, W, Hh); e.fillStyle = '#000000'; e.fillRect(0, 0, W, Hh); e.fillStyle = '#ffffff';
  for (let r = 0; r < 8; r++) {
    const y = r * fh;
    if (kind === 0) for (let c = 0; c < 4; c++) {
      const x = c * 32;
      g.fillStyle = glass((150 + R() * 60) | 0); g.fillRect(x + 2, y + 2, 28, fh - 4);
      const gr = g.createLinearGradient(x, y, x + 32, y + fh); gr.addColorStop(0, 'rgba(255,255,255,0.35)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x + 2, y + 2, 28, fh - 4);
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(x + 15.5, y + 2, 1, fh - 4);
      if (R() < 0.2) e.fillRect(x + 2, y + 2, 28, fh - 4);
    } else if (kind === 1) {
      g.fillStyle = '#ffffff'; g.fillRect(0, y, W, 11); g.fillStyle = 'rgba(0,0,0,0.14)'; g.fillRect(0, y + 11, W, 1);
      g.fillStyle = glass((140 + R() * 50) | 0); g.fillRect(0, y + 12, W, fh - 12);
      g.fillStyle = 'rgba(255,255,255,0.75)'; for (let x = 0; x < W; x += 16) g.fillRect(x, y + 12, 1, fh - 12);
      for (let x = 0; x < W; x += 16) if (R() < 0.22) e.fillRect(x + 1, y + 12, 15, fh - 12);
    } else {
      g.fillStyle = glass((130 + R() * 50) | 0); g.fillRect(0, y, W, fh); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(0, y + fh - 2, W, 2);
      for (let x = 0; x < W; x += 16) if (R() < 0.2) e.fillRect(x + 5, y + 2, 11, fh - 4);
    }
  }
  if (kind === 0) { g.fillStyle = '#ffffff'; for (let r = 0; r <= 8; r++) g.fillRect(0, r * fh - 1.5, W, 3); for (let c = 0; c <= 4; c++) g.fillRect(c * 32 - 1.5, 0, 3, Hh); }
  if (kind === 2) for (let x = 0; x < W; x += 16) { g.fillStyle = '#ffffff'; g.fillRect(x, 0, 4, Hh); g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(x + 4, 0, 1, Hh); }
  const mk = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(1 / 2.4, 1 / 2.6); return t; };
  return { map: mk(c1), em: mk(c2) };
}
const FUV = [
  '#include <uv_vertex>',
  'vec4 fwP = vec4(position, 1.0); vec3 fwN = normal; float fsx = 1.0;',
  '#ifdef USE_INSTANCING',
  '  mat3 fim = mat3(instanceMatrix); vec3 fs2 = vec3(dot(fim[0], fim[0]), dot(fim[1], fim[1]), dot(fim[2], fim[2]));',
  '  fwP = instanceMatrix * fwP; fwN = fim * (normal / fs2); fsx = sqrt(fs2.x);',
  '#endif',
  'fwP = modelMatrix * fwP; fwN = normalize(mat3(modelMatrix) * fwN);',
  '#ifdef FAC_ROUND',
  '  vec2 fuv = vec2(uv.x * 3.14159 * fsx, fwP.y);',
  '#else',
  '  vec2 fuv = vec2(dot(fwP.xz, normalize(vec2(-fwN.z, fwN.x) + 1e-5)), fwP.y);',
  '#endif',
  'if (abs(fwN.y) > 0.6) fuv = vec2(0.02);',
  '#ifdef USE_MAP',
  '  vMapUv = (mapTransform * vec3(fuv, 1.0)).xy;',
  '#endif',
  '#ifdef USE_EMISSIVEMAP',
  '  vEmissiveMapUv = (emissiveMapTransform * vec3(fuv, 1.0)).xy;',
  '#endif'
].join('\n');
function facMat(set, round) {
  const m = new THREE.MeshStandardMaterial({ map: set.map, emissiveMap: set.em, emissive: 0xffc98e, emissiveIntensity: 0, roughness: 0.42, metalness: 0.18, envMapIntensity: 0.75 });
  if (round) m.defines = { FAC_ROUND: '' };
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', FUV); };
  m.customProgramCacheKey = () => (round ? 'facR' : 'fac');
  return m;
}

export function createParis(renderer, H) {
  const scene = new THREE.Scene();
  const FOG = new THREE.Color(0xf9c39a), VEIL = new THREE.Color(0xfff8f1);
  scene.fog = new THREE.Fog(0xfff8f1, 0.5, 9);
  const env = H.makeEnv(renderer, [0x6a7bc4, 0xffc29a, 0x7a6a78]);
  scene.environment = env;
  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 600);
  const R = H.rng(77), rr = (a, b) => a + (b - a) * R();

  const SUN = new THREE.Vector3(0.5, 0.15, -0.866).normalize();
  const hemi = new THREE.HemisphereLight(0xffc9a8, 0x6d6a8a, 0.95);
  const key = new THREE.DirectionalLight(0xffb36e, 2.5);
  key.position.set(0.5, 0.38, -0.866).normalize().multiplyScalar(60); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 140 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03;
  const rim = new THREE.DirectionalLight(0x9fb0ff, 0.6); rim.position.set(-14, 10, 18);
  scene.add(hemi, key, rim);

  const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.9, envMapIntensity: 0.6 }, o));
  const off = (m, f) => { m.polygonOffset = true; m.polygonOffsetFactor = f; m.polygonOffsetUnits = f; return m; };
  const wn = waterNormals(), streak = streakTex(R), leaf = leafTex(R), pave = pavingTex();
  leaf.repeat.set(3, 2); pave.repeat.set(1 / 1.6, 1 / 1.6);
  const WUV = `#include <uv_vertex>
    vec4 wuvP = vec4(position, 1.0);
    #ifdef USE_INSTANCING
      wuvP = instanceMatrix * wuvP;
    #endif
    wuvP = modelMatrix * wuvP;
    #ifdef USE_MAP
      vMapUv = (mapTransform * vec3(wuvP.x, -wuvP.z, 1.0)).xy;
    #endif
    #ifdef USE_BUMPMAP
      vBumpMapUv = (bumpMapTransform * vec3(wuvP.x, -wuvP.z, 1.0)).xy;
    #endif`;
  const wuv = (m) => { m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', WUV); }; m.customProgramCacheKey = () => 'wuv'; return m; };
  const streak2 = streak.clone(); streak2.needsUpdate = true; streak2.repeat.set(1.4, 0.8);
  const foamT = foamTex(), zinc = zincTex(), clay = clayTex(), conc = concreteTex(), grav = gravelTex(), gLawn = grassTexP(true), gGard = grassTexP(false), noiseT = noiseTex(), qRoad = quayRoadTex();
  conc.repeat.set(0.4, 0.4); grav.repeat.set(1.1, 1.1); gLawn.repeat.set(1 / 1.6, 1 / 1.6); gGard.repeat.set(1 / 1.4, 1 / 1.4); noiseT.repeat.set(0.8, 0.8);
  const hausT = hausTex();
  const wn2 = wn.clone(); wn2.needsUpdate = true; wn2.repeat.set(1.5, 4);
  const M = {
    city: std(0xe6e0d4, { map: conc }), lawn: wuv(off(std(0x8cc95a, { map: gLawn, bumpMap: gLawn, bumpScale: 0.8 }), -2)), gravel: wuv(off(std(0xffffff, { roughness: 1, map: grav }), -3)),
    road: off(new THREE.MeshStandardMaterial({ map: qRoad, roughness: 0.85, envMapIntensity: 0.5 }), -1), stone: std(0xe9e2d4, { roughness: 0.75 }), coping: off(std(0xeee7da, { roughness: 0.75 }), -2),
    quay: std(0xcdbfa6, { roughness: 0.9, side: THREE.DoubleSide }),
    pave: wuv(off(new THREE.MeshStandardMaterial({ map: pave, bumpMap: pave, bumpScale: 0.6, roughness: 0.85, envMapIntensity: 0.5 }), -2)),
    river: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.14, metalness: 0.05, normalMap: wn, normalScale: new THREE.Vector2(0.9, 0.9), emissive: 0x0b3f94, emissiveIntensity: 0.3, transparent: true, opacity: 0.88, envMapIntensity: 0.75, side: THREE.DoubleSide }),
    flow: new THREE.MeshBasicMaterial({ map: streak, color: 0xdff6ff, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide }),
    flow2: new THREE.MeshBasicMaterial({ map: streak2, color: 0xa8e4ff, transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide }),
    foamE: new THREE.MeshBasicMaterial({ map: foamT, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide }),
    pool: off(std(0x8fd3f2, { roughness: 0.06, metalness: 0.2, normalMap: wn2, envMapIntensity: 1.4 }), -4),
    jet: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xdff3ff, emissiveIntensity: 0.6, roughness: 0.3, transparent: true, opacity: 0.78, depthWrite: false }),
    foam: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false }),
    haus: new THREE.MeshStandardMaterial({ map: hausT, bumpMap: hausT, bumpScale: 0.6, roughness: 0.85, envMapIntensity: 0.5 }),
    roof: std(0x8f9cb1, { flatShading: true, roughness: 0.55, metalness: 0.2, map: zinc, bumpMap: zinc, bumpScale: 1 }), cornice: std(0xfaf5ea), chimney: std(0xc98a62),
    canopy: new THREE.MeshStandardMaterial({ map: leaf, bumpMap: leaf, bumpScale: 3, roughness: 0.85, envMapIntensity: 0.5 }),
    trunk: std(0x7a5338),
    white: std(0xffffff, { roughness: 0.5 }), coral: std(0xff6a3d, { roughness: 0.6 }), navy: std(0x0b2545, { roughness: 0.5 }), iron: std(0x2a3346, { roughness: 0.5 }),
    glass: std(0xa9d6ef, { roughness: 0.08, metalness: 0.3, envMapIntensity: 1.3 }),
    fence: new THREE.MeshPhysicalMaterial({ color: 0xd6eef8, roughness: 0.05, transparent: true, opacity: 0.35, envMapIntensity: 1.2 }),
    cafe: std(0xf3e6cc), stripe: new THREE.MeshStandardMaterial({ map: stripeTex(), roughness: 0.8, side: THREE.DoubleSide }),
    track: wuv(off(std(0xd9644a, { map: noiseT }), -2)), field: wuv(off(std(0x7fbf55, { map: gLawn, bumpMap: gLawn, bumpScale: 0.8 }), -3)), car: std(0xffffff, { roughness: 0.35, metalness: 0.4 }),
  };
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), Yax = new THREE.Vector3(0, 1, 0);
  const shade = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
  const flat = (x0, x1, z0, z1, mat, y = 0.004) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2), mat); m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true; scene.add(m); return m; };
  const boxAt = (w, h, d, x, y, z, mat, parent = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };

  // Seine
  const RW = 5;
  const curve = new THREE.CatmullRomCurve3([[-220, -70], [-110, -38], [-60, -14], [-28, 2], [0, 8.5], [28, 14], [60, 24], [110, 44], [220, 70]].map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  const NS = 600, LEN = curve.getLength(), CP = [], CN = [];
  for (let i = 0; i <= NS; i++) { const u = i / NS; CP.push(curve.getPointAt(u)); const t = curve.getTangentAt(u); CN.push(new THREE.Vector3(-t.z, 0, t.x).normalize()); }
  const ribbon = (a, b, y, mat, vS, uS) => {
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= NS; i++) { const p = CP[i], n = CN[i], s = LEN * i / NS; pos.push(p.x + n.x * a, y, p.z + n.z * a, p.x + n.x * b, y, p.z + n.z * b); uv.push(0, s / vS, uS, s / vS); }
    for (let i = 0; i < NS; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; scene.add(m); return m;
  };
  const wallR = (o, y0, y1, mat) => {
    const pos = [], idx = [];
    for (let i = 0; i <= NS; i++) { const p = CP[i], n = CN[i]; pos.push(p.x + n.x * o, y0, p.z + n.z * o, p.x + n.x * o, y1, p.z + n.z * o); }
    for (let i = 0; i < NS; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; scene.add(m); return m;
  };
  const bank = (sign, far) => {
    const pts = [];
    for (let i = 0; i <= NS; i++) { const p = CP[i], n = CN[i]; pts.push(new THREE.Vector2(p.x + n.x * sign * RW / 2, -(p.z + n.z * sign * RW / 2))); }
    const e = pts[pts.length - 1], s0 = pts[0], F = far * 12;
    pts.push(new THREE.Vector2(3000, e.y), new THREE.Vector2(3000, F), new THREE.Vector2(-3000, F), new THREE.Vector2(-3000, s0.y));
    const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts)).rotateX(-Math.PI / 2), M.city); m.receiveShadow = true; scene.add(m);
  };
  bank(-1, 260); bank(1, -260);
  const river = (() => {
    const NC = 8, pos = [], uv = [], col = [], idx = [], DEEP = new THREE.Color(0x0f4fb5), MIDC = new THREE.Color(0x2178d4), SHAL = new THREE.Color(0x58bde6), c = new THREE.Color();
    for (let i = 0; i <= NS; i++) {
      const p = CP[i], n = CN[i], s = LEN * i / NS;
      for (let j = 0; j <= NC; j++) {
        const f = j / NC, a = -RW / 2 + RW * f, e = Math.abs(f - 0.5) * 2;
        pos.push(p.x + n.x * a, WY, p.z + n.z * a); uv.push(f * RW / 3, s / 3);
        c.copy(DEEP).lerp(MIDC, sstep(0.15, 0.7, e)).lerp(SHAL, sstep(0.72, 1, e)); col.push(c.r, c.g, c.b);
      }
    }
    for (let i = 0; i < NS; i++) for (let j = 0; j < NC; j++) { const a = i * (NC + 1) + j, b = a + NC + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, M.river); scene.add(m); return m;
  })();
  river.renderOrder = 2;
  const flowM = ribbon(-RW / 2, RW / 2, WY + 0.01, M.flow, 5, RW / 2.5); flowM.renderOrder = 3; flowM.receiveShadow = false;
  const flowM2 = ribbon(-RW / 2 + 0.2, RW / 2 - 0.2, WY + 0.014, M.flow2, 8, RW / 1.6); flowM2.renderOrder = 4; flowM2.receiveShadow = false;
  for (const [a, b] of [[-RW / 2 + 0.34, -RW / 2], [RW / 2 - 0.34, RW / 2]]) { const f = ribbon(a, b, WY + 0.018, M.foamE, 3, 1); f.renderOrder = 5; f.receiveShadow = false; }
  wallR(-RW / 2, 0, WY - 0.4, M.quay); wallR(RW / 2, 0, WY - 0.4, M.quay);
  ribbon(-RW / 2 - 0.14, -RW / 2, 0.01, M.coping, 4, 1); ribbon(RW / 2, RW / 2 + 0.14, 0.01, M.coping, 4, 1);
  ribbon(-RW / 2 - 1.45, -RW / 2 - 0.2, 0.006, M.road, 4, 1); ribbon(RW / 2 + 0.2, RW / 2 + 1.3, 0.006, M.road, 4, 1);

  // Pont d'Iéna
  {
    const g = new THREE.Group(), len = 6.6, wd = 1.5, base = WY - 0.3, top = 0.06, n = 5, span = len / n;
    const sh = new THREE.Shape(); sh.moveTo(-len / 2, base); sh.lineTo(len / 2, base); sh.lineTo(len / 2, top); sh.lineTo(-len / 2, top); sh.closePath();
    for (let i = 0; i < n; i++) {
      const cx = -len / 2 + span * (i + 0.5), hw = span * 0.42, rise = top - 0.1 - base, p = new THREE.Path();
      for (let k = 0; k <= 18; k++) { const a = Math.PI * (1 - k / 18), x = cx + Math.cos(a) * hw, y = base + Math.sin(a) * rise; k ? p.lineTo(x, y) : p.moveTo(x, y); }
      p.closePath(); sh.holes.push(p);
    }
    const geo = new THREE.ExtrudeGeometry(sh, { depth: wd, bevelEnabled: false, curveSegments: 4 }); geo.translate(0, 0, -wd / 2); geo.rotateY(Math.PI / 2);
    g.add(new THREE.Mesh(geo, M.stone));
    boxAt(wd * 0.72, 0.012, len, 0, top + 0.006, 0, M.road, g);
    for (const sx of [-1, 1]) {
      boxAt(0.06, 0.07, len, sx * (wd / 2 - 0.03), top + 0.035, 0, M.stone, g);
      for (const sz of [-1, 1]) { boxAt(0.16, 0.2, 0.16, sx * (wd / 2 - 0.08), top + 0.1, sz * (len / 2 - 0.1), M.stone, g); boxAt(0.08, 0.1, 0.12, sx * (wd / 2 - 0.08), top + 0.25, sz * (len / 2 - 0.1), M.iron, g); }
      for (let k = -2; k <= 2; k++) { const l = boxAt(0.016, 0.22, 0.016, sx * (wd / 2 - 0.03), top + 0.18, k * 1.2, M.iron, g); }
    }
    g.position.set(0, 0, 8.5); shade(g); scene.add(g);
  }

  // Tower on its podium
  boxAt(9.3, 0.04, 9.3, 0, 0.02, 0, M.stone);
  boxAt(8.9, 0.08, 8.9, 0, 0.04, 0, M.stone);
  flat(-4.4, 4.4, -4.4, 4.4, M.pave, 0.081);
  const tower = shade(buildTower()); tower.position.y = 0.08; scene.add(tower);
  const mirror = tower.clone(); mirror.scale.y = -1; mirror.position.y = 2 * WY - 0.08;
  mirror.traverse((o) => { o.castShadow = o.receiveShadow = false; }); scene.add(mirror);
  for (const [ax, az, ang] of [[0, 4.3, 0], [0, -4.3, 0], [4.3, 0, Math.PI / 2], [-4.3, 0, Math.PI / 2]]) for (const sgn of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.16, 0.025), M.fence);
    const t = sgn * 2.7; m.position.set(ax + (ang ? 0 : t), 0.16, az + (ang ? t : 0)); m.rotation.y = ang; scene.add(m);
  }
  for (const sx of [-1, 1]) { boxAt(0.42, 0.22, 0.3, sx * 3.4, 0.19, -3.4, M.cafe); boxAt(0.5, 0.04, 0.38, sx * 3.4, 0.32, -3.4, M.navy); }

  // gardens & parks
  flat(-4.6, 4.6, -44, -4.6, M.lawn); flat(-0.9, 0.9, -44, -4.6, M.gravel, 0.008); flat(-4.6, 4.6, -25.6, -24.6, M.gravel, 0.008);
  for (const sx of [-1, 1]) { flat(sx < 0 ? -7.2 : 4.6, sx < 0 ? -4.6 : 7.2, -44, -4.6, M.gravel, 0.008); flat(sx < 0 ? -8.6 : 4.6, sx < 0 ? -4.6 : 8.6, -4.6, 3.8, M.lawn); }
  flat(-1.0, 1.0, 4.4, 5.0, M.gravel, 0.008);
  flat(-6.6, -1.25, 14.2, 21.8, M.lawn); flat(1.25, 6.6, 14.2, 21.8, M.lawn);
  flat(-1.25, 1.25, 12.4, 21.8, M.pave, 0.006); flat(-6.6, 6.6, 21.8, 26, M.pave, 0.006);
  flat(10.5, 17.5, -12.2, -7.8, M.track); flat(11.2, 16.8, -11.6, -8.4, M.field, 0.012);

  // fountains
  flat(-1.0, 1.0, 14.6, 20.4, M.pool, 0.035);
  boxAt(2.12, 0.06, 0.06, 0, 0.04, 14.57, M.stone); boxAt(2.12, 0.06, 0.06, 0, 0.04, 20.43, M.stone);
  boxAt(0.06, 0.06, 5.9, -1.03, 0.04, 17.5, M.stone); boxAt(0.06, 0.06, 5.9, 1.03, 0.04, 17.5, M.stone);
  const jets = [], jetGeo = new THREE.CylinderGeometry(0.012, 0.024, 1, 6).translate(0, 0.5, 0);
  for (const x of [-0.6, 0, 0.6]) for (let z = 15.0; z < 20.1; z += 0.46) jets.push({ x, z, h: x === 0 ? rr(0.4, 0.55) : rr(0.22, 0.32), p: R() * 6 });
  const jetMesh = new THREE.InstancedMesh(jetGeo, M.jet, jets.length); jetMesh.frustumCulled = false; scene.add(jetMesh);
  const arcTube = (a, b, h, r) => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, new THREE.Vector3((a.x + b.x) / 2, h, (a.z + b.z) / 2), b), 16, r, 5, false);
  const arcs = [];
  for (const x of [-0.8, -0.4, 0, 0.4, 0.8]) { const m = new THREE.Mesh(arcTube(new THREE.Vector3(x, 0.06, 20.3), new THREE.Vector3(x * 0.6, 0.04, 17.6), 0.95, 0.014), M.jet); scene.add(m); arcs.push(m); }
  const centerJets = [];
  const roundFountain = (x, z, r, n) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 6, 36).rotateX(Math.PI / 2), M.stone); rim.position.y = 0.06; rim.castShadow = true; g.add(rim);
    const w = new THREE.Mesh(new THREE.CircleGeometry(r, 36).rotateX(-Math.PI / 2), M.pool); w.position.y = 0.045; g.add(w);
    const f = new THREE.Mesh(new THREE.CircleGeometry(r * 0.32, 20).rotateX(-Math.PI / 2), M.foam); f.position.y = 0.05; g.add(f);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.05, 1, 8).translate(0, 0.5, 0), M.jet); c.position.y = 0.05; c.scale.y = r * 0.8; g.add(c); centerJets.push({ m: c, h: r * 0.8, p: R() * 6 });
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; g.add(new THREE.Mesh(arcTube(new THREE.Vector3(Math.cos(a) * r * 0.2, 0.08, Math.sin(a) * r * 0.2), new THREE.Vector3(Math.cos(a) * r * 0.8, 0.05, Math.sin(a) * r * 0.8), r * 0.55, 0.01), M.jet)); }
  };
  roundFountain(-2.9, 23.4, 0.75, 6); roundFountain(2.9, 23.4, 0.75, 6); roundFountain(0, -16, 1.3, 10);

  // cafés & restaurants
  const umbGeo = new THREE.ConeGeometry(0.15, 0.07, 10), poleGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.18, 4), tabGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.012, 8);
  const cafe = (x, z, ry, y = 0) => {
    const g = new THREE.Group();
    boxAt(1.1, 0.42, 0.62, 0, 0.21, 0, M.cafe, g);
    boxAt(1.0, 0.2, 0.02, 0, 0.16, 0.315, M.glass, g);
    boxAt(1.18, 0.04, 0.7, 0, 0.44, 0, M.navy, g);
    const aw = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.32), M.stripe); aw.position.set(0, 0.35, 0.43); aw.rotation.x = -1.0; g.add(aw);
    for (let i = 0; i < 6; i++) {
      const ux = -0.4 + (i % 3) * 0.4, uz = 0.78 + Math.floor(i / 3) * 0.32;
      const pole = new THREE.Mesh(poleGeo, M.iron); pole.position.set(ux, 0.09, uz); g.add(pole);
      const u = new THREE.Mesh(umbGeo, i % 2 ? M.white : M.coral); u.position.set(ux, 0.2, uz); g.add(u);
      const t = new THREE.Mesh(tabGeo, M.white); t.position.set(ux, 0.07, uz); g.add(t);
    }
    g.position.set(x, y, z); g.rotation.y = ry; shade(g); scene.add(g);
  };
  cafe(-3.35, 2.9, 0, 0.08); cafe(3.35, 2.9, 0, 0.08);
  cafe(-3.9, 13.45, Math.PI); cafe(4.3, 13.5, Math.PI);
  cafe(-8.0, -12, Math.PI / 2); cafe(8.0, -21, -Math.PI / 2); cafe(-8.0, -31, Math.PI / 2);

  // city: street grid, blocks of mixed buildings
  const distRiver = (x, z) => { let m = 1e9; for (let i = 0; i <= NS; i += 3) { const pp = CP[i], d = (pp.x - x) * (pp.x - x) + (pp.z - z) * (pp.z - z); if (d < m) m = d; } return Math.sqrt(m); };
  const EXC = [[-9.2, 9.2, -51, 5.5], [-7.6, 7.6, 9, 30], [9.5, 18.5, -13.2, -6.8], [-31.5, -20.5, -27.5, -16.5], [20.5, 29.5, 22, 31]];
  const ovl = (x0, x1, z0, z1) => EXC.some(([a0, a1, b0, b1]) => x1 > a0 && x0 < a1 && z1 > b0 && z0 < b1);
  const IN = {}, put = (k, x, y, z, th, sx, sy, sz, col, tilt = 0) => { (IN[k] || (IN[k] = [])).push([x, y, z, th, sx, sy, sz, col, tilt]); };
  const S = 6.5, RDW = 0.9, LOT = 5.0 / 3, roadSeen = new Set(), junc = new Set(), cityTrees = [];
  const pick = (arr) => arr[Math.floor(R() * arr.length)];
  const PAL = {
    apt: [0xfff8ec, 0xf3e6cf, 0xe9dcc6, 0xf6efe6, 0xe2d6c4, 0xfaf0dc, 0xefe2d0], zinc: [0xffffff, 0xe6ebf2, 0xd2d9e3, 0xc4ccd8],
    home: [0xf2c6c2, 0xc9dcc0, 0xf5dfa0, 0xc8dceb, 0xf0e2cf, 0xe8b996, 0xe3d3ef], tile: [0xc4673f, 0xb35a37, 0x5f6b7a, 0x8a5a3a, 0xd07a4a],
    shop: [0xffffff, 0xf7f3ec, 0xeef2f5, 0xf9efe2], front: [0x1f7a72, 0xd9a32b, 0xb7322c, 0x23324d, 0x3f7f45, 0xff6a3d, 0x6b3a7a],
    rest: [0xf3e2c7, 0xe7c7a5, 0xf6ead9, 0xdcb48d], bar: [0x6e2a35, 0x23324d, 0x2f4a3a, 0x2b2b2b, 0x4a2f5c],
    neon: [0xff4fa3, 0xffb340, 0x4fe3ff, 0xff5a4a, 0xa6ff6a], para: [0xff6a3d, 0xffffff, 0x0b2545, 0x2f8f6a, 0xf2c14e],
    office: [0xffffff, 0xdfe9f2, 0xcfe0ee], car: [0xffffff, 0x1d2230, 0xb7322c, 0x9aa3ad, 0x2c4f7c, 0xf2f2f2, 0x3f7f45],
  };
  const GLASS = [0xa9c4d8, 0x8fb0cf, 0x9db8d6, 0xc7d4df, 0xb3c6d6, 0xdde5ec, 0x98b6c8, 0xbfcbd6];
  const TRIM = [0xffffff, 0xd9a441, 0xc8cdd4, 0x2a3346, 0xb76e4b], TWA = 0.9, TW = {};
  const twPut = (k, x, y, z, ry, sx, sy, sz, col) => { (TW[k] || (TW[k] = [])).push([x, y, z, ry, sx, sy, sz, col]); };
  const skyTower = (x, z, w, d, h, ry) => {
    const st = R(), col = pick(GLASS), trim = pick(TRIM), fac = pick(['fGrid', 'fRibbon', 'fFins']), m = Math.min(w, d);
    if (st < 0.24) {
      twPut(fac + '|box', x, 0, z, ry, w, h, d, col); twPut('trim|box', x, h, z, ry, w * 1.04, 0.14, d * 1.04, trim);
      twPut('unit|box', x, h + 0.14, z, ry, w * 0.46, 0.28, d * 0.46, 0xb9bec5);
      if (R() < 0.6) twPut('trim|needle', x, h + 0.42, z, ry, 1, h * 0.14, 1, 0xffffff);
    } else if (st < 0.46) {
      const h1 = h * 0.56, h2 = h * 0.27, h3 = h * 0.17;
      twPut(fac + '|box', x, 0, z, ry, w, h1, d, col); twPut(fac + '|box', x, h1, z, ry, w * 0.76, h2, d * 0.76, col); twPut(fac + '|box', x, h1 + h2, z, ry, w * 0.52, h3, d * 0.52, col);
      twPut('trim|box', x, h1, z, ry, w * 1.02, 0.1, d * 1.02, trim); twPut('trim|box', x, h1 + h2, z, ry, w * 0.78, 0.1, d * 0.78, trim);
      twPut('trim|pyr', x, h, z, ry, w * 0.52, m * 0.5, d * 0.52, trim); twPut('trim|needle', x, h + m * 0.5, z, ry, 1, h * 0.12, 1, trim);
    } else if (st < 0.66) {
      twPut('fRibbonR|cyl', x, 0, z, ry, m, h, m, col); twPut('trim|cyl', x, h - 0.04, z, ry, m * 1.07, 0.24, m * 1.07, trim);
      twPut('trim|cyl', x, h * 0.62, z, ry, m * 1.04, 0.1, m * 1.04, trim); twPut('trim|needle', x, h + 0.2, z, ry, 1.2, h * 0.16, 1.2, 0xffffff);
    } else if (st < 0.84) {
      twPut(fac + '|twist', x, 0, z, ry, m, h, m, col); twPut('trim|box', x, h, z, ry - TWA, m * 1.03, 0.14, m * 1.03, trim);
      twPut('unit|box', x, h + 0.14, z, ry - TWA, m * 0.4, 0.3, m * 0.4, 0xb9bec5);
    } else {
      twPut('fFins|taper', x, 0, z, ry, w, h, d, col); twPut('trim|box', x, h, z, ry, w * 0.74, 0.1, d * 0.74, trim);
      twPut('trim|pyr', x, h + 0.1, z, ry, w * 0.72, h * 0.16, d * 0.72, trim); twPut('trim|needle', x, h * 1.16 + 0.1, z, ry, 1, h * 0.1, 1, 0xffffff);
    }
  };
  const typeAt = (x, z) => {
    if (Math.hypot(x - 48, z + 62) < 15) return 'office';
    const r = R(), dc = Math.hypot(x, z);
    if (dc < 26 || distRiver(x, z) < 14) return r < 0.22 ? 'rest' : r < 0.46 ? 'shop' : r < 0.56 ? 'bar' : r < 0.9 ? 'apt' : 'home';
    if (dc > 52) return r < 0.08 ? 'shop' : r < 0.12 ? 'rest' : r < 0.5 ? 'apt' : 'home';
    return r < 0.14 ? 'shop' : r < 0.22 ? 'rest' : r < 0.28 ? 'bar' : r < 0.72 ? 'apt' : 'home';
  };
  const build = (type, bx, bz, th) => {
    const c = Math.cos(th), s = Math.sin(th);
    const P = (k, lx, ly, lz, sx, sy, sz, col, tilt) => put(k, bx + lx * c + lz * s, ly, bz - lx * s + lz * c, th, sx, sy, sz, col, tilt);
    const tree = (lx, lz, sz) => cityTrees.push([bx + lx * c + lz * s, bz - lx * s + lz * c, sz]);
    if (type === 'apt') {
      const w = LOT * rr(0.9, 0.97), d = LOT * rr(0.86, 0.95), h = rr(0.95, 1.38), rh = rr(0.3, 0.42);
      P('aptBody', 0, 0, 0, w, h, d, pick(PAL.apt)); P('mansard', 0, h, 0, w * 1.02, rh, d * 1.02, pick(PAL.zinc)); P('cornice', 0, h, 0, w * 1.05, 0.04, d * 1.05, 0xffffff);
      P('chimney', -w * 0.28, h + rh * 0.9, rr(-0.15, 0.15) * d, 0.1, 0.18, 0.2, 0xc98a62); P('chimney', w * 0.28, h + rh * 0.9, rr(-0.15, 0.15) * d, 0.1, 0.18, 0.2, 0xc98a62);
    } else if (type === 'home') {
      const w = LOT * rr(0.62, 0.78), d = LOT * rr(0.55, 0.66), h = rr(0.42, 0.66), z0 = -LOT * 0.12;
      P('homeBody', 0, 0, z0, w, h, d, pick(PAL.home)); P('gable', 0, h, z0, w * 1.08, rr(0.26, 0.36), d * 1.1, pick(PAL.tile));
      P('chimney', w * 0.3, h + 0.14, z0, 0.08, 0.22, 0.08, 0xb36a48);
      P('garden', 0, 0.007, LOT * 0.33, LOT * 0.86, 1, LOT * 0.28, 0x8cc95a);
      if (R() < 0.55) tree(0, LOT * 0.34, 0.55);
    } else if (type === 'shop') {
      const w = LOT * rr(0.88, 0.96), d = LOT * rr(0.82, 0.92), h = rr(0.6, 0.86), col = pick(PAL.front);
      P('shopBody', 0, 0, 0, w, h, d, pick(PAL.shop)); P('flatRoof', 0, h, 0, w * 1.03, 0.04, d * 1.03, 0xb9bec5);
      P('front', 0, 0.11, d / 2 + 0.012, w * 0.94, 0.22, 0.03, col); P('awning', 0, 0.25, d / 2 + 0.1, w * 0.86, 0.018, 0.2, col, 0.35);
      if (R() < 0.4) P('unit', rr(-0.2, 0.2) * w, h + 0.04, rr(-0.2, 0.2) * d, 0.3, 0.1, 0.24, 0xd6dae0);
    } else if (type === 'rest') {
      const w = LOT * rr(0.84, 0.94), d = LOT * 0.6, h = rr(0.36, 0.5), z0 = -LOT * 0.17;
      P('restBody', 0, 0, z0, w, h, d, pick(PAL.rest)); P('gable', 0, h, z0, w * 1.05, 0.16, d * 1.08, pick(PAL.tile));
      P('stripe' + Math.floor(R() * 3), 0, h * 0.74, z0 + d / 2 + 0.13, w * 0.96, 0.016, 0.28, 0xffffff, 0.42);
      for (const ux of [-0.27, 0.27]) { P('pole', ux * w, 0, LOT * 0.3, 1, 1, 1, 0x2a3346); P('para', ux * w, 0.17, LOT * 0.3, 1, 1, 1, pick(PAL.para)); P('table', ux * w, 0.065, LOT * 0.3, 1, 1, 1, 0xffffff); }
    } else if (type === 'bar') {
      const w = LOT * rr(0.8, 0.92), d = LOT * rr(0.72, 0.86), h = rr(0.42, 0.58);
      P('barBody', 0, 0, 0, w, h, d, pick(PAL.bar)); P('flatRoof', 0, h, 0, w * 1.03, 0.04, d * 1.03, 0x6b6f76);
      P('sign', 0, h * 0.66, d / 2 + 0.015, w * 0.5, 0.06, 0.02, pick(PAL.neon)); P('awning', 0, h * 0.42, d / 2 + 0.08, w * 0.7, 0.016, 0.15, 0x1b1b1b, 0.3);
      if (R() < 0.5) for (const ux of [-0.25, 0.25]) P('table', ux * w, 0.065, d / 2 + 0.3, 1, 1, 1, 0x2a2a2a);
    } else {
      const w = LOT * rr(0.8, 0.92), d = LOT * rr(0.8, 0.92), h = Math.max(2.2, rr(3.2, 8) * (1 - Math.hypot(bx - 48, bz + 62) / 24));
      skyTower(bx, bz, w, d, h, th);
    }
  };
  for (let i = -13; i <= 13; i++) for (let j = -14; j <= 11; j++) {
    const cx = i * S, cz = j * S;
    if (Math.hypot(cx, cz) > 86) continue;
    const dr = distRiver(cx, cz);
    if (dr < RW / 2 + 1.0) continue;
    let n = 0;
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      const lx = cx + (a - 1) * LOT, lz = cz + (b - 1) * LOT;
      if (ovl(lx - 0.85, lx + 0.85, lz - 0.85, lz + 0.85) || Math.hypot(lx, lz) > 82) continue;
      if (dr < 14 && distRiver(lx, lz) < RW / 2 + 4.4) continue;
      if (a === 1 && b === 1 && R() < 0.55) { put('court', lx, 0.007, lz, 0, LOT * 0.8, 1, LOT * 0.8, 0x8cc95a); cityTrees.push([lx, lz, 0.7, 1]); n++; continue; }
      const th = a === 0 ? -Math.PI / 2 : a === 2 ? Math.PI / 2 : b === 0 ? Math.PI : 0;
      build(a === 1 && b === 1 ? 'apt' : typeAt(lx, lz), lx, lz, th);
      n++;
    }
    if (!n) continue;
    for (const [ex, ez, hor] of [[cx, cz - S / 2, 1], [cx, cz + S / 2, 1], [cx - S / 2, cz, 0], [cx + S / 2, cz, 0]]) {
      const key = ex.toFixed(1) + ',' + ez.toFixed(1);
      if (roadSeen.has(key)) continue; roadSeen.add(key);
      const hl = S / 2 + RDW / 2, x0 = hor ? ex - hl : ex - RDW / 2, x1 = hor ? ex + hl : ex + RDW / 2, z0 = hor ? ez - RDW / 2 : ez - hl, z1 = hor ? ez + RDW / 2 : ez + hl;
      if (ovl(x0, x1, z0, z1) || distRiver(ex, ez) < RW / 2 + 1.8) continue;
      put('road', ex, 0.004, ez, hor ? 0 : Math.PI / 2, S - RDW, 1, RDW, 0xffffff);
      for (const sg of [-1, 1]) { const jx = hor ? ex + sg * S / 2 : ex, jz = hor ? ez : ez + sg * S / 2, jk = jx.toFixed(1) + ',' + jz.toFixed(1); if (!junc.has(jk)) { junc.add(jk); put('junction', jx, 0.004, jz, 0, RDW, 1, RDW, 0xffffff); } }
      const th = hor ? 0 : Math.PI / 2, idx = Math.round((hor ? ez : ex) / S - 0.5);
      if (R() < 0.45) for (let k = 0, nc = 1 + Math.floor(R() * 3); k < nc; k++) {
        const t = rr(-S / 2 + 0.6, S / 2 - 0.6), side = R() < 0.5 ? -0.3 : 0.3, col = pick(PAL.car);
        const x = hor ? ex + t : ex + side, z = hor ? ez + side : ez + t;
        put('car', x, 0.006, z, th, 1, 1, 1, col); put('carTop', x, 0.006, z, th, 1, 1, 1, 0xffffff);
      }
      if (((idx % 3) + 3) % 3 === 0) for (let t = -S / 2 + 0.8; t < S / 2 - 0.4; t += 2.1) for (const side of [-0.62, 0.62]) cityTrees.push([hor ? ex + t : ex + side, hor ? ez + side : ez + t, 0.6]);
    }
  }
  const box0 = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), boxC = new THREE.BoxGeometry(1, 1, 1), flatG = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const rGeo = new THREE.CylinderGeometry(0.36 * Math.SQRT2, 0.5 * Math.SQRT2, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0);
  const gableG = new THREE.CylinderGeometry(0.57735, 0.57735, 1, 3, 1).rotateX(-Math.PI / 2).translate(0, 0.288675, 0).scale(1, 1 / 0.866, 1).rotateY(Math.PI / 2);
  const tmat = (t, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ map: t, roughness: 0.85, envMapIntensity: 0.5 }, o));
  const lawnI = wuv(off(std(0xffffff, { map: gGard, bumpMap: gGard, bumpScale: 0.8 }), -2));
  const AT = aptTex(), HT = homeTex(), ST = shopTex(), RT = restTex();
  const DEF = {
    aptBody: [box0, tmat(AT, { bumpMap: AT, bumpScale: 0.6 })], mansard: [rGeo, M.roof], cornice: [boxC, M.cornice], chimney: [box0, std(0xffffff)],
    homeBody: [box0, tmat(HT, { bumpMap: HT, bumpScale: 0.6 })], gable: [gableG, std(0xffffff, { flatShading: true, roughness: 0.75, map: clay, bumpMap: clay, bumpScale: 1.5 })], garden: [flatG, lawnI], court: [flatG, lawnI],
    shopBody: [box0, tmat(ST, { bumpMap: ST, bumpScale: 0.6 })], front: [boxC, std(0xffffff, { roughness: 0.55 })], awning: [boxC, std(0xffffff, { roughness: 0.7 })],
    flatRoof: [box0, std(0xffffff, { roughness: 0.8 })], unit: [box0, std(0xffffff, { roughness: 0.6, metalness: 0.3 })],
    restBody: [box0, tmat(RT, { bumpMap: RT, bumpScale: 0.6 })],
    stripe0: [boxC, tmat(stripeTex('#ff6a3d'))], stripe1: [boxC, tmat(stripeTex('#2f8f6a'))], stripe2: [boxC, tmat(stripeTex('#0b2545'))],
    pole: [new THREE.CylinderGeometry(0.008, 0.008, 0.17, 4).translate(0, 0.085, 0), std(0xffffff)], para: [new THREE.ConeGeometry(0.13, 0.07, 10), std(0xffffff, { roughness: 0.7 })], table: [tabGeo, std(0xffffff)],
    barBody: [box0, tmat(barTex(false), { emissiveMap: barTex(true), emissive: 0xffa850, emissiveIntensity: 0.9 })],
    sign: [boxC, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })],
    car: [new THREE.BoxGeometry(0.28, 0.07, 0.13).translate(0, 0.045, 0), std(0xffffff, { roughness: 0.35, metalness: 0.4 })], carTop: [new THREE.BoxGeometry(0.15, 0.055, 0.115).translate(-0.02, 0.1, 0), M.glass],
    road: [flatG, off(tmat(streetTex(), { roughness: 0.85 }), -1)],
    junction: [flatG, off(tmat(junctionTex(), { roughness: 0.85 }), -1)],
  };
  const qT = new THREE.Quaternion(), Xax = new THREE.Vector3(1, 0, 0), cc = new THREE.Color();
  for (const k in IN) {
    const def = DEF[k]; if (!def) continue;
    const list = IN[k], im = new THREE.InstancedMesh(def[0], def[1], list.length);
    list.forEach(([x, y, z, th, sx, sy, sz, col, tilt], i) => {
      q.setFromAxisAngle(Yax, th); if (tilt) q.multiply(qT.setFromAxisAngle(Xax, tilt));
      mtx.compose(ps.set(x, y, z), q, sc.set(sx, sy, sz)); im.setMatrixAt(i, mtx); im.setColorAt(i, cc.set(col));
    });
    const flatK = k === 'road' || k === 'junction' || k === 'garden' || k === 'court';
    im.castShadow = !flatK; im.receiveShadow = true; scene.add(im);
  }
  const dome = (() => {
    const g = new THREE.SphereGeometry(500, 64, 32), pa = g.attributes.position, cols = [], c = new THREE.Color(), v = new THREE.Vector3();
    const HOR = new THREE.Color(0xf9c39a), GLO = new THREE.Color(0xffb487), MID = new THREE.Color(0xe7928a), MAU = new THREE.Color(0x9a7fb0), ZEN = new THREE.Color(0x40569e), SC = new THREE.Color(0xffd9a0);
    for (let i = 0; i < pa.count; i++) {
      v.fromBufferAttribute(pa, i).normalize(); const y = v.y;
      if (y <= 0) c.copy(HOR);
      else if (y < 0.08) c.copy(HOR).lerp(GLO, y / 0.08);
      else if (y < 0.22) c.copy(GLO).lerp(MID, (y - 0.08) / 0.14);
      else if (y < 0.45) c.copy(MID).lerp(MAU, (y - 0.22) / 0.23);
      else c.copy(MAU).lerp(ZEN, Math.min(1, (y - 0.45) / 0.4));
      const sd = Math.max(0, v.dot(SUN)); c.lerp(SC, Math.min(0.85, Math.pow(sd, 10) * 0.8 + Math.pow(sd, 60) * 0.5));
      cols.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false, transparent: true, opacity: 0 }));
    m.renderOrder = -10; m.frustumCulled = false; scene.add(m); return m;
  })();
  const sunS = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xfff1cf, transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0 }));
  sunS.scale.setScalar(70); sunS.renderOrder = -9; scene.add(sunS);
  {
    const far = [], creams = PAL.apt, zincs = PAL.zinc;
    for (let gx = -232; gx <= 232; gx += 3.4) for (let gz = -232; gz <= 232; gz += 3.4) {
      const x = gx + rr(-0.4, 0.4), z = gz + rr(-0.4, 0.4), r = Math.hypot(x, z);
      if (r < 85 || r > 232 || R() < 0.16) continue;
      if (distRiver(x, z) < RW / 2 + 5) continue;
      far.push([x, z, rr(2.0, 2.8), rr(2.0, 2.8), rr(0.8, 1.45), rr(-0.08, 0.08)]);
    }
    const bm = new THREE.InstancedMesh(box0, DEF.aptBody[1], far.length), rm = new THREE.InstancedMesh(rGeo, M.roof, far.length);
    far.forEach(([x, z, w, d, h, ry], i) => {
      q.setFromAxisAngle(Yax, ry);
      mtx.compose(ps.set(x, 0, z), q, sc.set(w, h, d)); bm.setMatrixAt(i, mtx); bm.setColorAt(i, cc.set(creams[i % creams.length]));
      mtx.compose(ps.set(x, h, z), q, sc.set(w * 1.02, 0.36, d * 1.02)); rm.setMatrixAt(i, mtx); rm.setColorAt(i, cc.set(zincs[i % zincs.length]));
    });
    scene.add(bm, rm);
    for (const [cx, cz, n, hm] of [[62, -150, 14, 16], [-88, -176, 9, 12], [152, -96, 7, 11], [-170, -72, 6, 9], [18, -214, 7, 13], [-40, -98, 1, 9]]) {
      const got = [];
      for (let i = 0, t = 0; i < n && t < 90; t++) {
        const a = R() * Math.PI * 2, rd = n > 1 ? Math.sqrt(R()) * 15 : 0, x = cx + Math.cos(a) * rd, z = cz + Math.sin(a) * rd, w = rr(2.4, 4.2), d = rr(2.4, 4.2), mw = Math.max(w, d);
        if (got.some(([gx, gz, gw]) => Math.hypot(gx - x, gz - z) < (gw + mw) * 0.6)) continue;
        got.push([x, z, mw]); i++;
        skyTower(x, z, w, d, hm * (0.45 + 0.55 * (1 - rd / 16)) * rr(0.75, 1.05), R() * 0.6);
      }
    }
    const twistG = new THREE.BoxGeometry(1, 1, 1, 1, 18, 1).translate(0, 0.5, 0), tp = twistG.attributes.position;
    for (let i = 0; i < tp.count; i++) { const a = tp.getY(i) * TWA, x = tp.getX(i), z = tp.getZ(i); tp.setX(i, x * Math.cos(a) - z * Math.sin(a)); tp.setZ(i, x * Math.sin(a) + z * Math.cos(a)); }
    twistG.computeVertexNormals();
    const TGEO = { box: box0, twist: twistG, cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 32).translate(0, 0.5, 0), pyr: new THREE.ConeGeometry(0.5 * Math.SQRT2, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0), needle: new THREE.CylinderGeometry(0.012, 0.05, 1, 6).translate(0, 0.5, 0), taper: new THREE.CylinderGeometry(0.36 * Math.SQRT2, 0.5 * Math.SQRT2, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0) };
    const FS = [facadeSet(0, R), facadeSet(1, R), facadeSet(2, R)];
    const TMAT = { fGrid: facMat(FS[0]), fRibbon: facMat(FS[1]), fFins: facMat(FS[2]), fRibbonR: facMat(FS[1], true), trim: std(0xffffff, { roughness: 0.45, metalness: 0.3, envMapIntensity: 0.8 }), unit: DEF.unit[1] };
    for (const k in TW) {
      const [mk, gk] = k.split('|'), list = TW[k], im = new THREE.InstancedMesh(TGEO[gk], TMAT[mk], list.length);
      list.forEach(([x, y, z, ry, sx, sy, sz, col], i) => { q.setFromAxisAngle(Yax, ry); mtx.compose(ps.set(x, y, z), q, sc.set(sx, sy, sz)); im.setMatrixAt(i, mtx); im.setColorAt(i, cc.set(col)); });
      im.castShadow = im.receiveShadow = true; scene.add(im);
    }
  }
  const gold = std(0xd9a441, { metalness: 0.85, roughness: 0.3 }), slate = std(0x5f6b7a, { flatShading: true, roughness: 0.6, map: clay, bumpMap: clay, bumpScale: 1.2 });
  {
    const g = new THREE.Group(); g.position.set(-26, 0, -22);
    boxAt(5, 0.8, 3.2, 0, 0.4, 0, M.cafe, g); boxAt(1.9, 0.5, 1.9, 0, 1.05, 0, M.stone, g);
    const add = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; g.add(o); };
    add(new THREE.CylinderGeometry(0.78, 0.82, 0.55, 24), M.stone, 1.57);
    add(new THREE.SphereGeometry(0.8, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), gold, 1.84);
    add(new THREE.CylinderGeometry(0.12, 0.14, 0.32, 10), gold, 2.78);
    add(new THREE.ConeGeometry(0.05, 0.45, 8), gold, 3.15);
    shade(g); scene.add(g);
  }
  {
    const g = new THREE.Group(); g.position.set(25, 0, 26.5); g.rotation.y = 0.3;
    boxAt(3.4, 0.9, 1.4, 0.4, 0.45, 0, M.stone, g);
    const r = new THREE.Mesh(gableG, slate); r.position.set(0.4, 0.9, 0); r.scale.set(3.5, 0.6, 1.5); g.add(r);
    boxAt(0.8, 1.9, 0.8, -1.7, 0.95, 0, M.stone, g);
    const sp = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.5, 4), slate); sp.rotation.y = Math.PI / 4; sp.position.set(-1.7, 2.65, 0); g.add(sp);
    shade(g); scene.add(g);
  }
  {
    const emM = M.haus.clone(); emM.map = M.haus.map.clone(); emM.map.repeat.set(5, 1); emM.map.needsUpdate = true;
    boxAt(13, 1.0, 1.8, 0, 0.5, -48.5, emM);
    const emR = M.roof.clone(); emR.map = zinc.clone(); emR.map.repeat.set(6, 1); emR.map.needsUpdate = true; emR.bumpMap = emR.map;
    const r = new THREE.Mesh(rGeo, emR); r.position.set(0, 1.0, -48.5); r.scale.set(13.2, 0.36, 1.9); r.castShadow = true; scene.add(r);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.75, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.roof); dome.position.set(0, 1.25, -48.2); scene.add(dome);
    boxAt(1.8, 0.4, 2.0, 0, 1.15, -48.2, M.cafe);
  }

  // trees
  const trees = [];
  for (const t of cityTrees) trees.push(t);
  const addT = (x, z, s) => trees.push([x, z, s * rr(0.85, 1.08)]);
  for (let s = 0; s < LEN; s += 1.2) {
    const i = Math.round((s / LEN) * NS), p = CP[i], n = CN[i];
    if (Math.abs(p.x) > 74) continue;
    for (const o of [-(RW / 2 + 1.95), -(RW / 2 + 2.95)]) { const x = p.x + n.x * o, z = p.z + n.z * o; if (Math.abs(x) > 5.6) addT(x, z, 0.95); }
    for (const o of [RW / 2 + 1.75, RW / 2 + 2.7]) { const x = p.x + n.x * o, z = p.z + n.z * o; if (Math.abs(x) > 6.9) addT(x, z, 0.95); }
  }
  for (let z = -6; z >= -43; z -= 1.35) for (const x of [-6.5, -5.25, 5.25, 6.5]) trees.push([x, z, 0.9, 0]);
  // formal planting: evenly spaced rows framing each lawn
  const edge = (x0, x1, z0, z1, gap, s) => {
    const nx = Math.max(1, Math.round((x1 - x0) / gap)), nz = Math.max(1, Math.round((z1 - z0) / gap));
    for (let i = 0; i <= nx; i++) { const x = lerp(x0, x1, i / nx); trees.push([x, z0, s, 0], [x, z1, s, 0]); }
    for (let k = 1; k < nz; k++) { const z = lerp(z0, z1, k / nz); trees.push([x0, z, s, 0], [x1, z, s, 0]); }
  };
  for (const sx of [-1, 1]) {
    edge(sx < 0 ? -8.15 : 5.05, sx < 0 ? -5.05 : 8.15, -4.15, 3.35, 1.05, 0.85);
    edge(sx < 0 ? -6.15 : 1.7, sx < 0 ? -1.7 : 6.15, 14.65, 21.35, 1.1, 0.8);
  }
  const TV = [parisTree(H.rng(101), 0), parisTree(H.rng(202), 0), parisTree(H.rng(303), 1)];
  const greens = [0x6fb640, 0x5aa63a, 0x82c24c, 0x4f9836, 0x93c95a, 0x6aa83f].map((c) => new THREE.Color(c));
  const split = [[], [], []]; trees.forEach((t) => { const k = t[3] != null ? t[3] : R() < 0.42 ? 0 : R() < 0.55 ? 1 : 2; split[k].push(t); });
  split.forEach((list, v) => {
    if (!list.length) return;
    const wm = new THREE.InstancedMesh(TV[v].wood, M.trunk, list.length), lm = new THREE.InstancedMesh(TV[v].leaf, M.canopy, list.length);
    list.forEach(([x, z, s], i) => { q.setFromAxisAngle(Yax, R() * 6.28); mtx.compose(ps.set(x, 0, z), q, sc.setScalar(s)); wm.setMatrixAt(i, mtx); lm.setMatrixAt(i, mtx); lm.setColorAt(i, greens[Math.floor(R() * greens.length)]); });
    wm.castShadow = true; lm.castShadow = lm.receiveShadow = true; scene.add(wm, lm);
  });

  // traffic & boats
  let iA = 0, iB = NS;
  for (let i = 0; i <= NS; i++) { if (CP[i].x < -72) iA = i; if (CP[i].x < 72) iB = i; }
  const along = (t, o, out) => { const f = iA + (iB - iA) * t, i = Math.min(iB - 1, Math.floor(f)), k = f - i, p0 = CP[i], p1 = CP[i + 1], n = CN[i]; out.x = p0.x + (p1.x - p0.x) * k + n.x * o; out.z = p0.z + (p1.z - p0.z) * k + n.z * o; out.a = Math.atan2(-(p1.z - p0.z), p1.x - p0.x); return out; };
  const tmp = { x: 0, z: 0, a: 0 }, SPAN = LEN * (iB - iA) / NS;
  const lanes = [[-(RW / 2 + 0.55), 1], [-(RW / 2 + 1.1), -1], [RW / 2 + 0.5, 1], [RW / 2 + 1.0, -1]];
  const cars = [];
  lanes.forEach(([o, dir]) => { for (let i = 0; i < 6; i++) cars.push({ o, dir, t: (i + R() * 0.7) / 6, sp: rr(1.0, 1.5) }); });
  const carB = new THREE.InstancedMesh(new THREE.BoxGeometry(0.28, 0.07, 0.13).translate(0, 0.045, 0), M.car, cars.length);
  const carT = new THREE.InstancedMesh(new THREE.BoxGeometry(0.15, 0.055, 0.115).translate(-0.02, 0.1, 0), M.glass, cars.length);
  const carCols = [0xffffff, 0x1d2230, 0xb7322c, 0x9aa3ad, 0x2c4f7c, 0xf2f2f2].map((c) => new THREE.Color(c));
  cars.forEach((c, i) => carB.setColorAt(i, carCols[Math.floor(R() * carCols.length)]));
  carB.castShadow = carT.castShadow = true; carB.frustumCulled = carT.frustumCulled = false; scene.add(carB, carT);
  const boats = [];
  const hs = new THREE.Shape();
  hs.moveTo(-1.0, -0.2); hs.lineTo(0.75, -0.2); hs.quadraticCurveTo(1.05, -0.17, 1.15, 0); hs.quadraticCurveTo(1.05, 0.17, 0.75, 0.2); hs.lineTo(-1.0, 0.2); hs.quadraticCurveTo(-1.08, 0, -1.0, -0.2);
  const hull = (d, s) => { const g = new THREE.ExtrudeGeometry(hs, { depth: d, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1, curveSegments: 8 }); g.rotateX(-Math.PI / 2); g.scale(s, 1, s); return g; };
  const hullA = hull(0.08, 1), hullB = hull(0.016, 1.02), hullC = hull(0.05, 0.97), cab = new THREE.BoxGeometry(1.5, 0.13, 0.32), cabR = new THREE.BoxGeometry(1.56, 0.025, 0.36);
  const wakeG = new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Group();
    const add = (g, m, x, y) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, 0); b.add(o); return o; };
    add(hullA, M.white, 0, 0); add(hullB, M.navy, 0, 0.07, 0); add(hullC, M.white, 0, 0.085);
    add(cab, M.glass, -0.1, 0.2); add(cabR, M.white, -0.1, 0.275);
    const wk = new THREE.Mesh(wakeG, M.foam); wk.position.set(-1.7, 0.012, 0); wk.scale.set(0.9, 1, 0.22); b.add(wk);
    shade(b); wk.castShadow = false; scene.add(b);
    const dir = i % 2 ? -1 : 1;
    boats.push({ b, dir, o: dir > 0 ? -0.95 : 0.95, t: (i + R() * 0.5) / 5, sp: rr(0.7, 1.0) });
  }

  const CAM = new THREE.Vector3(-8.5, 9, 37), TGT = new THREE.Vector3(0, 3.17, 6), START = new THREE.Vector3(-14, 26, 58), STGT = new THREE.Vector3(0, 5, 12);
  const pos = new THREE.Vector3(), tg = new THREE.Vector3(), ofs = new THREE.Vector3();
  let yawOff = 0, yawVel = 0, lastDrag = 0, W = 1, Hh = 1, zoom = 1, smx = 0, smy = 0, svx = 0, svy = 0;
  function layout(w, h) {
    W = w; Hh = h; camera.aspect = w / h;
    const a = w / h; zoom = a < 0.8 ? 1.6 : a < 1.2 ? 1.25 : 1;
    camera.clearViewOffset();
  }
  function update(dt, clock, s, mx, my, push = 0) {
    const k = easeIO(sstep(0.33, 0.84, s)), fk = sstep(0.31, 0.44, s);
    svx += (mx - smx) * 24 * dt; svy += (my - smy) * 24 * dt;
    const dm = Math.exp(-dt * 6.5); svx *= dm; svy *= dm; smx += svx * dt; smy += svy * dt;
    if (performance.now() - lastDrag > 80) { yawOff += yawVel * dt; yawVel *= Math.exp(-dt * 3); }
    yawOff = clamp(yawOff, -0.6, 0.6);
    tg.lerpVectors(STGT, TGT, k); pos.lerpVectors(START, CAM, k);
    ofs.subVectors(pos, tg).multiplyScalar(lerp(1, zoom, k) * (1 - 0.3 * push)).applyAxisAngle(Yax, yawOff - smx * 0.16 * k + Math.sin(clock * 0.07) * 0.02);
    ofs.y += smy * 1.5 * k;
    camera.position.copy(tg).add(ofs); camera.lookAt(tg);
    scene.fog.color.copy(VEIL).lerp(FOG, fk);
    scene.fog.near = lerp(0.5, 70, fk); scene.fog.far = lerp(9, 360, fk);
    dome.position.copy(camera.position); dome.material.opacity = fk; sunS.position.copy(camera.position).addScaledVector(SUN, 450); sunS.material.opacity = fk;
    wn.offset.y -= dt * 0.06; wn.offset.x += dt * 0.008; streak.offset.y -= dt * 0.16; streak2.offset.y -= dt * 0.1; streak2.offset.x = Math.sin(clock * 0.3) * 0.04; foamT.offset.y -= dt * 0.12; wn2.offset.x += dt * 0.02;
    jets.forEach((j, i) => { mtx.compose(ps.set(j.x, 0.035, j.z), q.identity(), sc.set(1, j.h * (0.8 + 0.2 * Math.sin(clock * 3 + j.p)), 1)); jetMesh.setMatrixAt(i, mtx); });
    jetMesh.instanceMatrix.needsUpdate = true;
    arcs.forEach((m, i) => { m.scale.y = 0.9 + 0.1 * Math.sin(clock * 2.4 + i); });
    centerJets.forEach((c) => { c.m.scale.y = c.h * (0.85 + 0.15 * Math.sin(clock * 2.2 + c.p)); });
    q.identity();
    cars.forEach((c, i) => {
      c.t = (c.t + c.dir * dt * c.sp / SPAN + 1) % 1;
      along(c.t, c.o, tmp);
      q.setFromAxisAngle(Yax, tmp.a + (c.dir < 0 ? Math.PI : 0));
      mtx.compose(ps.set(tmp.x, 0.006, tmp.z), q, sc.set(1, 1, 1)); carB.setMatrixAt(i, mtx); carT.setMatrixAt(i, mtx);
    });
    carB.instanceMatrix.needsUpdate = carT.instanceMatrix.needsUpdate = true;
    boats.forEach((bt) => {
      bt.t = (bt.t + bt.dir * dt * bt.sp / SPAN + 1) % 1;
      along(bt.t, bt.o, tmp);
      bt.b.position.set(tmp.x, WY + 0.02 + Math.sin(clock * 1.5 + bt.t * 40) * 0.008, tmp.z);
      bt.b.rotation.y = tmp.a + (bt.dir < 0 ? Math.PI : 0);
    });
  }
  const pv = new THREE.Vector3(), out = [0, 1, 2].map(() => ({ x: 0, y: 0, v: false }));
  const setPin = (i, v) => { v.project(camera); const o = out[i]; o.x = (v.x + 1) / 2 * W; o.y = (1 - v.y) / 2 * Hh; o.v = v.z < 1 && Math.abs(v.x) < 1.02 && Math.abs(v.y) < 1.02; };
  function pins() {
    setPin(0, pv.set(0, 6.2, 0));
    setPin(1, pv.set(-2.6, 0.1, -10));
    setPin(2, pv.set(0, 0.45, 17.5));
    return out;
  }
  function drag(d) { yawOff = clamp(yawOff - d * 0.7, -0.6, 0.6); yawVel = clamp(-d * 42, -2, 2); lastDrag = performance.now(); }
  function dispose() {
    const seen = new Set();
    scene.traverse((o) => {
      if (o.geometry && !seen.has(o.geometry)) { seen.add(o.geometry); o.geometry.dispose(); }
      const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of ms) if (!seen.has(m)) { seen.add(m); for (const k of ['map', 'normalMap', 'bumpMap']) if (m[k]) m[k].dispose(); m.dispose(); }
    });
    env.dispose();
  }
  return { scene, camera, layout, update, pins, drag, dispose, hero: [tower] };
}
