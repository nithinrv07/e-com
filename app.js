{
const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rs = n => '₹' + n.toLocaleString('en-IN');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

/* ---------- catalogue: change names, sizes and prices here ---------- */
const SIZES = [{ id: '6x8', a: 6, b: 8, p: 699, k: 1 }, { id: '8x10', a: 8, b: 10, p: 949, k: 1.2 }, { id: '12x18', a: 12, b: 18, p: 1699, k: 1.6 }];
const FIN = [
  { id: 'black', n: 'Black', c: '#1d1b1c', m: 0, r: .45, p: 0, d: 'Satin paint' }, { id: 'white', n: 'White', c: '#f4f1ec', m: 0, r: .5, p: 0, d: 'Satin paint' },
  { id: 'oak', n: 'Oak', c: '#c99a62', m: 0, r: .6, p: 150, d: 'Light and warm' }, { id: 'walnut', n: 'Walnut', c: '#6b4027', m: 0, r: .55, p: 200, d: 'Dark and rich' },
  { id: 'gold', n: 'Gold', c: '#eebb55', m: .55, r: .34, p: 250, d: 'Soft metallic' }];
const MOUNT = [{ id: 'none', n: 'None', w: 0, p: 0 }, { id: 'thin', n: 'Thin', w: 1, p: 80 }, { id: 'wide', n: 'Wide', w: 2.2, p: 140 }];
const FRONT = [{ id: 'clear', n: 'Clear acrylic', p: 0 }, { id: 'matt', n: 'Anti-glare', p: 120 }];
const COUNT = [{ id: 1, n: 'One frame', off: 0 }, { id: 3, n: 'Set of 3', off: .1 }, { id: 5, n: 'Set of 5', off: .15 }];
const WALLS = [['Gallery red', '#6d1a2c'], ['Plaster', '#e9dfd8'], ['Slate blue', '#4d6a86'], ['Clay', '#b8694c'], ['Charcoal', '#3a3839']];
/* supplier costs (samples) and anything changed on the admin prices page */
[[SIZES, [330, 460, 840]], [FIN, [0, 0, 80, 110, 130]], [MOUNT, [0, 35, 60]], [FRONT, [0, 60]]].forEach(([l, c]) => l.forEach((o, i) => { o.cost = c[i]; o.on = true; }));
const FEE = { free: 1500, std: 99, exp: 249 }, LISTS = { size: SIZES, finish: FIN, mount: MOUNT, front: FRONT };
try { const c = JSON.parse(localStorage.getItem('rail-cat')); if (c) { Object.assign(FEE, c.fee); for (const k in LISTS) LISTS[k].forEach(o => Object.assign(o, c[k]?.[o.id])); COUNT.forEach(o => o.off = c.off?.[o.id] ?? o.off); } } catch {}
const by = (l, id) => l.find(x => x.id === id);

/* ---------- original prints, drawn in code ---------- */
const poly = (g, c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach(p => g.lineTo(...p)); g.fill(); };
const disc = (g, c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const grad = (g, W, H, ...c) => { const l = g.createLinearGradient(0, 0, 0, H); c.forEach((x, i) => l.addColorStop(i / (c.length - 1), x)); g.fillStyle = l; g.fillRect(0, 0, W, H); };
const hill = (g, c, W, H, y, amp, f, ph) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, y + Math.sin(x / W * f + ph) * amp + Math.sin(x / W * f * 2.7 + ph) * amp * .35); g.lineTo(W, H); g.fill(); };
const ART = [
  { n: 'First boat out', d(g, W, H, s) { grad(g, W, H * .6, '#f6a56b', '#fbd9a5'); disc(g, '#fff3d0', W * .62, H * .46, s * .13); g.fillStyle = '#2f7f93'; g.fillRect(0, H * .55, W, H);
    for (let i = 0; i < 9; i++) hill(g, ['#2f7f93', '#287387', '#21667a', '#1b596d', '#154c60'][i % 5], W, H, H * (.57 + i * .05), s * .008, 16, i * 1.7);
    g.fillStyle = '#ffe6b4'; for (let i = 0; i < 9; i++) g.fillRect(W * .62 - s * (.12 - i * .01), H * (.57 + i * .025), s * (.24 - i * .02), s * .008);
    const x = W * .34, y = H * .66; poly(g, '#fff6e6', [[x, y - s * .34], [x, y - s * .03], [x + s * .2, y - s * .03]]); poly(g, '#e4543b', [[x - s * .02, y - s * .28], [x - s * .02, y - s * .03], [x - s * .13, y - s * .03]]); poly(g, '#3a1d22', [[x - s * .17, y], [x + s * .23, y], [x + s * .15, y + s * .07], [x - s * .1, y + s * .07]]); } },
  { n: 'Blue hills', d(g, W, H, s) { grad(g, W, H, '#fbe3d3', '#f3b8a4', '#c98aa0'); disc(g, '#f26b4f', W * .3, H * .27, s * .11); ['#b9a3c4', '#8d8bb8', '#6272a3', '#3e5787', '#223b63', '#12243f'].forEach((c, i) => hill(g, c, W, H, H * (.42 + i * .1), s * (.05 + i * .008), 5 + i, i * 2.1)); } },
  { n: 'Lemons', d(g, W, H, s) { g.fillStyle = '#2e6fb7'; g.fillRect(0, 0, W, H); [[.28, .24, .4], [.7, .4, -.5], [.32, .62, -.3], [.74, .8, .6]].forEach(([x, y, a], i) => { g.save(); g.translate(W * x, H * y); g.rotate(a); g.fillStyle = '#1d4f8a'; g.beginPath(); g.ellipse(s * .025, s * .035, s * .19, s * .13, 0, 0, 7); g.fill();
    g.fillStyle = '#2f8a52'; g.beginPath(); g.ellipse(-s * .2, -s * .1, s * .12, s * .045, .7, 0, 7); g.fill(); g.fillStyle = '#ffd22e'; g.beginPath(); g.ellipse(0, 0, s * .17, s * .125, 0, 0, 7); g.fill(); disc(g, '#ffd22e', s * .165, 0, s * .03); g.fillStyle = '#ffe98a'; g.beginPath(); g.ellipse(-s * .04, -s * .05, s * .08, s * .025, -.2, 0, 7); g.fill();
    if (i % 2) { disc(g, '#fff7d6', 0, 0, s * .115); disc(g, '#ffdf57', 0, 0, s * .098); g.strokeStyle = '#fff7d6'; g.lineWidth = s * .009; for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(k * .785) * s * .1, Math.sin(k * .785) * s * .1); g.stroke(); } } g.restore(); }); } },
  { n: 'City, late', d(g, W, H, s) { grad(g, W, H, '#141b4d', '#3c3b86', '#c8638a'); disc(g, '#fdf3d6', W * .7, H * .2, s * .1); disc(g, '#1f2559', W * .735, H * .185, s * .085); let r = 7; const R = () => (r = r * 16807 % 2147483647) / 2147483647;
    for (let l = 0; l < 3; l++) for (let x = -s * .05; x < W;) { const w = s * (.1 + R() * .12), h = H * (.24 + R() * .3 - l * .07 + .04), y = H - h; g.fillStyle = ['#5a4590', '#36306f', '#171a42'][l]; g.fillRect(x, y, w, h); if (l) { g.fillStyle = '#ffd98a'; for (let a = x + s * .015; a < x + w - s * .02; a += s * .03) for (let b = y + s * .02; b < H; b += s * .042) if (R() > .55) g.fillRect(a, b, s * .013, s * .02); } x += w + s * .006; } } },
  { n: 'Monsoon leaves', d(g, W, H, s) { g.fillStyle = '#f4d9d0'; g.fillRect(0, 0, W, H); [[.1, 1.02, -.15, '#1d5a45'], [.95, 1, -.55, '#2f7d5b'], [.5, 1.05, .1, '#14463a'], [.05, .55, .75, '#4a9a6b'], [1, .5, -.95, '#1d5a45']].forEach(([x, y, a, c]) => { g.save(); g.translate(W * x, H * y); g.rotate(a); const L = s * .85; g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-L * .34, -L * .5, 0, -L); g.quadraticCurveTo(L * .34, -L * .5, 0, 0); g.fill(); g.strokeStyle = '#f4d9d0'; g.lineWidth = s * .007; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L); for (let i = 1; i < 9; i++) { const q = L * i / 10, z = Math.sin(i / 10 * 3.14) * L * .15; g.moveTo(0, -q); g.lineTo(-z, -q - L * .08); g.moveTo(0, -q); g.lineTo(z, -q - L * .08); } g.stroke(); g.restore(); }); } },
  { n: 'Window cat', d(g, W, H, s) { g.fillStyle = '#e8743b'; g.fillRect(0, 0, W, H); g.save(); g.beginPath(); g.rect(W * .12, H * .1, W * .76, H * .66); g.clip(); grad(g, W, H * .8, '#8fd0ea', '#dff3f2'); disc(g, '#fff', W * .3, H * .28, s * .07); disc(g, '#fff', W * .38, H * .26, s * .09); disc(g, '#fff', W * .47, H * .29, s * .06); hill(g, '#5ea37a', W, H, H * .62, s * .04, 6, 1); g.restore();
    g.fillStyle = '#fff4e4'; g.fillRect(W * .49, H * .1, W * .02, H * .66); g.fillRect(W * .06, H * .76, W * .88, H * .045); const x = W * .56, y = H * .76, k = s * .9; g.fillStyle = '#2a1a22'; g.beginPath(); g.ellipse(x, y - k * .14, k * .13, k * .16, 0, 0, 7); g.fill(); disc(g, '#2a1a22', x, y - k * .33, k * .095); poly(g, '#2a1a22', [[x - k * .09, y - k * .35], [x - k * .08, y - k * .47], [x - k * .01, y - k * .41]]); poly(g, '#2a1a22', [[x + k * .09, y - k * .35], [x + k * .08, y - k * .47], [x + k * .01, y - k * .41]]); g.fillRect(x - k * .13, y - k * .06, k * .26, k * .06); g.strokeStyle = '#2a1a22'; g.lineWidth = k * .035; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + k * .1, y - k * .03); g.bezierCurveTo(x + k * .32, y, x + k * .2, y + k * .16, x + k * .3, y + k * .15); g.stroke(); } },
  { n: 'Morning cup', d(g, W, H, s) { g.fillStyle = '#f2b84b'; g.fillRect(0, 0, W, H); g.fillStyle = '#b5432f'; g.fillRect(0, H * .68, W, H); const x = W / 2, y = H * .68; g.fillStyle = '#8f3123'; g.beginPath(); g.ellipse(x + s * .08, y + s * .1, s * .36, s * .06, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y + s * .07, s * .32, s * .055, 0, 0, 7); g.fill(); g.strokeStyle = '#e9e4f0'; g.lineWidth = s * .04; g.beginPath(); g.arc(x + s * .22, y - s * .09, s * .08, 0, 7); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - s * .22, y - s * .22); g.bezierCurveTo(x - s * .22, y + s * .1, x - s * .1, y + s * .07, x, y + s * .07); g.bezierCurveTo(x + s * .1, y + s * .07, x + s * .22, y + s * .1, x + s * .22, y - s * .22); g.fill(); g.fillStyle = '#e4dfe9'; g.beginPath(); g.ellipse(x, y - s * .22, s * .22, s * .045, 0, 0, 7); g.fill(); g.fillStyle = '#6b3a22'; g.beginPath(); g.ellipse(x, y - s * .213, s * .19, s * .033, 0, 0, 7); g.fill(); g.strokeStyle = '#fff7e0'; g.lineWidth = s * .018; g.lineCap = 'round'; [-.09, 0, .09].forEach(o => { g.beginPath(); g.moveTo(x + s * o, y - s * .32); g.bezierCurveTo(x + s * (o + .06), y - s * .4, x + s * (o - .06), y - s * .46, x + s * o, y - s * .55); g.stroke(); }); } }];
