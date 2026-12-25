import * as THREE from 'three';

const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const easeIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}
function glowTex() {
  return canvasTex(64, 64, (g, S) => { const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, S, S); });
}
function bodyTex(em) {
  return canvasTex(256, 128, (g, W, H) => {
    g.fillStyle = em ? '#000' : '#c42f20'; g.fillRect(0, 0, W, H);
    if (!em) {
      g.fillStyle = '#d6442b'; for (let i = 0; i < 4; i++) g.fillRect(8 + i * 62, 14, 54, H - 26);
      g.fillStyle = '#9e2318'; g.fillRect(0, 0, W, 10); g.fillRect(0, H - 12, W, 12);
      for (let i = 0; i <= 4; i++) g.fillRect(i * 62 + 2, 0, 6, H);
      g.fillStyle = '#e9dccb'; for (let i = 0; i < 4; i++) { g.fillRect(12 + i * 62, 16, 46, 8); }
    }
    g.fillStyle = em ? '#000' : '#3a1c14'; g.fillRect(100, 28, 56, H - 40);
    g.strokeStyle = em ? '#ffd29a' : '#c99a6a'; g.lineWidth = 1.5;
    for (let x = 104; x < 156; x += 7) { g.beginPath(); g.moveTo(x, 30); g.lineTo(x, H - 14); g.stroke(); }
    for (let y = 34; y < H - 14; y += 9) { g.beginPath(); g.moveTo(100, y); g.lineTo(156, y); g.stroke(); }
    for (const x of [24, 190]) { g.fillStyle = em ? '#000' : '#4a2018'; g.fillRect(x, 38, 40, 44); g.fillStyle = em ? '#ffbe73' : '#e8b48a'; for (let k = 0; k < 6; k++) g.fillRect(x + 3 + k * 6.4, 41, 2.4, 38); }
  });
}
function tileTex() {
  return canvasTex(128, 64, (g, W, H) => {
    for (let i = 0; i < 8; i++) {
      const x = i * 16, gr = g.createLinearGradient(x, 0, x + 16, 0);
      gr.addColorStop(0, '#6e170f'); gr.addColorStop(0.3, '#c2361f'); gr.addColorStop(0.55, '#e0563a'); gr.addColorStop(0.85, '#a5291a'); gr.addColorStop(1, '#6e170f');
      g.fillStyle = gr; g.fillRect(x, 0, 16, H);
    }
    g.fillStyle = 'rgba(40,0,0,0.28)'; for (let y = 0; y < H; y += 16) g.fillRect(0, y, W, 2.5);
    g.fillStyle = 'rgba(255,220,200,0.12)'; for (let y = 3; y < H; y += 16) g.fillRect(0, y, W, 1.5);
  });
}
function stoneTex() {
  return canvasTex(128, 64, (g, W, H) => {
    g.fillStyle = '#b9b2a6'; g.fillRect(0, 0, W, H);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
      const x = c * 26 + (r % 2) * 13, y = r * 16, v = 168 + ((c * 37 + r * 53) % 30);
      g.fillStyle = 'rgb(' + v + ',' + (v - 6) + ',' + (v - 14) + ')'; g.fillRect(x + 1, y + 1, 24, 14);
    }
  });
}
function barkTex() {
  return canvasTex(128, 128, (g, S) => {
    g.fillStyle = '#6a4a3e'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 70; i++) { const y = (i * 37) % S, w = 1 + (i % 4); g.fillStyle = i % 3 ? 'rgba(40,24,20,0.5)' : 'rgba(150,120,105,0.35)'; g.fillRect(0, y, S, w); }
    for (let i = 0; i < 18; i++) { g.fillStyle = 'rgba(30,18,14,0.6)'; g.fillRect((i * 53) % S, 0, 3, S); }
  });
}
function blossomTex() {
  return canvasTex(256, 256, (g, S) => {
    g.fillStyle = '#efb0d6'; g.fillRect(0, 0, S, S);
    const cols = ['#ffffff', '#fde4f3', '#e48fc6', '#f8c8e6', '#d978b7', '#fff4fb', '#c96aa8'];
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 1500; i++) {
      const x = rnd() * S, y = rnd() * S, r = 1.5 + rnd() * 4.5, col = cols[Math.floor(rnd() * cols.length)], al = 0.55 + rnd() * 0.45;
      g.fillStyle = col; g.globalAlpha = al;
      for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) for (let k = 0; k < 5; k++) { const a = k * 1.2566; g.beginPath(); g.arc(x + dx + Math.cos(a) * r * 0.6, y + dy + Math.sin(a) * r * 0.6, r * 0.55, 0, Math.PI * 2); g.fill(); }
    }
    g.globalAlpha = 1;
  });
}
function cardTex() {
  return canvasTex(128, 128, (g, S) => {
    g.clearRect(0, 0, S, S);
    let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const cols = ['#ffffff', '#fbd6ee', '#f2a9d8', '#e58cc6', '#ffeefa'];
    for (let i = 0; i < 34; i++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 46, x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d, r = 5 + rnd() * 6;
      g.fillStyle = cols[Math.floor(rnd() * cols.length)];
      for (let k = 0; k < 5; k++) { const b = k * 1.2566 + rnd() * 0.3; g.beginPath(); g.ellipse(x + Math.cos(b) * r * 0.62, y + Math.sin(b) * r * 0.62, r * 0.55, r * 0.42, b, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#b8507f'; g.beginPath(); g.arc(x, y, r * 0.18, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = '#5a3a30'; g.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(S / 2, S / 2); g.lineTo(S / 2 + Math.cos(i * 1.7) * 50, S / 2 + Math.sin(i * 1.7) * 50); g.stroke(); }
  });
}
function streakTex() {
  return canvasTex(512, 256, (g, W, H) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
    let s = 3; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 900; i++) {
      let x = rnd() * W; const y0 = rnd() * H, len = 20 + rnd() * 120, v = Math.floor(150 + rnd() * 90);
      g.strokeStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + (0.25 + rnd() * 0.5).toFixed(2) + ')'; g.lineWidth = 0.6 + rnd() * 2.2;
      g.beginPath(); g.moveTo(x, y0);
      for (let k = 1; k <= 8; k++) { x += (rnd() - 0.5) * 4; g.lineTo(x, y0 + (len * k) / 8); }
      g.stroke();
    }
  }, false);
}
function grassTex() {
  return canvasTex(512, 512, (g, S) => {
    g.fillStyle = '#e2e6d6'; g.fillRect(0, 0, S, S);
    const W = (x, y, r, fn) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { if (x + dx < -r || x + dx > S + r || y + dy < -r || y + dy > S + r) continue; fn(x + dx, y + dy); } };
    for (let i = 0; i < 70; i++) {
      const x = Math.random() * S, y = Math.random() * S, r = 30 + Math.random() * 90, l = Math.random() < 0.5;
      W(x, y, r, (px, py) => { const gr = g.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, l ? 'rgba(255,255,235,0.22)' : 'rgba(90,110,60,0.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(px - r, py - r, r * 2, r * 2); });
    }
    g.lineCap = 'round';
    for (let i = 0; i < 7000; i++) {
      const x = Math.random() * S, y = Math.random() * S, a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6, len = 4 + Math.random() * 10, v = Math.random();
      g.strokeStyle = v < 0.45 ? `rgba(70,95,45,${0.25 + Math.random() * 0.3})` : v < 0.85 ? `rgba(250,255,225,${0.25 + Math.random() * 0.35})` : `rgba(215,200,140,${0.3 + Math.random() * 0.3})`;
      g.lineWidth = 0.8 + Math.random() * 1.4;
      W(x, y, len, (px, py) => { g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len); g.stroke(); });
    }
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(55,70,35,${0.2 + Math.random() * 0.3})`; g.fillRect(Math.random() * S, Math.random() * S, 1.5, 1.5); }
  });
}
function leafTex() {
  return canvasTex(128, 128, (g, S) => {
    g.fillStyle = '#5f7f3a'; g.fillRect(0, 0, S, S);
    const cs = ['#4a6a2c', '#6f9142', '#83a352', '#3d5a24', '#9ab765'];
    for (let i = 0; i < 300; i++) {
      g.save(); g.translate(Math.random() * S, Math.random() * S); g.rotate(Math.random() * 6.28);
      g.fillStyle = cs[i % cs.length]; g.beginPath(); g.ellipse(0, 0, 2 + Math.random() * 4, 1.2 + Math.random() * 2, 0, 0, 6.283); g.fill(); g.restore();
    }
  });
}
// wild grass tuft: tapered, outward-bending blades with dark-to-light vertex colours
function tuftGeo(R, n = 12) {
  const pos = [], col = [], nor = [], idx = [];
  const base = new THREE.Color(0x3a5422), tipG = new THREE.Color(0x9cbc58), tipD = new THREE.Color(0xc9c07a), c = new THREE.Color();
  for (let b = 0; b < n; b++) {
    const a = R() * 6.283, r0 = R() * 0.14, h = 0.32 + R() * 0.5, w = 0.025 + R() * 0.03, lean = 0.15 + R() * 0.5;
    const dx = Math.cos(a), dz = Math.sin(a), ox = dx * r0, oz = dz * r0, wx = -dz, wz = dx, tip = R() < 0.25 ? tipD : tipG, off = pos.length / 3;
    const nl = Math.hypot(dx * 0.35, 1, dz * 0.35), nx = dx * 0.35 / nl, ny = 1 / nl, nz = dz * 0.35 / nl;
    for (let k = 0; k <= 3; k++) {
      const t = k / 3, bend = lean * h * t * t, cx = ox + dx * bend, cy = h * t * (1 - 0.18 * lean * t), cz = oz + dz * bend, ww = w * (1 - t * 0.8);
      c.copy(base).lerp(tip, t);
      if (k < 3) { pos.push(cx - wx * ww, cy, cz - wz * ww, cx + wx * ww, cy, cz + wz * ww); col.push(c.r, c.g, c.b, c.r, c.g, c.b); nor.push(nx, ny, nz, nx, ny, nz); }
      else { pos.push(cx, cy, cz); col.push(c.r, c.g, c.b); nor.push(nx, ny, nz); }
    }
    for (let k = 0; k < 2; k++) { const a0 = off + 2 * k; idx.push(a0, a0 + 1, a0 + 2, a0 + 1, a0 + 3, a0 + 2); }
    idx.push(off + 4, off + 5, off + 6);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  return g;
}
function mergeGeos(list) {
  const pos = [], nor = [], uv = [], idx = []; let off = 0;
  for (const g of list) {
    const P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.uv ? g.attributes.uv.array : null, n = P.length / 3;
    for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]); }
    if (U) for (let i = 0; i < U.length; i++) uv.push(U[i]); else for (let i = 0; i < n; i++) uv.push(0, 0);
    if (g.index) { const I = g.index.array; for (let i = 0; i < I.length; i++) idx.push(I[i] + off); } else for (let i = 0; i < n; i++) idx.push(i + off);
    off += n;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}
function blobGeo(blobs, seed, sq = 0.78) {
  return mergeGeos(blobs.map(([x, y, z, r], k) => {
    const g = new THREE.SphereGeometry(1, 12, 8), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
      const n = 1 + 0.16 * Math.sin(vx * 4.3 + seed + k) * Math.sin(vy * 3.9 + k * 1.7) + 0.09 * Math.sin(vz * 5.7 + vx * 2.3 + seed);
      p.setXYZ(i, x + vx * r * n, y + vy * r * n * sq, z + vz * r * n);
    }
    return g;
  }));
}
function simpleTrunk() {
  const parts = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  parts.push(new THREE.CylinderGeometry(0.11, 0.2, 1.5, 7).translate(0, 0.75, 0));
  [[0.9, 0.0], [0.85, 2.1], [0.95, 4.2]].forEach(([tilt, yaw]) => {
    const b = new THREE.CylinderGeometry(0.045, 0.09, 1.5, 5).translate(0, 0.75, 0);
    e.set(0, yaw, tilt, 'YXZ'); q.setFromEuler(e); m.compose(new THREE.Vector3(0, 1.25, 0), q, new THREE.Vector3(1, 1, 1)); b.applyMatrix4(m); parts.push(b);
  });
  return mergeGeos(parts);
}

// branching cherry tree: wood + blossom clumps + alpha-cut blossom cards
function sakuraTemplate(R) {
  const rr = (a, b) => a + (b - a) * R(), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const wood = [], clumps = [], cards = [], spots = [];
  const tube = (pts, r0, r1, seg, rad) => {
    const c = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(c, seg, 1, rad, false), p = g.attributes.position;
    for (let i = 0; i <= seg; i++) { const P = c.getPointAt(i / seg), k = lerp(r0, r1, i / seg); for (let j = 0; j <= rad; j++) { const v = i * (rad + 1) + j; p.setXYZ(v, P.x + (p.getX(v) - P.x) * k, P.y + (p.getY(v) - P.y) * k, P.z + (p.getZ(v) - P.z) * k); } }
    g.computeVertexNormals(); wood.push(g); return c;
  };
  const lx = rr(-0.25, 0.25), lz = rr(-0.25, 0.25);
  const trunk = tube([V(0, -0.05, 0), V(0.04, 0.6, 0.02), V(lx * 0.5, 1.15, lz * 0.5), V(lx, 1.65, lz)], 0.3, 0.19, 8, 8);
  for (let k = 0; k < 5; k++) { const a = k * 1.2566 + R() * 0.5; tube([V(Math.cos(a) * 0.12, 0.42, Math.sin(a) * 0.12), V(Math.cos(a) * 0.36, 0.1, Math.sin(a) * 0.36), V(Math.cos(a) * 0.68, -0.05, Math.sin(a) * 0.68)], 0.13, 0.03, 5, 5); }
  const n = 6, a0 = R() * 6.28;
  for (let k = 0; k < n; k++) {
    const a = a0 + (k / n) * Math.PI * 2 + rr(-0.25, 0.25), L = rr(1.8, 2.6), Hh = rr(0.8, 1.8), S = trunk.getPointAt(rr(0.78, 1));
    const ca = Math.cos(a), sa = Math.sin(a);
    const pc = tube([S, V(S.x + ca * L * 0.32, S.y + Hh * 0.22 + 0.15, S.z + sa * L * 0.32), V(S.x + ca * L * 0.68 + rr(-0.15, 0.15), S.y + Hh * 0.62, S.z + sa * L * 0.68 + rr(-0.15, 0.15)), V(S.x + ca * L, S.y + Hh, S.z + sa * L)], 0.13, 0.04, 10, 6);
    spots.push([pc.getPointAt(1), rr(0.42, 0.56)], [pc.getPointAt(0.8), rr(0.38, 0.5)]);
    for (let m = 0; m < 2; m++) {
      const t = 0.5 + m * 0.25 + rr(-0.05, 0.05), P0 = pc.getPointAt(t), a2 = a + (m ? 1 : -1) * rr(0.45, 0.95), L2 = rr(0.7, 1.15);
      const end = V(P0.x + Math.cos(a2) * L2, P0.y + rr(0.35, 0.85), P0.z + Math.sin(a2) * L2);
      const mid = V((P0.x + end.x) / 2, (P0.y + end.y) / 2 + 0.12, (P0.z + end.z) / 2);
      tube([P0, mid, end], 0.045 * (1 - t * 0.4), 0.012, 6, 5);
      spots.push([end, rr(0.36, 0.52)], [mid, rr(0.3, 0.42)]);
    }
  }
  spots.push([V(lx, 3.0, lz), 0.6], [V(lx * 0.6, 3.6, lz * 0.6), 0.5]);
  const ctr = V(lx, 2.7, lz), q = new THREE.Quaternion(), e = new THREE.Euler(), m4 = new THREE.Matrix4(), nv = new THREE.Vector3();
  spots.forEach(([P, r]) => {
    for (let c = 0; c < 2; c++) {
      const cp = V(P.x + rr(-0.3, 0.3), P.y + rr(-0.15, 0.25), P.z + rr(-0.3, 0.3)), cr = r * rr(0.75, 1.1);
      const g = new THREE.IcosahedronGeometry(1, 0), p = g.attributes.position, nn = g.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), j = 1 + 0.22 * Math.sin(x * 7.1 + y * 3.3 + z * 5.7 + cp.x * 3);
        nv.set(x, y, z).normalize(); nn.setXYZ(i, nv.x, nv.y, nv.z);
        p.setXYZ(i, cp.x + x * cr * j, cp.y + y * cr * j * 0.8, cp.z + z * cr * j);
      }
      clumps.push(g);
      for (let k = 0; k < 3; k++) {
        const u = V(rr(-1, 1), rr(-0.4, 1), rr(-1, 1)).normalize(), cpos = cp.clone().addScaledVector(u, cr * 0.85), sz = rr(0.5, 0.78);
        const pg = new THREE.PlaneGeometry(sz, sz);
        e.set(R() * 6.28, R() * 6.28, R() * 6.28); q.setFromEuler(e); m4.compose(cpos, q, V(1, 1, 1)); pg.applyMatrix4(m4);
        nv.subVectors(cpos, ctr).normalize(); const pn = pg.attributes.normal; for (let i = 0; i < pn.count; i++) pn.setXYZ(i, nv.x, nv.y, nv.z);
        cards.push(pg);
      }
    }
  });
  return { wood: mergeGeos(wood), clump: mergeGeos(clumps), card: mergeGeos(cards) };
}

function roofParts(r0, R, yTop, H, lift, th) {
  const NS = 28, NU = NS * 4, NT = 10, top = [], und = [], uv = [], idx = [], ridge = [[], [], [], []];
  const bpt = (p) => { const s = Math.floor(p) % 4, a = -1 + 2 * (p - Math.floor(p)); return s === 0 ? [a, 1] : s === 1 ? [1, -a] : s === 2 ? [-a, -1] : [-1, a]; };
  const surf = (bx, bz, t) => {
    const c = Math.min(Math.abs(bx), Math.abs(bz)), c4 = Math.pow(c, 4), d = (r0 + t * (R - r0)) * (1 + 0.08 * c4 * t);
    return [bx * d, yTop - H * (1 - (1 - t) * (1 - t)) + lift * c4 * t * t, bz * d];
  };
  const under = (t) => th * (0.55 + 0.45 * t);
  const edge = [];
  for (let i = 0; i <= NU; i++) {
    const [bx, bz] = bpt(i === NU ? 0 : (i / NU) * 4);
    for (let j = 0; j <= NT; j++) {
      const t = j / NT, [x, y, z] = surf(bx, bz, t);
      top.push(x, y, z); und.push(x * 0.992, y - under(t), z * 0.992); uv.push((i / NS) * 9, t * 2.5);
      if (j === NT && i < NU) edge.push([x, y, z, bx, bz]);
    }
  }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j, b = (i + 1) * (NT + 1) + j; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const mk = (pos) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx.slice()); g.computeVertexNormals(); return g; };
  const fp = [], fi = [];
  for (let i = 0; i <= NU; i++) { const k = (i * (NT + 1) + NT) * 3; fp.push(top[k], top[k + 1], top[k + 2], und[k], und[k + 1], und[k + 2]); }
  for (let i = 0; i < NU; i++) { const k = i * 2; fi.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  const fascia = new THREE.BufferGeometry(); fascia.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); fascia.setIndex(fi); fascia.computeVertexNormals();
  [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([bx, bz], k) => { for (let j = 0; j <= 12; j++) { const [x, y, z] = surf(bx, bz, j / 12); ridge[k].push(new THREE.Vector3(x, y + 0.05, z)); } });
  return { top: mk(top), under: mk(und), fascia, ridge, surf, uth: under, edge };
}

function buildPagoda() {
  const g = new THREE.Group();
  const tt = tileTex(); const st = stoneTex(); st.repeat.set(3, 1);
  const M = {
    body: new THREE.MeshStandardMaterial({ map: bodyTex(false), emissiveMap: bodyTex(true), emissive: 0xffb066, emissiveIntensity: 1.1, roughness: 0.7, envMapIntensity: 0.6 }),
    red: new THREE.MeshStandardMaterial({ color: 0xc8321f, roughness: 0.6, envMapIntensity: 0.6 }),
    red2: new THREE.MeshStandardMaterial({ color: 0xa8281a, roughness: 0.65 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x5e170f, roughness: 0.75 }),
    ochre: new THREE.MeshStandardMaterial({ color: 0xe8c27a, roughness: 0.6 }),
    roof: new THREE.MeshStandardMaterial({ map: tt, bumpMap: tt, bumpScale: 3, roughness: 0.5, side: THREE.DoubleSide, envMapIntensity: 0.8 }),
    under: new THREE.MeshStandardMaterial({ color: 0x7a1f14, roughness: 0.8, side: THREE.DoubleSide }),
    fascia: new THREE.MeshStandardMaterial({ color: 0xe0552f, roughness: 0.6, side: THREE.DoubleSide }),
    cap: new THREE.MeshStandardMaterial({ color: 0xe8653f, roughness: 0.5 }),
    ridge: new THREE.MeshStandardMaterial({ color: 0xd94a2c, roughness: 0.5 }),
    stone: new THREE.MeshStandardMaterial({ map: st, roughness: 0.92 }),
    stone2: new THREE.MeshStandardMaterial({ map: st, color: 0xd8d2c8, roughness: 0.95 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xc89a3c, roughness: 0.3, metalness: 0.85 }),
  };
  const add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  add(box(10.8, 0.5, 10.8), M.stone2, 0, 0.25, 0);
  add(box(9.3, 0.5, 9.3), M.stone, 0, 0.75, 0);
  add(box(9.5, 0.06, 9.5), M.stone2, 0, 1.01, 0);
  for (let k = 0; k < 5; k++) add(box(2.6, 0.2, 0.32), M.stone, 0, 0.1 + k * 0.2, 5.9 - k * 0.3);
  for (const sx of [-1, 1]) { add(box(0.28, 1.05, 1.6), M.red, sx * 1.44, 0.5, 5.3); add(box(0.32, 0.12, 0.32), M.gold, sx * 1.44, 1.06, 6.05); }
  const I = { post: [], rail: [], brk: [], brkE: [], raft: [], cap: [] };
  const ring = (half, y, h, gapFront) => {
    for (let s = 0; s < 4; s++) {
      const n = Math.max(3, Math.round(half * 2 / 0.5));
      for (let i = 0; i <= n; i++) {
        const t = -half + (2 * half * i) / n, [x, z] = s === 0 ? [t, half] : s === 1 ? [half, t] : s === 2 ? [t, -half] : [-half, t];
        if (gapFront && s === 0 && Math.abs(t) < 1.4) continue;
        I.post.push([x, y, z, 0.07, h, 0.07, 0]);
      }
      const segs = gapFront && s === 0 ? [[-(half + 1.4) / 2, half - 1.4], [(half + 1.4) / 2, half - 1.4]] : [[0, half * 2]];
      for (const [c, len] of segs) for (const [yy, hh] of [[y + h, 0.06], [y + h * 0.5, 0.04], [y + 0.04, 0.05]]) {
        const [x, z] = s === 0 ? [c, half] : s === 1 ? [half, c] : s === 2 ? [c, -half] : [-half, c];
        I.rail.push([x, yy, z, s % 2 ? 0.06 : len, hh, s % 2 ? len : 0.06, 0]);
      }
    }
  };
  ring(4.45, 1.04, 0.5, true);
  const tiers = [[2.95, 1.55, 2.0], [2.66, 1.02, 1.82], [2.4, 0.96, 1.7], [2.15, 0.92, 1.6], [1.91, 0.88, 1.52], [1.68, 0.84, 1.45], [1.46, 0.8, 1.38]];
  let y = 1.04;
  tiers.forEach(([b, hgt, over], ti) => {
    const nb = ti < tiers.length - 1 ? tiers[ti + 1][0] : 0.45;
    add(box(b * 2, hgt, b * 2), M.body, 0, y + hgt / 2, 0);
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) add(box(0.22, hgt + 0.02, 0.22), M.red, sx * (b - 0.08), y + hgt / 2, sz * (b - 0.08));
    for (const f of [-1 / 3, 1 / 3]) for (let s = 0; s < 4; s++) {
      const [x, z, w, d] = s === 0 ? [f * b * 2, b + 0.02, 0.13, 0.06] : s === 1 ? [b + 0.02, f * b * 2, 0.06, 0.13] : s === 2 ? [f * b * 2, -b - 0.02, 0.13, 0.06] : [-b - 0.02, f * b * 2, 0.06, 0.13];
      add(box(w, hgt, d), M.red, x, y + hgt / 2, z);
    }
    add(box(b * 2 + 0.08, 0.1, b * 2 + 0.08), M.red2, 0, y + hgt * 0.16, 0);
    add(box(b * 2 + 0.08, 0.1, b * 2 + 0.08), M.red2, 0, y + hgt - 0.14, 0);
    if (ti > 0) { add(box(b * 2 + 0.62, 0.08, b * 2 + 0.62), M.dark, 0, y + 0.04, 0); ring(b + 0.29, y + 0.08, 0.3, false); }
    const top = y + hgt;
    add(box(b * 2 + 0.24, 0.12, b * 2 + 0.24), M.dark, 0, top + 0.02, 0);
    add(box(b * 2 + 0.56, 0.12, b * 2 + 0.56), M.red2, 0, top + 0.16, 0);
    const bh = b + 0.36;
    for (let s = 0; s < 4; s++) for (let a = -bh + 0.12; a <= bh - 0.1; a += 0.3) {
      const [x, z, w, d] = s === 0 ? [a, bh, 0.1, 0.22] : s === 1 ? [bh, a, 0.22, 0.1] : s === 2 ? [a, -bh, 0.1, 0.22] : [-bh, a, 0.22, 0.1];
      I.brk.push([x, top + 0.06, z, w, 0.1, d, 0]); I.brkE.push([x * 1.04, top + 0.06, z * 1.04, w * 0.9, 0.08, d * 0.5, 0]);
    }
    const R = b + over, rp = roofParts(nb * 0.92, R, top + 0.62, 0.62, 0.5, 0.16);
    add(rp.top, M.roof); add(rp.under, M.under); add(rp.fascia, M.fascia);
    rp.ridge.forEach((pts) => {
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.065, 6, false), M.ridge);
      const tip = pts[pts.length - 1];
      add(new THREE.SphereGeometry(0.1, 10, 8), M.gold, tip.x, tip.y + 0.02, tip.z);
      add(new THREE.CylinderGeometry(0.006, 0.006, 0.26, 3), M.gold, tip.x, tip.y - 0.16, tip.z);
      add(new THREE.CylinderGeometry(0.035, 0.07, 0.14, 8), M.gold, tip.x, tip.y - 0.34, tip.z);
    });
    for (const [x, ey, z, bx, bz] of rp.edge) {
      const yaw = Math.atan2(bx, bz);
      I.cap.push([x * 1.005, ey - 0.06, z * 1.005, 0.07, 0.07, 0.07, yaw]);
    }
    for (let s = 0; s < 4; s++) for (let a = -0.82; a <= 0.83; a += 0.1) {
      const [bx, bz] = s === 0 ? [a, 1] : s === 1 ? [1, -a] : s === 2 ? [-a, -1] : [-1, a];
      const p0 = rp.surf(bx, bz, 0.3), p1 = rp.surf(bx, bz, 0.97);
      const y0 = p0[1] - rp.uth(0.3) - 0.03, y1 = p1[1] - rp.uth(0.97) - 0.03;
      const dx = p1[0] - p0[0], dz = p1[2] - p0[2], dy = y1 - y0, len = Math.hypot(dx, dy, dz);
      I.raft.push([(p0[0] + p1[0]) / 2, (y0 + y1) / 2, (p0[2] + p1[2]) / 2, 0.05, 0.05, len, Math.atan2(dx, dz), -Math.asin(dy / len)]);
    }
    y = top + 0.36;
  });
  const sTop = y + 0.26;
  add(box(0.9, 0.35, 0.9), M.dark, 0, sTop, 0);
  add(box(1.0, 0.06, 1.0), M.gold, 0, sTop + 0.18, 0);
  add(new THREE.SphereGeometry(0.42, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.gold, 0, sTop + 0.2, 0);
  add(new THREE.CylinderGeometry(0.06, 0.08, 3.4, 8), M.gold, 0, sTop + 1.9, 0);
  for (let k = 0; k < 9; k++) { const t = add(new THREE.TorusGeometry(0.34 - k * 0.018, 0.045, 6, 20), M.gold, 0, sTop + 0.75 + k * 0.24, 0); t.rotation.x = Math.PI / 2; }
  add(new THREE.SphereGeometry(0.16, 10, 8), M.gold, 0, sTop + 3.7, 0);
  add(new THREE.ConeGeometry(0.07, 0.5, 8), M.gold, 0, sTop + 4.05, 0);
  const box0 = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), boxC = new THREE.BoxGeometry(1, 1, 1);
  const capG = new THREE.CylinderGeometry(0.5, 0.5, 1, 8).rotateX(Math.PI / 2);
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), ps = new THREE.Vector3(), sc = new THREE.Vector3();
  const inst = (list, geo, mat) => {
    const im = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach(([x, yy, z, sx, sy, sz, yaw, pitch = 0], i) => { e.set(pitch, yaw, 0, 'YXZ'); q.setFromEuler(e); mtx.compose(ps.set(x, yy, z), q, sc.set(sx, sy, sz)); im.setMatrixAt(i, mtx); });
    g.add(im); return im;
  };
  inst(I.post, box0, M.red); inst(I.rail, boxC, M.red); inst(I.brk, boxC, M.red2); inst(I.brkE, boxC, M.ochre); inst(I.raft, boxC, M.under); inst(I.cap, capG, M.cap);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { group: g, height: sTop + 4.3 };
}

function buildTorii() {
  const g = new THREE.Group();
  const ver = new THREE.MeshStandardMaterial({ color: 0xe0442b, roughness: 0.55 }), blk = new THREE.MeshStandardMaterial({ color: 0x1c1c1c, roughness: 0.6 });
  const add = (geo, m, x, y, z, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.z = rz; g.add(o); return o; };
  for (const sx of [-1, 1]) { add(new THREE.CylinderGeometry(0.17, 0.2, 3.9, 14), ver, sx * 1.55, 1.95, 0); add(new THREE.CylinderGeometry(0.24, 0.24, 0.32, 14), blk, sx * 1.55, 0.16, 0); }
  add(new THREE.BoxGeometry(4.0, 0.22, 0.24), ver, 0, 3.25, 0);
  add(new THREE.BoxGeometry(0.22, 0.5, 0.18), ver, 0, 3.6, 0);
  add(new THREE.BoxGeometry(3.6, 0.26, 0.36), ver, 0, 3.92, 0);
  add(new THREE.BoxGeometry(3.7, 0.12, 0.42), blk, 0, 4.1, 0);
  for (const sx of [-1, 1]) { add(new THREE.BoxGeometry(0.9, 0.26, 0.36), ver, sx * 2.15, 4.0, 0, sx * 0.16); add(new THREE.BoxGeometry(0.92, 0.12, 0.42), blk, sx * 2.17, 4.18, 0, sx * 0.16); }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
function buildLantern(stone, glow) {
  const g = new THREE.Group();
  const add = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.castShadow = true; g.add(o); return o; };
  add(new THREE.CylinderGeometry(0.3, 0.36, 0.14, 6), stone, 0.07);
  add(new THREE.CylinderGeometry(0.09, 0.12, 0.7, 8), stone, 0.49);
  add(new THREE.CylinderGeometry(0.26, 0.2, 0.12, 6), stone, 0.9);
  add(new THREE.BoxGeometry(0.3, 0.26, 0.3), glow, 1.09);
  add(new THREE.ConeGeometry(0.42, 0.26, 6), stone, 1.35);
  add(new THREE.SphereGeometry(0.07, 8, 6), stone, 1.52);
  return g;
}

export function createJapan(renderer, H) {
  const scene = new THREE.Scene();
  const FOGC = 0xc9b9d9;
  scene.fog = new THREE.Fog(FOGC, 70, 430);
  const env = H.makeEnv(renderer, [0x7f8fd0, 0xf3b9b6, 0x6a5a6a]);
  scene.environment = env;
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 900);
  const R = H.rng(2718), rr = (a, b) => a + (b - a) * R();
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), Yax = new THREE.Vector3(0, 1, 0);
  const GLOW = glowTex();

  const SUN = new THREE.Vector3(-0.6, 0.18, 0.78).normalize();
  const hemi = new THREE.HemisphereLight(0xc9b8e8, 0x6a5a6a, 0.85);
  const key = new THREE.DirectionalLight(0xffae6e, 2.7);
  key.position.set(-0.6, 0.36, 0.78).normalize().multiplyScalar(70); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 170 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03;
  const rim = new THREE.DirectionalLight(0x8fa0ff, 0.45); rim.position.set(30, 14, -24);
  scene.add(hemi, key, rim);

  let dome;
  {
    const g = new THREE.SphereGeometry(700, 64, 32), pa = g.attributes.position, cols = [], c = new THREE.Color(), v = new THREE.Vector3();
    const HOR = new THREE.Color(FOGC), PINK = new THREE.Color(0xf2b2b8), ROSE = new THREE.Color(0xd99fc4), UP = new THREE.Color(0x7d8ed0), ZEN = new THREE.Color(0x34508f), WARM = new THREE.Color(0xffb27a);
    for (let i = 0; i < pa.count; i++) {
      v.fromBufferAttribute(pa, i).normalize(); const y = v.y;
      if (y <= 0) c.copy(HOR);
      else if (y < 0.07) c.copy(HOR).lerp(PINK, y / 0.07);
      else if (y < 0.17) c.copy(PINK).lerp(ROSE, (y - 0.07) / 0.1);
      else if (y < 0.38) c.copy(ROSE).lerp(UP, (y - 0.17) / 0.21);
      else c.copy(UP).lerp(ZEN, Math.min(1, (y - 0.38) / 0.45));
      c.lerp(WARM, Math.min(0.8, Math.pow(Math.max(0, v.dot(SUN)), 6) * 0.9) * (y > 0 ? 1 : 0));
      cols.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    dome = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false }));
    dome.renderOrder = -10; dome.frustumCulled = false; scene.add(dome);
  }

  const VY = -26;
  const hAt = (x, z) => {
    const e = Math.hypot(x * 0.7, z - 6), m = 1 - sstep(22, 56, e);
    const nz = Math.sin(x * 0.045 + 1.3) * Math.cos(z * 0.05) * 2.2 + Math.sin(x * 0.11 + z * 0.08) * 0.8;
    return VY + (-VY) * m + nz * (1 - m) * (e < 300 ? 1 : 2.5);
  };
  {
    const g = new THREE.PlaneGeometry(900, 900, 240, 240).rotateX(-Math.PI / 2), pa = g.attributes.position, cols = [];
    const GR = new THREE.Color(0x93bd5a), GR2 = new THREE.Color(0x7fab4f), VA = new THREE.Color(0x86a656), FI = new THREE.Color(0xb3ad74), DK = new THREE.Color(0x6b9142), DRY = new THREE.Color(0xbdb46e), c = new THREE.Color();
    for (let i = 0; i < pa.count; i++) {
      const x = pa.getX(i), z = pa.getZ(i), y = hAt(x, z); pa.setY(i, y);
      const m = (y - VY) / -VY, f = 0.5 + 0.5 * Math.sin(x * 0.21) * Math.sin(z * 0.17);
      const n1 = Math.sin(x * 0.083 + z * 0.031 + 0.7) * Math.sin(z * 0.067 - x * 0.042 + 1.9) + 0.4 * Math.sin(x * 0.31 + 2.1) * Math.cos(z * 0.27 + 0.4);
      const hs = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1;
      c.copy(VA).lerp(FI, f * 0.5).lerp(GR, clamp(m * 1.4, 0, 1)).lerp(GR2, 0.3 * Math.abs(Math.sin(x * 0.7 + z * 0.4)));
      c.lerp(DK, clamp(n1, 0, 1) * 0.55).lerp(DRY, clamp(-n1, 0, 1) * 0.4 * m).multiplyScalar(1.1 * (0.92 + 0.16 * hs));
      cols.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
    const gtx = grassTex(); gtx.repeat.set(140, 140); gtx.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const t = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, map: gtx, bumpMap: gtx, bumpScale: 1.4, roughness: 0.95, envMapIntensity: 0.4 }));
    t.receiveShadow = true; scene.add(t);
  }

  // Mt Fuji: eroded ravines, snow tongues, streak texture
  {
    const NV = 160, HT = 78, RT = 9, RB = 162, KP = 1.55, HP = HT + 0.4, KS = 6, pts = [];
    const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
    for (let k = 0; k <= NV; k++) {
      const r = 0.4 + (RB - 0.4) * Math.pow(1 - k / NV, 1.6), body = HT * Math.pow(1 - (r - RT) / (RB - RT), KP);
      pts.push(new THREE.Vector2(r, Math.max(0, smin(body, HP, KS) - 3.6 * (1 - sstep(RT * 0.3, RT * 0.85, r)))));
    }
    const g = new THREE.LatheGeometry(pts, 320), pa = g.attributes.position, cols = [];
    const SNOW = new THREE.Color(0xffffff), SSH = new THREE.Color(0xc9d4ea), ROCK = new THREE.Color(0x63666d), RIDGE = new THREE.Color(0x7a7c80), GUL = new THREE.Color(0x45484f), FOR = new THREE.Color(0x384a40), c = new THREE.Color(), c2 = new THREE.Color();
    const F = [[13, 0.3, 1], [29, 1.7, 0.7], [47, 0.9, 0.5], [83, 2.4, 0.3]];
    for (let i = 0; i < pa.count; i++) {
      const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), th = Math.atan2(z, x);
      let rn = 0, wsum = 0;
      F.forEach(([f, ph, w], k) => { rn += Math.abs(Math.sin(th * f * 0.5 + ph + 0.35 * Math.sin(y * 0.07 + k * 1.3))) * w; wsum += w; });
      rn /= wsum;
      const rb = Math.hypot(x, z), inCrater = rb < RT * 0.7 && y < HT;
      const mask = sstep(3, 20, y) * (1 - 0.7 * sstep(46, 80, y));
      const amp = 3.6 * mask * (inCrater ? 0.2 : 1);
      const rad = rb + amp * (rn - 0.55) + 1.8 * Math.sin(th * 5 + 1) * (1 - y / HT) + 0.5 * Math.sin(th * 61 + y * 0.5) * mask;
      const jj = rb > 0.5 ? rad / rb : 1;
      pa.setX(i, x * jj); pa.setZ(i, z * jj); pa.setY(i, y + 0.45 * Math.sin(th * 37 + y * 0.4) * mask);
      const sl = 43 + 5 * Math.sin(th * 3 + 0.5) + 3.5 * Math.sin(th * 7 + 1) - 22 * Math.pow(Math.max(0, 0.5 - rn) * 2, 2);
      c2.copy(GUL).lerp(RIDGE, rn);
      if (inCrater) c.copy(GUL).lerp(SNOW, 0.35 + 0.3 * rn);
      else if (y > sl + 1.5) c.copy(SNOW).lerp(SSH, (1 - rn) * 0.6);
      else if (y > sl - 1.5) c.copy(c2).lerp(SNOW, (y - sl + 1.5) / 3);
      else c.copy(FOR).lerp(c2, sstep(6, 26, y)).lerp(ROCK, 0.15);
      cols.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
    const stx = streakTex(); stx.repeat.set(10, 1.5);
    const fuji = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, map: stx, bumpMap: stx, bumpScale: 6, roughness: 0.88, envMapIntensity: 0.45 }));
    fuji.position.set(-60, VY - 1, -195); scene.add(fuji);
    const rm = new THREE.MeshStandardMaterial({ color: 0x5f6290, roughness: 1, flatShading: true });
    for (const [a, d, h, r] of [[-1.25, 320, 30, 90], [-0.95, 360, 42, 110], [-0.55, 380, 26, 80], [0.35, 360, 36, 100], [0.7, 320, 44, 110], [1.05, 300, 30, 80], [1.35, 340, 38, 95], [-1.55, 300, 24, 70]]) {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9, 2), rm); m.position.set(Math.sin(a) * d, VY + h / 2 - 2, -Math.cos(a) * d); m.rotation.y = a * 3; scene.add(m);
    }
  }

  const pag = buildPagoda(); scene.add(pag.group);
  const stoneM = new THREE.MeshStandardMaterial({ color: 0xbdb7ab, roughness: 0.95 });
  const glowM = new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffb45a, emissiveIntensity: 1.8, roughness: 0.6 });
  const pathX = (z) => -Math.sin((z - 4.8) * 0.09) * 2.2;
  {
    const pos = [], idx = [], N = 40;
    for (let i = 0; i <= N; i++) { const z = 6.0 + (i / N) * 29, x = pathX(z); pos.push(x - 1.05, 0.02, z, x + 1.05, 0.02, z); }
    for (let i = 0; i < N; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xe2dccd, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.receiveShadow = true; scene.add(m);
    const lp = [];
    for (let z = 8; z < 32; z += 3.6) for (const sx of [-1, 1]) { const l = buildLantern(stoneM, glowM); l.position.set(pathX(z) + sx * 1.7, 0, z); scene.add(l); lp.push(pathX(z) + sx * 1.7, 1.09, z); }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
    scene.add(new THREE.Points(gg, new THREE.PointsMaterial({ color: 0xffc27a, size: 1.4, map: GLOW, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending })));
    for (const z of [9, 17]) { const pl = new THREE.PointLight(0xffb46a, 6, 9, 2); pl.position.set(pathX(z), 1.3, z); scene.add(pl); }
  }
  const torii = buildTorii(); torii.position.set(-13, 0, 2); torii.rotation.y = Math.atan2(9, 24); scene.add(torii);

  // cherry trees
  const CAMF = new THREE.Vector3(-3, 8.6, 38), TGTF = new THREE.Vector3(-9, 6.0, -20);
  const fwd = new THREE.Vector2(TGTF.x - CAMF.x, TGTF.z - CAMF.z).normalize();
  const near = [], far = [];
  const clear = (x, z) => {
    if (Math.abs(x) < 7.6 && Math.abs(z) < 7.6) return false;
    if (z > 3 && z < 36 && Math.abs(x - pathX(z)) < 2.8) return false;
    if (Math.hypot(x + 13, z - 2) < 3.6) return false;
    const vx = x - CAMF.x, vz = z - CAMF.z, f = vx * fwd.x + vz * fwd.y, s = vx * -fwd.y + vz * fwd.x;
    if (f > -2 && f < 36 && Math.abs(s) < f * 0.5 + 2.5) return false;
    return true;
  };
  const isFar = (x, z) => Math.hypot(x * 0.7, z - 6) > 24;
  const placed = [];
  for (let i = 0; i < 1400 && near.length + far.length < 160; i++) {
    const a = R() * Math.PI * 2, e = 7 + Math.pow(R(), 0.8) * 44, x = Math.cos(a) * e / 0.7, z = 6 + Math.sin(a) * e;
    if (!clear(x, z)) continue;
    const y = hAt(x, z); if (y < VY + 4) continue;
    if (placed.some(([px, pz]) => Math.hypot(px - x, pz - z) < 3.6)) continue;
    placed.push([x, z]);
    (isFar(x, z) ? far : near).push([x, y, z, rr(0.85, 1.2)]);
  }
  for (const [x, z, s] of [[-15, 13, 1.3], [-19.5, 7, 1.15], [9.5, 12, 1.25], [12.5, 4, 1.15], [-9, -9, 1.05], [7.5, -8, 1.1]]) near.push([x, hAt(x, z), z, s]);
  const bTex = blossomTex(); bTex.repeat.set(2, 2);
  const cTex = cardTex();
  const pinks = [0xffffff, 0xfde6f4, 0xf8d0ea, 0xfff0f8, 0xf4c0e0, 0xeeb2d8].map((c) => new THREE.Color(c));
  const clumpM = new THREE.MeshStandardMaterial({ map: bTex, bumpMap: bTex, bumpScale: 2.5, roughness: 0.85, emissive: 0xffc8e6, emissiveIntensity: 0.1, envMapIntensity: 0.5 });
  const cardM = new THREE.MeshStandardMaterial({ map: cTex, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8, emissive: 0xffc8e6, emissiveIntensity: 0.12, envMapIntensity: 0.5 });
  const btx = barkTex(); btx.repeat.set(2, 3);
  const woodM = new THREE.MeshStandardMaterial({ map: btx, bumpMap: btx, bumpScale: 2, color: 0x8a6a5e, roughness: 0.9 });
  const TPL = [0, 1, 2].map(() => sakuraTemplate(R));
  const groups = [[], [], []]; near.forEach((t, i) => groups[i % 3].push(t));
  groups.forEach((list, k) => {
    const T = TPL[k], wm = new THREE.InstancedMesh(T.wood, woodM, list.length), cm = new THREE.InstancedMesh(T.clump, clumpM, list.length), km = new THREE.InstancedMesh(T.card, cardM, list.length);
    list.forEach(([x, y, z, s], i) => {
      q.setFromAxisAngle(Yax, R() * 6.28); mtx.compose(ps.set(x, y, z), q, sc.setScalar(s));
      wm.setMatrixAt(i, mtx); cm.setMatrixAt(i, mtx); km.setMatrixAt(i, mtx);
      const col = pinks[Math.floor(R() * pinks.length)]; cm.setColorAt(i, col); km.setColorAt(i, col);
    });
    for (const m of [wm, cm, km]) { m.castShadow = true; m.receiveShadow = true; scene.add(m); }
  });
  {
    const canG = blobGeo([[0, 0.3, 0, 1.1], [1.05, 0, 0.3, 0.85], [-0.95, 0.05, -0.4, 0.9], [0.3, 0.1, -1.05, 0.8], [-0.4, 0.15, 1.0, 0.8], [0.6, 0.6, 0.5, 0.72], [-0.5, 0.65, -0.3, 0.72]], 3);
    const can = new THREE.InstancedMesh(canG, clumpM, far.length), trk = new THREE.InstancedMesh(simpleTrunk(), woodM, far.length);
    far.forEach(([x, y, z, s], i) => {
      q.setFromAxisAngle(Yax, R() * 6.28);
      mtx.compose(ps.set(x, y + 2.25 * s, z), q, sc.set(1.25 * s, 1.05 * s, 1.25 * s)); can.setMatrixAt(i, mtx); can.setColorAt(i, pinks[Math.floor(R() * pinks.length)]);
      mtx.compose(ps.set(x, y - 0.05, z), q, sc.setScalar(s)); trk.setMatrixAt(i, mtx);
    });
    can.castShadow = can.receiveShadow = true; trk.castShadow = true; scene.add(can, trk);
  }

  // valley town with evening lights
  {
    const fuj = new THREE.Vector2(-60, -195), houses = [], blos = [], fields = [], lights = [];
    for (let gx = -260; gx <= 260; gx += 3.3) for (let gz = -300; gz <= 60; gz += 3.3) {
      const x = gx + rr(-0.8, 0.8), z = gz + rr(-0.8, 0.8);
      const y = hAt(x, z); if (y > VY + 1.2) continue;
      if (Math.hypot(x - fuj.x, z - fuj.y) < 155) continue;
      if (Math.hypot(x - CAMF.x, z - CAMF.z) > 280) continue;
      const r = R();
      if (r < 0.5) { houses.push([x, y, z, rr(1.1, 1.9), rr(1.0, 1.6), rr(0.7, 1.3), R() * 0.4]); if (R() < 0.35) lights.push(x + rr(-0.6, 0.6), y + rr(0.4, 0.9), z + rr(-0.6, 0.6)); }
      else if (r < 0.58) blos.push([x, y, z, rr(1.2, 2.2)]);
      else if (r < 0.64) fields.push([x, y, z, rr(4, 9), rr(3, 6)]);
    }
    const boxG = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    const gab = new THREE.CylinderGeometry(0.57735, 0.57735, 1, 3, 1).rotateX(-Math.PI / 2).translate(0, 0.288675, 0).scale(1, 1 / 0.866, 1).rotateY(Math.PI / 2);
    const hw = new THREE.InstancedMesh(boxG, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }), houses.length);
    const hr = new THREE.InstancedMesh(gab, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, flatShading: true }), houses.length);
    const walls = [0xf4efe6, 0xe9e2d4, 0xd9c7a8, 0xf8f6f1, 0xc9a882].map((c) => new THREE.Color(c)), roofs = [0x47505e, 0x3b4250, 0x5a5048, 0x6b7280, 0x8a3a2a].map((c) => new THREE.Color(c));
    houses.forEach(([x, y, z, w, d, h, ry], i) => {
      q.setFromAxisAngle(Yax, ry);
      mtx.compose(ps.set(x, y - 0.1, z), q, sc.set(w, h, d)); hw.setMatrixAt(i, mtx); hw.setColorAt(i, walls[i % walls.length]);
      mtx.compose(ps.set(x, y - 0.1 + h, z), q, sc.set(w * 1.15, 0.5, d * 1.2)); hr.setMatrixAt(i, mtx); hr.setColorAt(i, roofs[i % roofs.length]);
    });
    hw.receiveShadow = hr.receiveShadow = true; scene.add(hw, hr);
    const bm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), clumpM, blos.length);
    blos.forEach(([x, y, z, s], i) => { mtx.compose(ps.set(x, y + s * 0.8, z), q.identity(), sc.set(s, s * 0.75, s)); bm.setMatrixAt(i, mtx); bm.setColorAt(i, pinks[i % pinks.length]); });
    scene.add(bm);
    const fm = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), fields.length);
    const fc = [0xb9c46a, 0x9bbd5c, 0xd6c77e, 0x7fa84f, 0xc7d58a].map((c) => new THREE.Color(c));
    fields.forEach(([x, y, z, w, d], i) => { q.setFromAxisAngle(Yax, R() * 0.5); mtx.compose(ps.set(x, y + 0.03, z), q, sc.set(w, 1, d)); fm.setMatrixAt(i, mtx); fm.setColorAt(i, fc[i % fc.length]); });
    fm.receiveShadow = true; scene.add(fm);
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lights, 3));
    const lpts = new THREE.Points(lg, new THREE.PointsMaterial({ color: 0xffc06a, size: 1.6, map: GLOW, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    lpts.frustumCulled = false; scene.add(lpts);
  }

  // wild grass tufts + shrubs at tree bases (sparse / medium / dense) and across the meadow
  {
    const okG = (x, z) => !(Math.abs(x) < 5.8 && Math.abs(z) < 5.8) && !(z > 5 && z < 36 && Math.abs(x - pathX(z)) < 1.35) && Math.hypot(x + 13, z - 2) > 2.2;
    const tufts = [], bushes = [];
    const scat = (x0, z0, n, rMin, rMax, sMin, sMax) => { for (let i = 0; i < n; i++) { const a = R() * 6.283, r = rMin + Math.pow(R(), 0.7) * (rMax - rMin), x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r; if (okG(x, z)) tufts.push([x, hAt(x, z) - 0.03, z, rr(sMin, sMax)]); } };
    near.forEach(([x, y, z, s]) => {
      const d = R(), n = d < 0.25 ? 3 + ((R() * 3) | 0) : d < 0.65 ? 8 + ((R() * 6) | 0) : 16 + ((R() * 10) | 0);
      scat(x, z, n, 0.25, (1.4 + (d > 0.65 ? 1.2 : 0)) * s, 0.7, 1.5);
      const nb = d < 0.25 ? (R() < 0.3 ? 1 : 0) : d < 0.65 ? 1 + ((R() * 2) | 0) : 2 + ((R() * 3) | 0);
      for (let k = 0; k < nb; k++) { const a = R() * 6.283, r = rr(0.6, 1.9) * s, bx = x + Math.cos(a) * r, bz = z + Math.sin(a) * r; if (okG(bx, bz)) bushes.push([bx, hAt(bx, bz) - 0.1, bz, rr(0.35, 0.75)]); }
    });
    far.forEach(([x, y, z, s]) => { scat(x, z, 3 + ((R() * 6) | 0), 0.3, 2.4 * s, 1.2, 2.2); if (R() < 0.6) bushes.push([x + rr(-1.6, 1.6), y - 0.1, z + rr(-1.6, 1.6), rr(0.6, 1.1)]); });
    for (let i = 0; i < 700; i++) { const a = R() * 6.283, e = 6 + R() * 32, x = (Math.cos(a) * e) / 0.7, z = 6 + Math.sin(a) * e; if (okG(x, z) && hAt(x, z) > -1) tufts.push([x, hAt(x, z) - 0.03, z, rr(0.6, 1.3)]); }
    const tuftM = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9, envMapIntensity: 0.4 });
    const gTint = [0xffffff, 0xe8f0d0, 0xd8e6b8, 0xf2eccc, 0xc8d8a8].map((c) => new THREE.Color(c));
    const TG = [tuftGeo(R, 12), tuftGeo(R, 9), tuftGeo(R, 15)], tg = [[], [], []];
    tufts.forEach((t, i) => tg[i % 3].push(t));
    tg.forEach((list, k) => {
      const im = new THREE.InstancedMesh(TG[k], tuftM, list.length);
      list.forEach(([x, y, z, s], i) => { q.setFromAxisAngle(Yax, R() * 6.28); mtx.compose(ps.set(x, y, z), q, sc.set(s, s * rr(0.8, 1.3), s)); im.setMatrixAt(i, mtx); im.setColorAt(i, gTint[(R() * gTint.length) | 0]); });
      im.receiveShadow = true; scene.add(im);
    });
    const lt = leafTex(); lt.repeat.set(3, 2);
    const bushM = new THREE.MeshStandardMaterial({ map: lt, bumpMap: lt, bumpScale: 2, roughness: 0.9, envMapIntensity: 0.4 });
    const bTint = [0xffffff, 0xdfe8c8, 0xc8d6a8, 0xe6dcae, 0xb8c898].map((c) => new THREE.Color(c));
    const bG = blobGeo([[0, 0.55, 0, 0.75], [0.6, 0.35, 0.2, 0.55], [-0.55, 0.38, -0.15, 0.6], [0.1, 0.4, -0.6, 0.5], [-0.2, 0.35, 0.6, 0.5]], 5, 0.8);
    const bm = new THREE.InstancedMesh(bG, bushM, bushes.length);
    bushes.forEach(([x, y, z, s], i) => { q.setFromAxisAngle(Yax, R() * 6.28); mtx.compose(ps.set(x, y, z), q, sc.set(s * rr(0.9, 1.3), s * rr(0.7, 1.0), s * rr(0.9, 1.3))); bm.setMatrixAt(i, mtx); bm.setColorAt(i, bTint[(R() * bTint.length) | 0]); });
    bm.castShadow = bm.receiveShadow = true; scene.add(bm);
  }

  // falling petals
  const NP = 520, ps0 = new THREE.Shape();
  ps0.moveTo(0, 0); ps0.bezierCurveTo(0.05, 0.03, 0.06, 0.09, 0, 0.12); ps0.bezierCurveTo(-0.06, 0.09, -0.05, 0.03, 0, 0);
  const petG = new THREE.ShapeGeometry(ps0, 4).translate(0, -0.06, 0).scale(1.4, 1.4, 1.4);
  const pet = new THREE.InstancedMesh(petG, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffc0dc, emissiveIntensity: 0.35, roughness: 0.7, side: THREE.DoubleSide }), NP);
  pet.frustumCulled = false; scene.add(pet);
  const P = [], eul = new THREE.Euler();
  const spawn = (p, any) => { p.x = rr(-28, 16); p.y = any ? rr(0, 15) : rr(12, 16); p.z = rr(-12, 40); p.vx = rr(0.35, 0.8); p.vy = -rr(0.25, 0.5); p.vz = rr(-0.15, 0.15); p.rx = R() * 6; p.ry = R() * 6; p.wx = rr(1, 3); p.wy = rr(1, 3); p.ph = R() * 6; };
  for (let i = 0; i < NP; i++) { const p = {}; spawn(p, true); P.push(p); pet.setColorAt(i, pinks[i % pinks.length]); }

  const START = new THREE.Vector3(-1.5, 8.5, 12), STGT = new THREE.Vector3(-4, 7.5, -20);
  const pos = new THREE.Vector3(), tg = new THREE.Vector3(), ofs = new THREE.Vector3();
  let yawOff = 0, yawVel = 0, lastDrag = 0, zoom = 1, smx = 0, smy = 0, svx = 0, svy = 0;
  function layout(w, h) { camera.aspect = w / h; const a = w / h; zoom = a < 0.8 ? 1.7 : a < 1.2 ? 1.3 : 1; camera.updateProjectionMatrix(); }
  function update(dt, clock, j, mx, my) {
    const k = easeIO(sstep(0.48, 0.82, j));
    svx += (mx - smx) * 24 * dt; svy += (my - smy) * 24 * dt;
    const dm = Math.exp(-dt * 6.5); svx *= dm; svy *= dm; smx += svx * dt; smy += svy * dt;
    if (performance.now() - lastDrag > 80) { yawOff += yawVel * dt; yawVel *= Math.exp(-dt * 3); }
    yawOff = clamp(yawOff, -0.5, 0.5);
    pos.lerpVectors(START, CAMF, k); tg.lerpVectors(STGT, TGTF, k);
    ofs.subVectors(pos, tg).multiplyScalar(lerp(1, zoom, k)).applyAxisAngle(Yax, yawOff - smx * 0.06 * k + Math.sin(clock * 0.08) * 0.008);
    ofs.y += smy * 1.4 * k;
    camera.position.copy(tg).add(ofs); camera.lookAt(tg);
    dome.position.copy(camera.position);
    const gust = 1 + 0.6 * Math.sin(clock * 0.5);
    P.forEach((p, i) => {
      p.x += (p.vx * gust + Math.sin(clock * p.wx + p.ph) * 0.25) * dt; p.y += p.vy * dt; p.z += (p.vz + Math.cos(clock * p.wy + p.ph) * 0.15) * dt;
      p.rx += dt * p.wx; p.ry += dt * p.wy;
      if (p.y < hAt(p.x, p.z) || p.x > 22) spawn(p, false);
      eul.set(p.rx, p.ry, 0); q.setFromEuler(eul);
      mtx.compose(ps.set(p.x, p.y, p.z), q, sc.set(1, 1, 1)); pet.setMatrixAt(i, mtx);
    });
    pet.instanceMatrix.needsUpdate = true;
  }
  function drag(d) { yawOff = clamp(yawOff - d * 0.6, -0.5, 0.5); yawVel = clamp(-d * 40, -2, 2); lastDrag = performance.now(); }
  function dispose() {
    const seen = new Set();
    scene.traverse((o) => {
      if (o.geometry && !seen.has(o.geometry)) { seen.add(o.geometry); o.geometry.dispose(); }
      const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of ms) if (!seen.has(m)) { seen.add(m); for (const kk of ['map', 'bumpMap', 'emissiveMap']) if (m[kk]) m[kk].dispose(); m.dispose(); }
    });
    env.dispose();
  }
  return { scene, camera, layout, update, drag, dispose, hero: [pag.group, torii] };
}