const cache = {};
const art = (i, land) => cache[i + (land ? 'l' : 'p')] ||= (() => { const c = document.createElement('canvas'); c.width = land ? 1200 : 860; c.height = land ? 860 : 1200; ART[i].d(c.getContext('2d'), c.width, c.height, 860); return c; })();

/* ---------- state ---------- */
const blank = i => ({ art: i, img: null, ow: 0, oh: 0, rot: 0, z: 1, x: .5, y: .5 });
let S = { count: 1, shape: 'p', size: '8x10', finish: 'oak', mount: 'wide', front: 'clear', wall: 0, view: 'close', cur: 0 };
let slots = [0, 1, 3, 2, 5].map(blank), bag = [];
try { bag = JSON.parse(localStorage.getItem('rail-bag')) || []; } catch {}
const spec = (o = S) => { const z = by(SIZES, o.size), m = by(MOUNT, o.mount), L = o.shape === 'l'; return { w: L ? z.b : z.a, h: L ? z.a : z.b, m: m.w }; };
const one = o => { const z = by(SIZES, o.size); return z.p + Math.round(by(FIN, o.finish).p * z.k) + by(MOUNT, o.mount).p + by(FRONT, o.front).p; };
const price = () => Math.round(one(S) * S.count * (1 - by(COUNT, S.count).off));
const src = (s, land) => s.img || art(s.art, land);
/* crop box in source pixels, after rotation */
const crop = (s, w, h, land) => { const i = src(s, land), t = s.rot % 2, W = t ? i.height : i.width, H = t ? i.width : i.height, k = Math.min(W / w, H / h) / s.z; return { i, W, H, cw: w * k, ch: h * k, x: (W - w * k) * s.x, y: (H - h * k) * s.y }; };
const paint = (c, s, w, h, max = 1024) => { const land = w > h, r = crop(s, w, h, land), k = max / Math.max(w, h), g = c.getContext('2d'); c.width = w * k; c.height = h * k; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); const f = c.width / r.cw; g.scale(f, f); g.translate(-r.x + r.W / 2, -r.y + r.H / 2); g.rotate(s.rot * Math.PI / 2); g.drawImage(r.i, -r.i.width / 2, -r.i.height / 2); return c; };
const flat = (s, o, max = 200) => { const { w, h, m } = spec(o), c = document.createElement('canvas'), W = w + 2 * m + 2, H = h + 2 * m + 2, k = max / Math.max(W, H), g = c.getContext('2d'); c.width = W * k; c.height = H * k; g.fillStyle = by(FIN, o.finish).c; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#fbf8f3'; g.fillRect(k, k, c.width - 2 * k, c.height - 2 * k); g.drawImage(paint(document.createElement('canvas'), s, w, h, max), (1 + m) * k, (1 + m) * k, w * k, h * k); return c.toDataURL('image/jpeg', .8); };

/* ---------- 3D ---------- */
const HANG = [['wide', 'p', '8x10', 'oak', 0], ['thin', 'l', '8x10', 'black', 1], ['wide', 'p', '8x10', 'gold', 5], ['thin', 'p', '8x10', 'white', 2], ['thin', 'l', '8x10', 'walnut', 3], ['wide', 'p', '8x10', 'black', 6], ['thin', 'p', '8x10', 'gold', 4]].map(([mount, shape, size, finish, a]) => ({ mount, shape, size, finish, front: 'clear', a }));
let G = null;
const FW = 1;
function kit() {
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const make = c => { const r = new T.WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; return r; };
  const env = r => { const s = new T.Scene(), b = (c, x, y, z, w, h, d) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); s.add(m); }; b('#8a7c78', 0, 0, 0, 40, 40, 40); b(new T.Color(9, 8, 7), -8, 14, 8, 10, .4, 6); b(new T.Color(5, 5, 6), 16, 4, 10, .4, 12, 5); b(new T.Color(3, 2.6, 2.2), 0, -4, 18, 12, 3, .4); return new T.PMREMGenerator(r).fromScene(s, .03).texture; };
  const canvasTex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const grain = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#eee'; g.fillRect(0, 0, 1024, 128); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${Math.random() > .5 ? '70,45,30' : '255,255,255'},${Math.random() * .2})`; g.lineWidth = .5 + Math.random() * 2; const y = Math.random() * 128, a = Math.random() * 6; g.beginPath(); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + Math.sin(x / 163 * 1 + i) * a); g.stroke(); } const t = canvasTex(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t; })();
  /* moulding: a stepped profile swept round four mitred sides */
  const PROF = [[0, .1], [0, .5], [.12, .58], [.2, .58], [.26, .74], [.46, .92], [.8, .96], [.94, .9], [FW, .78], [FW, 0]];
  const moulding = (w, h) => { const p = [], uv = [], q = (u, z) => [[-w / 2 - u, -h / 2 - u, z], [w / 2 + u, -h / 2 - u, z], [w / 2 + u, h / 2 + u, z], [-w / 2 - u, h / 2 + u, z]]; let v = 0;
    for (let i = 0; i < PROF.length - 1; i++) { const A = q(...PROF[i]), B = q(...PROF[i + 1]), l = Math.hypot(PROF[i + 1][0] - PROF[i][0], PROF[i + 1][1] - PROF[i][1]);
      for (let s = 0; s < 4; s++) { const n = (s + 1) % 4, ax = s % 2, t = a => a[ax] / 14 + s * .31; [[A[s], v], [B[s], v + l], [B[n], v + l], [A[s], v], [B[n], v + l], [A[n], v]].forEach(([a, k]) => { p.push(...a); uv.push(t(a), k / 3); }); } v += l; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
  const finMat = f => { const c = new T.Color(f.c), U = { cA: { value: c.clone() }, cB: { value: c.clone() }, a2: { value: new T.Vector2(f.m, f.r) }, b2: { value: new T.Vector2(f.m, f.r) }, pr: { value: 1 }, hh: { value: 8 } }; const m = new T.MeshStandardMaterial({ map: grain, side: T.DoubleSide }); m.userData.U = U;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
      s.fragmentShader = 'varying vec3 vP;uniform vec3 cA,cB;uniform vec2 a2,b2;uniform float pr,hh;\n' + s.fragmentShader.replace('#include <color_fragment>', 'float lv=(vP.y/hh+1.)*.5+.03*sin(vP.x*1.2+pr*11.);float k=step(lv,pr*1.2-.08);vec2 mr=mix(a2,b2,k);diffuseColor.rgb*=mix(cA,cB,k);').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mr.y;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mr.x;'); }; return m; };
  const std = o => new T.MeshStandardMaterial({ roughness: .85, envMapIntensity: .45, ...o });
  const board = std({ color: '#fbf8f3' }), kraft = std({ color: '#a98460' }), steel = std({ envMapIntensity: 1, color: '#c9c3bb', metalness: .8, roughness: .35 }), brass = std({ envMapIntensity: 1, color: '#d8a84a', metalness: .85, roughness: .3 });
  const glass = { clear: new T.MeshPhysicalMaterial({ color: '#fff', transparent: true, opacity: .1, roughness: .06, clearcoat: 1, depthWrite: false }), matt: new T.MeshStandardMaterial({ color: '#fff', transparent: true, opacity: .035, roughness: .9, depthWrite: false }) };
  const add = (g, geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const wire = (pts, r, mat) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 20, r, 6), mat);
  function frame(o, tex, mat) { const { w, h, m } = spec(o), W = w + 2 * m, H = h + 2 * m, g = new T.Group(); add(g, moulding(W, H), mat);
    const pr = add(g, new T.PlaneGeometry(w + (m ? .2 : 0), h + (m ? .2 : 0)), std({ map: tex, envMapIntensity: .2 }), 0, 0, m ? .2 : .26); pr.castShadow = false;
    if (m) { const s = new T.Shape([[-W, -H], [W, -H], [W, H], [-W, H]].map(a => new T.Vector2(a[0] / 2, a[1] / 2))); s.holes.push(new T.Path([[-w, -h], [-w, h], [w, h], [w, -h]].map(a => new T.Vector2(a[0] / 2, a[1] / 2)))); add(g, new T.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false }), board, 0, 0, .22); }
    add(g, new T.PlaneGeometry(W, H), glass[o.front], 0, 0, .46).castShadow = false; const bk = add(g, new T.PlaneGeometry(W + 1, H + 1), kraft, 0, 0, .02); bk.rotation.y = Math.PI;
    [-1, 1].forEach(s => { const r = add(g, new T.TorusGeometry(.28, .06, 8, 20), steel, s * W * .36, H * .22, -.05); r.castShadow = false; }); g.add(wire([V(-W * .36, H * .22, -.08), V(0, H * .32, -.12), V(W * .36, H * .22, -.08)], .035, steel));
    g.userData = { W: W + 2, H: H + 2, print: pr }; return g; }
  const drop = g => g.traverse(n => { if (n.geometry) n.geometry.dispose(); if (n === g.userData.print) { n.material.map.dispose(); n.material.dispose(); } });
  const light = (s, x, y, z, r) => { const d = new T.DirectionalLight('#fff4e8', 1.75); d.position.set(x, y, z); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.radius = 5; d.shadow.bias = -.0004; d.shadow.normalBias = .04; Object.assign(d.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 260 }); s.add(d, d.target, new T.HemisphereLight('#fff', '#e3cfca', .95)); return d; };
  return { T, V, make, env, canvasTex, finMat, frame, drop, light, add, wire, std, brass, moulding };
}

/* ---------- hero: frames hanging on a rail ---------- */
const rail = $('rail');
rail.innerHTML = HANG.map((o, i) => `<button data-i="${i}"><b>${ART[o.a].n}</b><span>${by(FIN, o.finish).n} frame, ${rs(one(o))}</span></button>`).join('');
const railText = () => [...rail.children].forEach((b, i) => b.querySelector('span').textContent = `${by(FIN, HANG[i].finish).n} frame, ${rs(one(HANG[i]))}`);
function hero() {
  const { T, V, make, env, canvasTex, finMat, frame, light, wire, brass, add } = G, cv = $('wall'), r = make(cv), sc = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 1, 400); sc.environment = env(r); sc.background = new T.Color('#6d1a2c');
  const sun = light(sc, -14, 34, 46, 60); add(sc, new T.PlaneGeometry(900, 400), new T.MeshStandardMaterial({ color: '#6d1a2c', roughness: .95, envMapIntensity: .25 }), 0, 0, -1.2);
  const rod = add(sc, new T.CylinderGeometry(.22, .22, 900, 12), brass, 0, 0, .2); rod.rotation.z = Math.PI / 2;
  const pc = document.createElement('canvas'); pc.width = pc.height = 256; { const g = pc.getContext('2d'), l = g.createRadialGradient(128, 128, 4, 128, 128, 126); l.addColorStop(0, 'rgba(255,205,170,.5)'); l.addColorStop(1, 'rgba(255,190,160,0)'); g.fillStyle = l; g.fillRect(0, 0, 256, 256); }
  const pool = new T.MeshBasicMaterial({ map: canvasTex(pc), transparent: true, depthWrite: false });
  const F = HANG.map((o, i) => { const f = frame(o, canvasTex(paint(document.createElement('canvas'), blank(o.a), spec(o).w, spec(o).h, 700)), finMat(by(FIN, o.finish))), p = new T.Group(), { W, H } = f.userData, c = 3.6, y = -c - H / 2; f.position.set(0, y, 0); p.add(f); [-1, 1].forEach(s => p.add(wire([V(0, 0, .3), V(s * W * .15, -c * .5, .25), V(s * W * .3, -c - .1, .2)], .06, brass))); const hook = add(p, new T.TorusGeometry(.42, .1, 8, 20), brass, 0, .05, .3); hook.rotation.y = Math.PI / 2; const l = new T.Mesh(new T.PlaneGeometry(W + 16, 36), pool); l.position.set(0, -12, -1.1); sc.add(p, l); return { p, f, l, W, H, a: calm ? 0 : .09 * (i % 2 ? 1 : -1), v: 0, x: 0, lift: 0, hov: 0 }; });
  let k = .05, H = 1, W = 1, ry = 0, last = 0, lv = 0, live = true, awake = 200, pick = -1;
  const btn = [...rail.children];
  const size = () => { if (!cv.clientWidth) return; W = cv.clientWidth; H = cv.clientHeight; const box = $('say').getBoundingClientRect(), hb = cv.getBoundingClientRect(), top = box.bottom - hb.top + 26, free = H - top - 96; k = Math.max(21 / free, 21 / W); const vh = H * k; r.setSize(W, H, false); cam.aspect = W / H; const d = vh / 2 / Math.tan(12 * Math.PI / 180); cam.position.set(0, 0, d); cam.updateProjectionMatrix(); ry = vh / 2 - top * k; rod.position.y = ry; const iw = (F[0].W + 5) / k, side = W < 700 ? (W - iw) / 2 : Math.max(16, W / 2 - iw * 1.6); btn.forEach((b, i) => { b.style.width = (F[i].W + 5) / k + 'px'; b.style.marginLeft = i ? 0 : side + 'px'; b.style.marginRight = i === F.length - 1 ? side + 'px' : 0; }); F.forEach((f, i) => { f.px = btn[i].offsetLeft + btn[i].offsetWidth / 2; }); last = rail.scrollLeft; awake = 200; };
  new ResizeObserver(size).observe(cv); document.fonts?.ready.then(size); new IntersectionObserver(e => { live = e[0].isIntersecting; awake = 60; }).observe(cv);
  rail.addEventListener('scroll', () => awake = 200, { passive: true });
  btn.forEach((b, i) => { b.onpointerenter = () => { F[i].hov = 1; if (!calm) F[i].v += .35; awake = 200; }; b.onpointerleave = () => { F[i].hov = 0; awake = 200; }; });
  G.pull = i => { pick = i; awake = 300; setTimeout(() => { pick = -1; awake = 300; }, calm ? 0 : 1100); };
  let t0 = 0; const tick = t => { requestAnimationFrame(tick); const dt = Math.min(.033, (t - t0) / 1000 || .016); t0 = t; if (!live || awake-- < 0) return;
    const sl = rail.scrollLeft, vel = (sl - last) * k / dt, acc = Math.max(-900, Math.min(900, (vel - lv) / dt)); last = sl; lv = vel;
    F.forEach((f, i) => { f.x = (f.px - sl - W / 2) * k; if (!calm) { f.v += (-26 * Math.sin(f.a) - 1.9 * f.v + acc * .045) * dt; f.a = Math.max(-.5, Math.min(.5, f.a + f.v * dt)); } f.lift += ((pick === i ? 1 : 0) - f.lift) * (1 - Math.exp(-dt * 5)); f.p.position.set(f.x, ry, f.lift * 24); f.p.rotation.z = f.a; f.f.rotation.y += ((f.hov ? .32 : 0) + f.x * -.004 - f.f.rotation.y) * Math.min(1, dt * 7); f.l.position.x = f.x; f.l.position.y = ry - 14; });
    if (Math.abs(lv) > .1) awake = 200; r.render(sc, cam); };
  size(); requestAnimationFrame(tick);
}

/* ---------- builder: one room, one to five frames ---------- */
function room() {
  const { T, make, env, canvasTex, finMat, frame, drop, light, add, std, moulding } = G, cv = $('room'), r = make(cv), sc = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 1, 900); sc.environment = env(r);
  const wallM = std({ color: WALLS[S.wall][1], envMapIntensity: .25, roughness: .95 }), white = std({ color: '#efe6e2' }), wallC = new T.Color(WALLS[S.wall][1]);
  light(sc, -40, 135, 105, 95).target.position.set(0, 50, 0);
  add(sc, new T.PlaneGeometry(1200, 500), wallM, 0, 250, -.15); const fl = add(sc, new T.PlaneGeometry(1200, 300), std({ color: '#a87c55', roughness: .6 }), 0, 0, 150); fl.rotation.x = -Math.PI / 2; add(sc, new T.BoxGeometry(1200, 6, 1.2), white, 0, 3, .4);
  const soft = (w, h, d, x, y, z, m, b = 1.6) => { const s = new T.Shape(), a = w / 2 - b, c = h / 2 - b, q = b * .9; s.moveTo(-a + q, -c); s.lineTo(a - q, -c); s.quadraticCurveTo(a, -c, a, -c + q); s.lineTo(a, c - q); s.quadraticCurveTo(a, c, a - q, c); s.lineTo(-a + q, c); s.quadraticCurveTo(-a, c, -a, c - q); s.lineTo(-a, -c + q); s.quadraticCurveTo(-a, -c, -a + q, -c); const g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 6 }); g.translate(0, 0, -d / 2 + b); g.computeVertexNormals(); { const q = g.attributes.position, nn = g.attributes.normal, M = {}, key = i => [q.getX(i), q.getY(i), q.getZ(i)].map(v => Math.round(v * 50)).join(); for (let i = 0; i < q.count; i++) { const e = M[key(i)] ||= [0, 0, 0]; e[0] += nn.getX(i); e[1] += nn.getY(i); e[2] += nn.getZ(i); } for (let i = 0; i < q.count; i++) { const e = M[key(i)], l = Math.hypot(...e) || 1; nn.setXYZ(i, e[0] / l, e[1] / l, e[2] / l); } } return add(sc, g, m, x, y, z); };
  const fab = std({ color: '#d9c4bd', roughness: 1 }), cush = std({ color: '#e0ad35', roughness: 1 }), wood = std({ color: '#5b3825' });
  soft(80, 11, 33, 0, 10, 21, fab); soft(78, 21, 9, 0, 22, 8, fab, 3); [-1, 1].forEach(s => { soft(8, 20, 34, s * 40, 14, 21, fab, 3); soft(35, 7, 26, s * 17.7, 18, 23, fab, 2.4); [8, 34].forEach(z => add(sc, new T.CylinderGeometry(1, .7, 5, 12), wood, s * 38, 2.5, z)); }); const cu = soft(16, 15, 5, -24, 28, 17, cush, 2.4); cu.rotation.set(-.25, .1, .12);
  add(sc, new T.CylinderGeometry(6, 6.5, 1, 32), wood, 60, .6, 16); add(sc, new T.CylinderGeometry(.5, .5, 58, 12), wood, 60, 29, 16); add(sc, new T.CylinderGeometry(6, 9.5, 12, 40, 1, true), new T.MeshStandardMaterial({ color: '#fff2dc', emissive: '#ffd9a0', emissiveIntensity: .45, side: T.DoubleSide }), 60, 60, 16); const bulb = new T.PointLight('#ffcf94', 900, 90); bulb.position.set(60, 60, 16); sc.add(bulb);
  const mat = finMat(by(FIN, S.finish)), U = mat.userData.U; let fr = [], tr = { y: -.42, x: .06 }, live = true, awake = 200, P = null;
  const place = n => { const { W, H } = fr[0].userData, g = 3.5; if (n === 1) return [[0, 57]]; if (n === 3) return [-1, 0, 1].map(i => [i * (W + g), 57]); const y = 40 + H + g / 2; return [[-W - g, y + H / 2 + g / 2], [0, y + H / 2 + g / 2], [W + g, y + H / 2 + g / 2], [-(W + g) / 2, y - H / 2 - g / 2], [(W + g) / 2, y - H / 2 - g / 2]]; };
  const R = { build() { fr.forEach(f => { sc.remove(f); drop(f); }); const { w, h } = spec(); fr = slots.slice(0, S.count).map(s => { const f = frame(S, canvasTex(paint(document.createElement('canvas'), s, w, h)), mat); sc.add(f); return f; }); U.hh.value = fr[0].userData.H / 2; place(S.count).forEach(([x, y], i) => { fr[i].userData.home = [x, y]; fr[i].position.set(x, y, 0); }); awake = 200; },
    photo() { const f = fr[S.cur], t = f.userData.print.material.map, { w, h } = spec(); paint(t.image, slots[S.cur], w, h); t.needsUpdate = true; awake = 60; },
    fill() { const f = by(FIN, S.finish); U.cA.value.copy(U.cB.value); U.a2.value.copy(U.b2.value); U.cB.value.set(f.c); U.b2.value.set(f.m, f.r); U.pr.value = calm ? 1 : 0; awake = 200; },
    wall() { wallC.set(WALLS[S.wall][1]); awake = 200; }, view() { tr = S.view === 'back' ? { y: Math.PI - .35, x: .05 } : { y: -.42, x: .06 }; awake = 200; }, wake() { awake = 200; },
    shot(o, s) { const s3 = R.st ||= (() => { const q = new T.Scene(); q.environment = sc.environment; q.background = new T.Color('#ead9dc'); light(q, -14, 24, 34, 26); add(q, new T.PlaneGeometry(200, 200), std({ color: '#ead9dc' }), 0, 0, -.2); return q; })(), c = new T.PerspectiveCamera(20, 1, 1, 300), sp = spec(o), m = finMat(by(FIN, o.finish)); m.userData.U.hh.value = 20;
      const f = frame(o, canvasTex(paint(document.createElement('canvas'), s, sp.w, sp.h, 640)), m), d = Math.max(f.userData.W, f.userData.H) * 1.32 / 2 / Math.tan(10 * Math.PI / 180); f.rotation.y = -.3; f.position.z = 3; c.position.set(0, 0, d + 3); s3.add(f); r.setPixelRatio(1); r.setSize(560, 560, false); r.render(s3, c); const u = cv.toDataURL('image/jpeg', .86); s3.remove(f); drop(f); m.dispose(); r.setPixelRatio(Math.min(devicePixelRatio, 2)); size(); return u; } };
  let size;
  size = () => { if (!cv.clientWidth) return; r.setSize(cv.clientWidth, cv.clientHeight, false); cam.aspect = cv.clientWidth / cv.clientHeight; cam.updateProjectionMatrix(); awake = 200; };
  cv.onpointerdown = e => { P = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); }; cv.onpointerup = cv.onpointercancel = () => P = null;
  cv.onpointermove = e => { if (!P || S.view === 'wall') return; tr.y += (e.clientX - P[0]) * .009; tr.x = Math.max(-.6, Math.min(.6, tr.x + (e.clientY - P[1]) * .005)); P = [e.clientX, e.clientY]; awake = 200; };
  const look = new T.Vector3(0, 62, 8), cp = new T.Vector3(0, 62, 70), a = new T.Vector3(), b = new T.Vector3(); let t0 = 0, first = true;
  const tick = t => { requestAnimationFrame(tick); const dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t; if (!live || awake-- < 0) return; const e = calm || first ? 1 : 1 - Math.exp(-dt * 5), n = 2 * Math.tan(14 * Math.PI / 180), A = cam.aspect; first = false;
    if (S.view === 'wall') { const xs = fr.map(f => Math.abs(f.userData.home[0]) + f.userData.W / 2), ys = fr.map(f => f.userData.home[1] + f.userData.H / 2), top = Math.max(74, ...ys) + 8, wide = Math.max(A > 1.1 ? 128 : 106, 2 * Math.max(...xs) + 12), d = Math.max(top / n, wide / A / n); a.set(0, top / 2 - 1, 0); b.set(0, top / 2 + 6, d + 14); }
    else { const f = fr[S.cur], [x, y] = f.userData.home, d = Math.max(f.userData.H * (cv.clientHeight < 480 ? 1.85 : 1.45) / n, f.userData.W * 1.4 / A / n); a.set(x, y - f.userData.H * .04, 12); b.set(x, y, 12 + d); }
    look.lerp(a, e); cp.lerp(b, e); cam.position.copy(cp); cam.lookAt(look);
    fr.forEach((f, i) => { const on = S.view !== 'wall' && i === S.cur; f.position.z += ((on ? 12 : 0) - f.position.z) * e; f.rotation.y += ((on ? tr.y : 0) - f.rotation.y) * e; f.rotation.x += ((on ? tr.x : 0) - f.rotation.x) * e; });
    U.pr.value = Math.min(1, U.pr.value + dt / 1.1); wallM.color.lerp(wallC, calm ? 1 : e); r.render(sc, cam); };
  /* corner portraits of each finish, taken with the same model */
  { const s2 = new T.Scene(), c2 = new T.PerspectiveCamera(20, .75, .1, 50); s2.environment = sc.environment; s2.background = new T.Color('#ead9dc'); light(s2, -5, 7, 9, 8); const wl = add(s2, new T.PlaneGeometry(60, 60), std({ color: '#ead9dc' }), 0, 0, -.1); wl.receiveShadow = true; r.setPixelRatio(1); r.setSize(540, 720, false); c2.position.set(-2.4, -3.4, 10.5); c2.lookAt(-.1, -.15, .4);
    const imgs = FIN.map(f => { const m = finMat(f); m.userData.U.hh.value = 6; const g = moulding(9, 12); const q = add(s2, g, m, -4.1, -5.3, 0), bd = add(s2, new T.PlaneGeometry(9, 12), std({ color: '#fbf8f3' }), -4.1, -5.3, .3); r.render(s2, c2); s2.remove(q, bd); g.dispose(); return cv.toDataURL('image/jpeg', .88); }); $('fin').querySelectorAll('img').forEach((im, i) => im.src = imgs[i]); r.setPixelRatio(Math.min(devicePixelRatio, 2)); }
  G.R = R; R.build(); new ResizeObserver(size).observe(cv); new IntersectionObserver(e => { live = e[0].isIntersecting; awake = 200; }).observe(cv); size(); requestAnimationFrame(tick);
}

/* ---------- controls ---------- */
const R = f => G?.R?.[f]();
const opts = (id, list, key, html) => { $(id).innerHTML = list.map(o => `<button data-k="${o.id}">${html(o)}</button>`).join(''); $(id).onclick = e => { const b = e.target.closest('button'); if (b) set(key, typeof list[0].id === 'number' ? +b.dataset.k : b.dataset.k); }; };
const save = () => window.claude?.hot?.snapshot(() => ({ form: Object.fromEntries(new FormData($('form'))), S, slots: slots.map(({ img, ow, oh, ...s }) => img ? blank(s.art) : s) }));
function set(key, v) { if (S[key] === v) return; S[key] = v; if (key === 'count') { S.cur = 0; S.view = v > 1 ? 'wall' : 'close'; R('view'); } R(key === 'finish' ? 'fill' : key === 'wall' || key === 'view' ? key : key === 'cur' ? 'wake' : 'build'); draw(); }
const extra = o => `<small>${o.on ? o.p ? '+' + rs(o.p) : 'Included' : 'Out of stock'}</small>`;
function menus() {
  opts('count', COUNT, 'count', o => o.n + (o.off ? `<small>${Math.round(o.off * 100)}% off</small>` : '<small>Full price</small>'));
  opts('shape', [{ id: 'p', n: 'Portrait' }, { id: 'l', n: 'Landscape' }], 'shape', o => o.n);
  opts('size', SIZES, 'size', o => `${o.a} × ${o.b} in<small>${o.on ? `${Math.round(o.a * 2.54)} × ${Math.round(o.b * 2.54)} cm` : 'Out of stock'}</small>`);
  opts('finish', FIN, 'finish', o => `<i style="background:${o.c}"></i>${o.n}${o.on ? '' : '<small>Out of stock</small>'}`);
  opts('mount', MOUNT, 'mount', o => o.n + extra(o)); opts('front', FRONT, 'front', o => o.n + extra(o));
  for (const k in LISTS) LISTS[k].forEach((o, i) => $(k).children[i].disabled = !o.on);
}
/* swap anything out of stock for the first choice we do have */
const stocked = o => { for (const k in LISTS) if (!by(LISTS[k], o[k]).on) o = { ...o, [k]: (LISTS[k].find(x => x.on) || LISTS[k][0]).id }; return o; };
menus();
$('walls').innerHTML = WALLS.map(([n, c], i) => `<button data-k="${i}" aria-label="${n} wall"><i style="background:${c}"></i></button>`).join('');
$('walls').onclick = e => { const b = e.target.closest('button'); if (b) set('wall', +b.dataset.k); };
$('views').onclick = e => { const b = e.target.closest('button'); if (b) set('view', b.dataset.v); };
$('fin').innerHTML = FIN.map(f => `<button data-k="${f.id}"><img alt="${f.n} frame corner"><span>${f.n}<small>${f.d}</small></span></button>`).join('');
const go = () => { if ($('builder').hidden) location.hash = 'builder'; else $('builder').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); };
$('fin').onclick = e => { const b = e.target.closest('button'); if (b && by(FIN, b.dataset.k).on) { go(); setTimeout(() => set('finish', b.dataset.k), calm ? 0 : 650); } };
$('arts').innerHTML = ART.map((a, i) => `<button data-k="${i}" aria-label="${a.n}"></button>`).join('');
[...$('arts').children].forEach((b, i) => b.append(paint(document.createElement('canvas'), blank(i), 4, 5, 140)));
$('arts').onclick = e => { const b = e.target.closest('button'); if (b) { slots[S.cur] = blank(+b.dataset.k); R('photo'); draw(); } };
$('slots').onclick = e => { const b = e.target.closest('button'); if (b) set('cur', +b.dataset.k); };
$('turn').onclick = () => { slots[S.cur].rot = (slots[S.cur].rot + 1) % 4; R('photo'); draw(); };
[['zoom', 'z'], ['px', 'x'], ['py', 'y']].forEach(([id, k]) => $(id).oninput = e => { slots[S.cur][k] = +e.target.value; R('photo'); draw(); });

const say = (t, bad) => { $('check').textContent = t; $('check').className = bad ? 'bad' : ''; };
$('file').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; go();
  try { const b = await createImageBitmap(f, { imageOrientation: 'from-image' }), k = Math.min(1, 2400 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    slots[S.cur] = { ...blank(slots[S.cur].art), img: c, ow: b.width, oh: b.height }; b.close(); if (S.count === 1) S.shape = c.width > c.height ? 'l' : 'p'; R('build'); draw(); }
  catch { say('This photo could not be opened. Save it as a JPG or PNG and try again.', true); } };
function quality() { const s = slots[S.cur]; if (!s.img) return say('This is one of our prints, so it is sharp at every size.'); const { w, h } = spec(), c = crop(s, w, h), dpi = c.cw * s.ow / s.img.width / w;
  if (dpi >= 300) say('Your photo is sharp enough for this size.'); else if (dpi >= 150) say('Your photo will look good at this size. A smaller size would look even sharper.'); else { const z = [...SIZES].reverse().find(z => { const t = spec({ ...S, size: z.id }), q = crop(s, t.w, t.h); return q.cw * s.ow / s.img.width / t.w >= 150; }); say('Your photo is too small for this size and may look blurry. ' + (z ? `Try ${z.a} × ${z.b} in, or upload the original.` : 'Upload the original, or zoom out.'), true); } }
function draw() {
  const press = (id, v) => [...$(id).children].forEach(b => b.setAttribute('aria-pressed', (b.dataset.k ?? b.dataset.v) === String(v)));
  if (!$('slots').children.length || $('slots').children.length !== S.count) $('slots').innerHTML = Array.from({ length: S.count }, (_, i) => `<button data-k="${i}" aria-label="Frame ${i + 1}"><canvas></canvas></button>`).join('');
  $('slots').hidden = S.count === 1; $('slots').style.display = S.count === 1 ? 'none' : ''; $('which').textContent = S.count > 1 ? `for frame ${S.cur + 1} of ${S.count}` : '';
  if (S.count > 1) [...$('slots').children].forEach((b, i) => paint(b.firstChild, slots[i], 4, 5, 140));
  ['count', 'shape', 'size', 'finish', 'mount', 'front'].forEach(k => press(k, S[k])); press('walls', S.wall); press('views', S.view); press('slots', S.cur); const s = slots[S.cur]; press('arts', s.img ? '' : s.art);
  $('zoom').value = s.z; $('px').value = s.x; $('py').value = s.y; quality(); $('price').textContent = rs(price()); const { w, h, m } = spec(); $('outer').textContent = `${S.count > 1 ? 'Each frame' : 'Finished size'} ${+(w + 2 * m + 2).toFixed(1)} × ${+(h + 2 * m + 2).toFixed(1)} in`; save();
}

const load = ({ a, ...o }) => { S = stocked({ ...S, ...o, count: 1, cur: 0, view: 'close' }); slots = [a, ...[0, 1, 3, 2, 5, 4].filter(x => x !== a)].slice(0, 5).map(blank); R('fill'); R('view'); R('build'); draw(); };

/* ---------- rail input ---------- */
{ let d = null, moved = 0; rail.onpointerdown = e => { if (e.pointerType === 'mouse') { d = [e.clientX, rail.scrollLeft]; } moved = 0; };
  addEventListener('pointermove', e => { if (!d) return; moved = Math.max(moved, Math.abs(e.clientX - d[0])); if (moved > 5) rail.classList.add('drag'); rail.scrollLeft = d[1] - (e.clientX - d[0]); }); addEventListener('pointerup', () => { d = null; setTimeout(() => rail.classList.remove('drag'), 50); });
  rail.onclick = e => { const b = e.target.closest('button'); if (!b || moved > 5) return; const i = +b.dataset.i; G?.pull?.(i); load(HANG[i]); setTimeout(go, calm ? 0 : 480); };
  const by1 = s => rail.scrollBy({ left: s * rail.children[1].offsetWidth, behavior: calm ? 'auto' : 'smooth' }); $('prev').onclick = () => by1(-1); $('next').onclick = () => by1(1); rail.onkeydown = e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); by1(e.key === 'ArrowRight' ? 1 : -1); } }; }

/* ---------- bag ---------- */
const keep = () => { try { localStorage.setItem('rail-bag', JSON.stringify(bag)); } catch {} };
function bagDraw() { const n = bag.reduce((a, b) => a + b.q, 0), t = bag.reduce((a, b) => a + b.q * b.p, 0); document.querySelectorAll('.n').forEach(e => e.textContent = n);
  $('items').innerHTML = bag.length ? bag.map((b, i) => `<div class="item"><img src="${esc(b.t)}" alt=""><div><strong>${esc(b.n)}</strong><p>${esc(b.d)}</p><div class="row"><button data-q="-1" data-i="${i}" aria-label="One fewer">−</button><span>${+b.q}</span><button data-q="1" data-i="${i}" aria-label="One more">+</button><b>${rs(b.p * b.q)}</b><button class="rm" data-q="0" data-i="${i}">Remove</button></div></div></div>`).join('') : '<p>Your bag is empty. Build a frame and it will wait for you here.</p>';
  $('tot').innerHTML = bag.length ? `<div class="row"><span>Total</span><span>${rs(t)}</span></div><button class="btn" id="pay">Check out</button><p id="paid" role="status" style="font-size:15px;color:var(--soft)">Delivery is added at checkout.</p>` : '<button class="btn" id="start">Frame a photo</button>'; }
const open = () => { bagDraw(); $('bag').showModal(); };
document.querySelectorAll('[data-bag]').forEach(b => b.onclick = open); $('shut').onclick = () => $('bag').close();
$('bag').onclick = e => { if (e.target === $('bag')) return $('bag').close(); const b = e.target.closest('button'); if (!b) return; if (b.id === 'pay') { $('bag').close(); location.hash = 'checkout'; } if (b.id === 'start') { $('bag').close(); go(); } if (b.dataset.q) { const i = +b.dataset.i, q = +b.dataset.q; if (!q || bag[i].q + q < 1) bag.splice(i, 1); else bag[i].q += q; keep(); bagDraw(); if (!$('co').closest('section').hidden) coDraw(); } };
const specOf = ({ count = 1, shape, size, finish, mount, front }) => ({ count, shape, size, finish, mount, front });
const words = o => { const z = by(SIZES, o.size); return `${z.a} × ${z.b} in ${o.shape === 'l' ? 'landscape' : 'portrait'}, ${by(FIN, o.finish).n.toLowerCase()} frame, ${o.mount === 'none' ? 'no' : o.mount} mount, ${by(FRONT, o.front).n.toLowerCase()}`; };
$('add').onclick = () => { const b = $('add'); bag.push({ n: S.count > 1 ? `Set of ${S.count} frames` : slots[0].img ? 'Your photo, framed' : ART[slots[0].art].n, d: words(S), p: price(), q: 1, o: specOf(S), pics: slots.slice(0, S.count).map(s => s.img ? 'Customer photo' : ART[s.art].n), dpi: Math.round(Math.min(...slots.slice(0, S.count).map(s => { if (!s.img) return 999; const { w, h } = spec(); return crop(s, w, h).cw * s.ow / s.img.width / w; }))), t: flat(slots[0], S) }); keep(); bagDraw(); b.textContent = 'Added'; setTimeout(() => { b.textContent = 'Add to bag'; open(); }, calm ? 0 : 450); };

/* ---------- shop ---------- */
const SHOP = [[0, 'p', '8x10', 'oak', 'wide'], [1, 'l', '12x18', 'black', 'thin'], [5, 'p', '8x10', 'gold', 'wide'], [2, 'p', '12x18', 'white', 'thin'], [4, 'p', '12x18', 'walnut', 'wide'], [3, 'l', '8x10', 'walnut', 'thin'], [6, 'p', '6x8', 'black', 'wide'], [0, 'l', '12x18', 'white', 'wide'], [4, 'p', '8x10', 'gold', 'thin'], [1, 'p', '6x8', 'oak', 'thin'], [2, 'l', '6x8', 'black', 'none'], [6, 'p', '8x10', 'oak', 'thin']].map(([a, shape, size, finish, mount], i) => ({ i, a, shape, size, finish, mount, front: 'clear' }));
FIN.forEach(f => $('s-fin').add(new Option(f.n, f.id))); SIZES.forEach(z => $('s-size').add(new Option(`${z.a} × ${z.b} in`, z.id)));
const shots = {}; let job = 0;
function shopDraw() { const v = k => $('s-' + k).value, d = { up: 1, down: -1 }[v('sort')] || 0, l = SHOP.filter(o => stocked(o) === o && (!v('fin') || o.finish === v('fin')) && (!v('size') || o.size === v('size')) && (!v('shape') || o.shape === v('shape'))).sort((a, b) => d * (one(a) - one(b)) || a.i - b.i);
  $('s-clear').hidden = !(v('fin') || v('size') || v('shape')); $('s-n').textContent = l.length ? `${l.length} print${l.length > 1 ? 's' : ''}` : 'No prints match these filters. Clear them, or build this frame yourself.';
  $('grid').innerHTML = l.map(o => { const z = by(SIZES, o.size); return `<article class="card"><button class="pic" data-open="${o.i}" aria-label="Open ${ART[o.a].n} in the builder"><img data-s="${o.i}" alt="${ART[o.a].n} in a ${by(FIN, o.finish).n.toLowerCase()} frame" ${shots[o.i] ? `src="${shots[o.i]}"` : ''}></button><h2>${ART[o.a].n}</h2><p>${z.a} × ${z.b} in, ${by(FIN, o.finish).n.toLowerCase()} frame</p><div class="row"><b>${rs(one(o))}</b><button class="btn" data-buy="${o.i}">Add to bag</button></div></article>`; }).join('');
  const my = ++job, todo = l.filter(o => !shots[o.i]); const next = () => { const o = todo.shift(); if (!o || my !== job) return; shots[o.i] = G?.R ? G.R.shot(o, blank(o.a)) : flat(blank(o.a), o, 420); const im = document.querySelector(`[data-s="${o.i}"]`); if (im) im.src = shots[o.i]; requestAnimationFrame(next); }; next(); }
['fin', 'size', 'shape', 'sort'].forEach(k => $('s-' + k).onchange = shopDraw); $('s-clear').onclick = () => { ['fin', 'size', 'shape'].forEach(k => $('s-' + k).value = ''); shopDraw(); };
$('grid').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.open) { load(SHOP[b.dataset.open]); location.hash = 'builder'; } else { const o = SHOP[b.dataset.buy], d = words(o), n = ART[o.a].n, had = bag.find(x => x.n === n && x.d === d); if (had) had.q++; else bag.push({ n, d, p: one(o), q: 1, o: specOf(o), pics: [n], dpi: 999, t: flat(blank(o.a), o) }); keep(); bagDraw(); b.textContent = 'Added'; setTimeout(() => b.textContent = 'Add to bag', 1400); } };

/* ---------- checkout ---------- */
const sum = l => l.reduce((a, b) => a + b.p * b.q, 0), shipping = () => $('ship-x').checked ? FEE.exp : sum(bag) >= FEE.free ? 0 : FEE.std;
const lines = l => l.map(b => `<div class="item"><img src="${esc(b.t)}" alt=""><div><strong>${esc(b.n)}${b.q > 1 ? ` × ${+b.q}` : ''}</strong><p>${esc(b.d)}</p><b>${rs(b.p * b.q)}</b></div></div>`).join('');
function coDraw() { $('co-empty').hidden = bag.length > 0; $('co').hidden = !bag.length; const t = sum(bag), s = shipping(); $('std').textContent = t >= FEE.free ? 'Free' : rs(FEE.std); $('exp').textContent = rs(FEE.exp); $('co-items').innerHTML = lines(bag); $('co-tot').innerHTML = `<div class="ln"><span>Items</span><span>${rs(t)}</span></div><div class="ln"><span>Delivery</span><span>${s ? rs(s) : 'Free'}</span></div><div class="ln big"><span>Total</span><span>${rs(t + s)}</span></div><p style="font-size:14px;color:var(--soft)">Taxes included.${t < FEE.free ? ` Spend ${rs(FEE.free - t)} more for free standard delivery.` : ''}</p>`; }
const RULE = { email: [/^\S+@\S+\.\S+$/, 'Enter an email like name@example.com'], phone: [/^(\+?91|0)?[6-9]\d{9}$/, 'Enter a 10-digit mobile number'], name: [/\S/, 'Enter the name for the parcel'], addr: [/\S.{4,}/, 'Enter the house number and street'], pin: [/^[1-9]\d{5}$/, 'Enter a 6-digit PIN code'], city: [/\S/, 'Enter the city'], state: [/\S/, 'Choose a state'], okay: [null, 'Tick this to confirm the preview'] };
const test = k => { const e = $(k), v = k === 'phone' || k === 'pin' ? e.value.replace(/[\s-]/g, '') : e.value, ok = RULE[k][0] ? RULE[k][0].test(v) : e.checked; $(k + '-e').textContent = ok ? '' : RULE[k][1]; e.setAttribute('aria-invalid', !ok); return ok; };
Object.keys(RULE).forEach(k => { const e = $(k); e.addEventListener('blur', () => { if (e.value && k !== 'okay') test(k); }); e.addEventListener(k === 'okay' || k === 'state' ? 'change' : 'input', () => { if (e.getAttribute('aria-invalid') === 'true') test(k); }); });
$('form').oninput = () => { coDraw(); save(); };
const keepOrders = () => { try { localStorage.setItem('rail-orders', JSON.stringify(orders)); } catch {} };
let orders = []; try { orders = JSON.parse(localStorage.getItem('rail-orders')) || []; } catch {}
$('form').onsubmit = e => { e.preventDefault(); const bad = Object.keys(RULE).filter(k => !test(k)); if (bad.length) return $(bad[0]).focus(); const s = shipping(); let id; do id = 'PR-' + (2000 + Math.floor(Math.random() * 8000)); while (orders.some(o => o.id === id));
  const v = k => $(k).value.trim(); orders.unshift({ id, at: Date.now(), l: bag, s, t: sum(bag) + s, step: 0, st: 'new', log: [[Date.now(), 'Order placed']], pay: document.querySelector('[name=pay]:checked').value, exp: $('ship-x').checked, c: { n: v('name'), e: v('email'), ph: v('phone'), a: `${v('addr')}, ${v('city')}, ${v('state')} ${v('pin')}` } }); orders = orders.slice(0, 10); keepOrders(); bag = []; keep(); bagDraw(); $('form').reset(); location.hash = 'order'; };

/* ---------- order and tracking ---------- */
const SAYS = { new: 'We have your order and are checking the photo.', hold: 'We need a better photo from you before we can print.', sent: 'Your photo is approved and with our framer.', print: 'Your photo is being printed.', frame: 'Your frame is being made.', ship: 'Your frame is on its way.', done: 'Your frame has been delivered.', cancel: 'This order was cancelled.' };
const STEP = [['Received', 'We check your photo'], ['Printing', 'On photo paper'], ['Framing', 'Cut, joined and fitted'], ['Shipped', 'With tracking'], ['Delivered', 'Ready to hang']];
const prog = n => `<ol class="prog">${STEP.map(([a, b], i) => `<li class="${i <= n ? 'ok' : ''} ${i === n ? 'now' : ''}" ${i === n ? 'aria-current="step"' : ''}>${a}<small>${b}</small></li>`).join('')}</ol>`;
const card = o => `${o.st === 'cancel' ? '' : prog(o.step)}${o.track ? `<p style="margin-top:20px">Sent with ${esc(o.track[0])}, tracking number <strong>${esc(o.track[1])}</strong></p>` : ''}<div class="sum" style="position:static;margin-top:32px;max-width:640px"><h2>${esc(o.id)}</h2>${lines(o.l)}<div class="ln"><span>Delivery</span><span>${o.s ? rs(o.s) : 'Free'}</span></div><div class="ln big"><span>Total</span><span>${rs(o.t)}</span></div></div>`;
function placedDraw() { const o = orders[0]; $('placed').innerHTML = o ? `<p class="lede">Your order number is <strong>${esc(o.id)}</strong>. This is a preview store, so nothing was charged and no frame will be made.</p>${card(o)}<p style="margin-top:24px"><a class="btn dark" href="#shop">Keep shopping</a></p>` : '<p class="lede" style="margin-bottom:20px">There is no recent order in this browser.</p><a class="btn" href="#shop">Shop framed prints</a>'; }
$('trk').onsubmit = e => { e.preventDefault(); const id = $('oid').value.trim().toUpperCase().replace(/^(PR)?[\s-]*(?=\d)/, 'PR-'), x = SHOP[0], o = id === 'PR-1024' ? { id, l: [{ n: ART[x.a].n, d: words(x), p: one(x), q: 1, t: flat(blank(x.a), x) }], s: 99, t: one(x) + 99, step: 2 } : orders.find(o => o.id === id); $('found').innerHTML = o ? card(o) : ''; $('oid-e').textContent = o ? (id === 'PR-1024' ? 'Sample order. Your frame is being made.' : SAYS[o.st] || SAYS.new) : id ? `No order ${id} in this browser. Check the number and try again.` : 'Enter an order number like PR-1024.'; };
$('sizes').innerHTML = [['A4', 8.3, 11.7, 'a4'], ...SIZES.map(z => [`${z.a} × ${z.b} in`, z.a + 4, z.b + 4, ''])].map(([n, w, h, c]) => `<div style="width:${w / .55}%"><i class="${c}" style="aspect-ratio:${w}/${h}"></i>${n}</div>`).join('');

/* ---------- pages ---------- */
const PAGES = { shop: shopDraw, checkout: coDraw, order: placedDraw, track() {}, help() {} };
const STAFF = ['admin', 'admin-replacements', 'admin-prices', 'supplier'];
function route(e) { const h = location.hash.slice(1), staff = STAFF.includes(h), v = staff ? 'staff' : Object.hasOwn(PAGES, h) ? h : 'home'; document.querySelectorAll('[data-view]').forEach(x => x.hidden = x.dataset.view !== v); $('bar').hidden = v === 'home' || staff; document.querySelector('footer').hidden = staff; ['bag', 'menu'].forEach(d => $(d).open && $(d).close());
  if (staff) { window.Rail.page?.(h, !!e); if (e) scrollTo({ top: 0, behavior: 'instant' }); } else if (v !== 'home') { PAGES[v](); scrollTo({ top: 0, behavior: 'instant' }); if (e) document.querySelector(`[data-view="${v}"] h1`).focus({ preventScroll: true }); } else if (e || h) ($(h) || $('top')).scrollIntoView({ behavior: 'instant' }); }
addEventListener('hashchange', route);
/* what the admin screens (admin.js) may use */
window.Rail = { $, rs, esc, by, SIZES, FIN, MOUNT, FRONT, COUNT, FEE, LISTS, ART, one, words, spec, flat, blank, route, get orders() { return orders; }, keepOrders,
  saveCat() { const c = { fee: FEE, off: Object.fromEntries(COUNT.map(o => [o.id, o.off])) }; for (const k in LISTS) c[k] = Object.fromEntries(LISTS[k].map(({ id, p, cost, on }) => [id, { p, cost, on }])); try { localStorage.setItem('rail-cat', JSON.stringify(c)); } catch {} S = stocked(S); menus(); R('fill'); R('build'); draw(); railText(); } };
document.querySelectorAll('[data-menu]').forEach(b => b.onclick = () => $('menu').showModal()); $('mshut').onclick = () => $('menu').close(); $('menu').onclick = e => { if (e.target === $('menu') || e.target.closest('a')) $('menu').close(); };

/* ---------- start ---------- */
function start(d) {
  if (d?.S) { S = { ...S, ...d.S }; slots = d.slots; }
  if (d?.form) for (const [k, v] of Object.entries(d.form)) { const e = $('form').elements[k]; if (e?.type === 'checkbox') e.checked = true; else if (e) e.value = v; }
  S = stocked(S); draw(); bagDraw();
  try { G = kit(); hero(); room(); } catch (e) { console.error(e); G = null; [...rail.children].forEach((b, i) => { b.style.width = '260px'; const im = new Image(); im.alt = ''; im.src = flat(blank(HANG[i].a), HANG[i], 400); b.prepend(im); }); $('fin').querySelectorAll('img').forEach((im, i) => im.src = flat(blank(0), { ...S, finish: FIN[i].id }, 500)); document.querySelector('.hint').textContent = '3D is not available in this browser. Your options and price still work.'; document.querySelector('.hint').style.display = 'block'; }
  route();
}
const hot = window.claude?.hot; hot?.ready ? hot.ready(start) : start(hot?.data);
}
