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
const WALLS = [['Navy', '#222c66'], ['Deep red', '#7d1420'], ['Plaster', '#e9dfd8'], ['Clay', '#b8694c'], ['Charcoal', '#3a3839']];
/* supplier costs (samples) and anything changed on the admin prices page */
[[SIZES, [330, 460, 840]], [FIN, [0, 0, 80, 110, 130]], [MOUNT, [0, 35, 60]], [FRONT, [0, 60]]].forEach(([l, c]) => l.forEach((o, i) => { o.cost = c[i]; o.on = true; }));
const FEE = { free: 1500, std: 99, exp: 249 }, LISTS = { size: SIZES, finish: FIN, mount: MOUNT, front: FRONT };
try { const c = JSON.parse(localStorage.getItem('rail-cat')); if (c) { Object.assign(FEE, c.fee); for (const k in LISTS) LISTS[k].forEach(o => Object.assign(o, c[k]?.[o.id])); COUNT.forEach(o => o.off = c.off?.[o.id] ?? o.off); WEAR.forEach(o => Object.assign(o, c.wear?.[o.id])); } } catch {}
const by = (l, id) => l.find(x => x.id === id);

/* ---------- paintings: public domain, from The Met's open access collection ---------- */
const ART = [['Elephant procession', 'procession'], ['Moonlit garden', 'garden'], ['Palace at night', 'pavilion'], ['Flower gatherers', 'flowers'], ['Feeding the peacocks', 'peacocks'], ['Music for the deer', 'deer'], ['Lady with a falcon', 'falcon']].map(([n, f]) => ({ n, f }));
const empty = () => { const c = document.createElement('canvas'); c.width = 860; c.height = 1150; const g = c.getContext('2d'); g.fillStyle = '#c9cede'; g.fillRect(0, 0, 860, 1150); return c; };
let got = 0; const loaded = Promise.all([...ART.map(a => new Promise(ok => { const im = new Image(), fin = () => { Gate.lit(++got); ok(); }; im.onload = () => { a.im = im; fin(); }; im.onerror = () => { a.im = empty(); fin(); }; im.src = `art/${a.f}.jpg`; })), new Promise(ok => addEventListener('DOMContentLoaded', ok))]);
const art = i => ART[i].im;

/* ---------- state ---------- */
const blank = i => ({ art: i, img: null, ow: 0, oh: 0, rot: 0, z: 1, x: .5, y: .5 });
let S = { count: 1, shape: 'p', size: '8x10', finish: 'oak', mount: 'wide', front: 'clear', wall: 0, view: 'close', cur: 0 };
let slots = [3, 6, 4, 2, 5].map(blank), bag = [];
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
const HANG = [['wide', 'p', '8x10', 'gold', 3], ['thin', 'l', '8x10', 'black', 0], ['wide', 'p', '8x10', 'oak', 2], ['thin', 'p', '8x10', 'walnut', 5], ['thin', 'l', '8x10', 'gold', 1], ['wide', 'p', '8x10', 'black', 4], ['thin', 'p', '8x10', 'oak', 6]].map(([mount, shape, size, finish, a]) => ({ mount, shape, size, finish, front: 'clear', a }));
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
  return { garment: Garment(T), T, V, make, env, canvasTex, finMat, frame, drop, light, add, wire, std, brass, moulding };
}

/* ---------- hero: one rail, three sections ---------- */
const rail = $('rail'), RAIL = { kurtis: ['Kurtis', 'See all kurtis', 'kurtis'], boys: ['Boys’ wear', 'See all boys’ wear', 'boys'], frames: ['Photo frames', 'See all framed prints', 'shop'] };
let sect = 'kurtis', slide = () => {};
const onRail = k => k === 'frames' ? HANG : WEAR.filter(w => w.cat === k && w.on);
function railText() { const l = onRail(sect); rail.innerHTML = l.map((o, i) => `<button data-i="${i}"><b>${o.id ? o.n : ART[o.a].n}</b><span>${o.id ? rs(o.p) : `${by(FIN, o.finish).n} frame, ${rs(one(o))}`}</span></button>`).join('');
  $('sects').innerHTML = Object.entries(RAIL).map(([k, [n]]) => `<button data-k="${k}" aria-pressed="${k === sect}">${n}</button>`).join(''); $('seeall').textContent = RAIL[sect][1]; $('seeall').href = '#' + RAIL[sect][2]; slide();
  if (!G) [...rail.children].forEach((b, i) => { b.style.width = '260px'; const im = new Image(); im.alt = ''; im.src = l[i].id ? wearPic(l[i], 0) : flat(blank(l[i].a), l[i], 400); b.prepend(im); }); }
$('sects').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.k !== sect) { sect = b.dataset.k; railText(); $('sects').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); } };
function hero() {
  const { T, V, make, env, canvasTex, finMat, frame, light, wire, brass, add, garment } = G, cv = $('wall'), r = make(cv), sc = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 1, 400); sc.environment = env(r); sc.background = new T.Color('#1c2557');
  light(sc, -14, 34, 46, 60); add(sc, new T.PlaneGeometry(900, 400), new T.MeshStandardMaterial({ color: '#222c66', roughness: .95, envMapIntensity: .25 }), 0, 0, -5);
  const rod = add(sc, new T.CylinderGeometry(.26, .26, 900, 14), brass, 0, 0, 0); rod.rotation.z = Math.PI / 2; rod.castShadow = false;
  const pc = document.createElement('canvas'); pc.width = pc.height = 256; { const g = pc.getContext('2d'), l = g.createRadialGradient(128, 128, 4, 128, 128, 126); l.addColorStop(0, 'rgba(150,170,255,.34)'); l.addColorStop(1, 'rgba(120,140,240,0)'); g.fillStyle = l; g.fillRect(0, 0, 256, 256); }
  const pool = new T.MeshBasicMaterial({ map: canvasTex(pc), transparent: true, depthWrite: false }), made = {};
  const hang = o => made[o.id || o.a + o.finish] ||= (() => { const p = new T.Group(); let f, W; if (o.id) { f = garment(o.style, o.colours[0][1]); const s = 19.5 / f.userData.len; f.scale.setScalar(s); f.position.y = -.1; W = Math.max(f.userData.width, (o.style.hem || 0) * 2) * s; p.add(f); }
    else { f = frame(o, canvasTex(paint(document.createElement('canvas'), blank(o.a), spec(o).w, spec(o).h, 700)), finMat(by(FIN, o.finish))); W = f.userData.W; const c = 3.6; f.position.y = -c - f.userData.H / 2; p.add(f); [-1, 1].forEach(s => p.add(wire([V(0, 0, .3), V(s * W * .15, -c * .5, .25), V(s * W * .3, -c - .1, .2)], .06, brass))); const hook = add(p, new T.TorusGeometry(.42, .1, 8, 20), brass, 0, .05, .3); hook.rotation.y = Math.PI / 2; }
    const l = new T.Mesh(new T.PlaneGeometry(W + 16, 36), pool); l.position.z = -4.9; sc.add(p, l); return { p, f, l, W, w: !!o.id, a: 0, v: 0, x: 0, lift: 0, hov: 0, tw: 0, tv: 0 }; })();
  let F = [], btn = [], k = .05, H = 1, W = 1, ry = 0, last = 0, lv = 0, live = true, awake = 200, pick = -1, n = 0, slideIn = 0;
  const size = () => { if (!cv.clientWidth || !F.length) return; W = cv.clientWidth; H = cv.clientHeight; const box = $('say').getBoundingClientRect(), hb = cv.getBoundingClientRect(), top = box.bottom - hb.top + 22, free = H - top - 92; k = Math.max(21 / free, 19 / W); const vh = H * k; r.setSize(W, H, false); cam.aspect = W / H; const d = vh / 2 / Math.tan(12 * Math.PI / 180); cam.position.set(0, 0, d); cam.updateProjectionMatrix(); ry = vh / 2 - top * k; rod.position.y = ry; const iw = (F[0].W + 4) / k, all = F.reduce((a, f) => a + (f.W + 4) / k, 0), side = W < 700 ? (W - iw) / 2 : Math.max(16, (W - all) / 2); btn.forEach((b, i) => { b.style.width = (F[i].W + 4) / k + 'px'; b.style.marginLeft = i ? 0 : side + 'px'; b.style.marginRight = i === F.length - 1 ? side + 'px' : 0; }); F.forEach((f, i) => { f.px = btn[i].offsetLeft + btn[i].offsetWidth / 2; }); last = rail.scrollLeft; awake = 200; };
  slide = () => { Object.values(made).forEach(f => f.p.visible = f.l.visible = false); F = onRail(sect).map(hang); btn = [...rail.children]; rail.scrollLeft = 0; pick = -1; slideIn = calm ? 0 : 1; F.forEach((f, i) => { f.p.visible = f.l.visible = true; f.hov = 0; f.a = calm ? 0 : -.16; f.v = calm ? 0 : -.5 - i * .1; });
    btn.forEach((b, i) => { b.onpointerenter = () => { F[i].hov = 1; if (!calm) F[i].v += .35; awake = 200; }; b.onpointerleave = () => { F[i].hov = 0; awake = 200; }; }); size(); };
  new ResizeObserver(size).observe(cv); document.fonts?.ready.then(size); new IntersectionObserver(e => { live = e[0].isIntersecting; awake = 60; }).observe(cv);
  rail.addEventListener('scroll', () => awake = 200, { passive: true }); addEventListener('gate-open', () => { awake = 240; if (!calm) F.forEach((f, i) => f.v += .5 + (i % 3) * .15); });
  G.pull = i => { pick = i; awake = 300; setTimeout(() => { pick = -1; awake = 300; }, calm ? 0 : 1100); };
  let t0 = 0; const tick = t => { requestAnimationFrame(tick); const dt = Math.min(.033, (t - t0) / 1000 || .016); t0 = t; if (!live || awake-- < 0 || (document.documentElement.classList.contains('gated') && n++ % 12)) return;
    const sl = rail.scrollLeft, vel = (sl - last) * k / dt, acc = Math.max(-900, Math.min(900, (vel - lv) / dt)); last = sl; lv = vel; slideIn *= Math.exp(-dt * 5);
    F.forEach((f, i) => { f.x = (f.px - sl - W / 2) * k + slideIn * 60; if (!calm) { f.v += (-26 * Math.sin(f.a) - 1.9 * f.v + acc * .045) * dt; f.a = Math.max(-.5, Math.min(.5, f.a + f.v * dt)); } f.lift += ((pick === i ? 1 : 0) - f.lift) * (1 - Math.exp(-dt * 5)); f.p.position.set(f.x, ry, f.lift * 24); f.p.rotation.z = f.a;
      /* clothes hang side-on near the edges and turn to face you in the middle, on hover, or when picked */
      const aim = f.w ? (f.hov || pick === i ? 0 : Math.max(-.95, Math.min(.95, -f.x * .034))) : (f.hov ? .32 : 0) + f.x * -.004; if (calm) f.tw = aim; else { f.tv += (38 * (aim - f.tw) - 6 * f.tv - acc * .02) * dt; f.tw += f.tv * dt; } f.f.rotation.y = f.tw; if (f.w) f.f.userData.arms.forEach((q, j) => q.rotation.z = -f.a * .5 + (j ? 1 : -1) * Math.min(.12, Math.abs(f.v) * .05)); f.l.position.x = f.x; f.l.position.y = ry - 14; });
    if (Math.abs(lv) > .1) awake = 200; r.render(sc, cam); };
  requestAnimationFrame(tick);
}

/* ---------- clothing: product stage and pictures ---------- */
const wears = {}, wearPic = (w, c, bg = '#e4e7ef') => wears[w.id + c + bg] ||= G?.D ? G.D.shot(w, c, bg) : sketch(w, c, bg);
/* flat drawing, for browsers without 3D */
function sketch(w, c, bg) { const v = document.createElement('canvas'); v.width = 480; v.height = 600; const g = v.getContext('2d'), s = { hem: 11, len: 42, legs: 0, ...w.style }, k = 500 / (s.len + s.legs), h = Math.max(100, s.hem * k); g.fillStyle = bg; g.fillRect(0, 0, 480, 600); if (w.cat === 'boys') { g.fillStyle = '#f4ecdc'; g.fillRect(165, 340, 65, 215); g.fillRect(250, 340, 65, 215); } const b = 50 + (w.cat === 'boys' ? 24 : 42) * k * .98; g.fillStyle = w.colours[c][1]; g.beginPath(); [[200, 55], [150, 75], [70, 250], [125, 270], [165, 190], [240 - h, b], [240 + h, b], [315, 190], [355, 270], [410, 250], [330, 75], [280, 55], [240, 95]].forEach(p => g.lineTo(...p)); g.fill(); g.fillStyle = s.edge; g.fillRect(240 - h, b - 20, 2 * h, 20); return v.toDataURL('image/jpeg', .85); }
function dress() {
  const { T, make, env, light, add, std, brass, garment } = G, cv = $('dress'), r = make(cv), sc = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 1, 900); sc.environment = env(r); sc.background = new T.Color('#e4e7ef');
  const sun = light(sc, -34, 46, 90, 60), wallM = std({ color: '#e4e7ef', roughness: 1, envMapIntensity: .3 }), goods = Goods(G, art); sun.intensity = 1.5; sun.shadow.radius = 9; add(sc, new T.PlaneGeometry(900, 900), wallM, 0, 0, -9); const rod = add(sc, new T.CylinderGeometry(.42, .42, 900, 16), brass, 0, .1, 0); rod.rotation.z = Math.PI / 2; rod.castShadow = false; const cool = s => s.traverse(n => { if (n.isHemisphereLight) n.groundColor.set('#dfe4f0'); if (n.isDirectionalLight) n.color.set('#ffffff'); }); cool(sc);
  let g = null, yaw = 0, ty = 0, a = 0, v = 0, P = null, live = false, awake = 0, d = 100, L = 50; const paintWall = c => { sc.background.set(c); wallM.color.set(c); };
  const fit = () => { const n = 2 * Math.tan(10 * Math.PI / 180), w = g ? Math.max(g.userData.width, 30) : 40; d = Math.max((L + 7) / n, w * 1.25 / cam.aspect / n); cam.position.set(0, -L / 2 + .5, d); cam.lookAt(0, -L / 2 + .5, 0); cam.updateProjectionMatrix(); awake = 200; };
  const size = () => { if (!cv.clientWidth) return; r.setSize(cv.clientWidth, cv.clientHeight, false); cam.aspect = cv.clientWidth / cv.clientHeight; fit(); };
  cv.onpointerdown = e => { P = e.clientX; cv.setPointerCapture(e.pointerId); }; cv.onpointerup = cv.onpointercancel = () => P = null; cv.onpointermove = e => { if (P === null) return; const m = e.clientX - P; ty += m * .011; if (!calm) v += m * .0035; P = e.clientX; awake = 260; };
  new ResizeObserver(size).observe(cv); new IntersectionObserver(e => { live = e[0].isIntersecting; awake = 200; }).observe(cv);
  let t0 = 0; const tick = t => { requestAnimationFrame(tick); const dt = Math.min(.033, (t - t0) / 1000 || .016); t0 = t; if (!live || !g || awake-- < 0) return; yaw += (ty - yaw) * (calm ? 1 : 1 - Math.exp(-dt * 7)); v += (-22 * a - 1.7 * v) * dt; a += v * dt; g.rotation.z = a; g.rotation.y = yaw; g.userData.arms.forEach((q, j) => q.rotation.z = -a * .6 + (j ? 1 : -1) * Math.min(.14, Math.abs(v) * .06)); if (g.userData.tick(dt)) awake = 60; r.render(sc, cam); }; requestAnimationFrame(tick);
  /* a category still life on a seamless floor of one colour */
  const still = (() => { const s = new T.Scene(); s.environment = sc.environment; s.background = new T.Color(); const m = std({ roughness: 1, envMapIntensity: .25 }); light(s, -12, 24, 26, 18); const f = add(s, new T.PlaneGeometry(300, 300), m); f.rotation.x = -Math.PI / 2; add(s, new T.PlaneGeometry(300, 300), m, 0, 0, -7); cool(s); return { s, m }; })();
  G.goods = goods; const snap = (s, q) => { r.setPixelRatio(1); r.setSize(480, 640, false); r.render(s, q); const u = cv.toDataURL('image/jpeg', .87); r.setPixelRatio(Math.min(devicePixelRatio, 2)); size(); return u; };
  G.D = { still(c) { const m = goods.make(c.id); still.s.background.set(c.bg); still.m.color.set(c.bg); still.s.add(m); const q = new T.PerspectiveCamera(22, .75, 1, 400); q.position.set(0, 13, 48); q.lookAt(0, 5.4, 0); const u = snap(still.s, q); still.s.remove(m); m.traverse(n => n.geometry?.dispose()); return u; },
    show(w, c) { if (g) { sc.remove(g); g.userData.dispose(); } g = garment(w.style, w.colours[c][1]); L = g.userData.len; sc.add(g); yaw = calm ? -.25 : -1.5; ty = -.25; a = 0; v = calm ? 0 : .9; size(); fit(); }, fill(c) { g?.userData.fill(c, calm); awake = 260; if (!calm) v += .25; }, turn(q) { ty = q ? Math.PI - .25 : -.25; awake = 260; },
    shot(w, c, bg) { const m = garment(w.style, w.colours[c][1]), was = g; if (was) was.visible = false; paintWall(bg); m.rotation.y = -.3; sc.add(m); const q = new T.PerspectiveCamera(20, .8, 1, 900), l = m.userData.len, z = Math.max((l + 6) / (2 * Math.tan(10 * Math.PI / 180)), Math.max(m.userData.width, (w.style.hem || 8) * 2.2) * 1.2 / .8 / (2 * Math.tan(10 * Math.PI / 180))); q.position.set(0, -l / 2 + .4, z); q.lookAt(0, -l / 2 + .4, 0); r.setPixelRatio(1); r.setSize(480, 600, false); r.render(sc, q); const u = cv.toDataURL('image/jpeg', .86); sc.remove(m); m.userData.dispose(); if (was) was.visible = true; paintWall('#e4e7ef'); r.setPixelRatio(Math.min(devicePixelRatio, 2)); size(); return u; } };
}

/* ---------- builder: one room, one to five frames ---------- */
function room() {
  const { T, make, env, canvasTex, finMat, frame, drop, light, add, std, moulding } = G, cv = $('room'), r = make(cv), sc = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 1, 900); sc.environment = env(r);
  const wallM = std({ color: WALLS[S.wall][1], envMapIntensity: .25, roughness: .95 }), white = std({ color: '#efe6e2' }), wallC = new T.Color(WALLS[S.wall][1]);
  light(sc, -40, 135, 105, 95).target.position.set(0, 50, 0);
  add(sc, new T.PlaneGeometry(1200, 500), wallM, 0, 250, -.15); const fl = add(sc, new T.PlaneGeometry(1200, 300), std({ color: '#a87c55', roughness: .6 }), 0, 0, 150); fl.rotation.x = -Math.PI / 2; add(sc, new T.BoxGeometry(1200, 6, 1.2), white, 0, 3, .4);
  const soft = (w, h, d, x, y, z, m, b = 1.6) => { const s = new T.Shape(), a = w / 2 - b, c = h / 2 - b, q = b * .9; s.moveTo(-a + q, -c); s.lineTo(a - q, -c); s.quadraticCurveTo(a, -c, a, -c + q); s.lineTo(a, c - q); s.quadraticCurveTo(a, c, a - q, c); s.lineTo(-a + q, c); s.quadraticCurveTo(-a, c, -a, c - q); s.lineTo(-a, -c + q); s.quadraticCurveTo(-a, -c, -a + q, -c); const g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 6 }); g.translate(0, 0, -d / 2 + b); g.computeVertexNormals(); { const q = g.attributes.position, nn = g.attributes.normal, M = {}, key = i => [q.getX(i), q.getY(i), q.getZ(i)].map(v => Math.round(v * 50)).join(); for (let i = 0; i < q.count; i++) { const e = M[key(i)] ||= [0, 0, 0]; e[0] += nn.getX(i); e[1] += nn.getY(i); e[2] += nn.getZ(i); } for (let i = 0; i < q.count; i++) { const e = M[key(i)], l = Math.hypot(...e) || 1; nn.setXYZ(i, e[0] / l, e[1] / l, e[2] / l); } } return add(sc, g, m, x, y, z); };
  const fab = std({ color: '#cfc6b8', roughness: 1 }), cush = std({ color: '#b3121d', roughness: 1 }), wood = std({ color: '#5b3825' });
  soft(80, 11, 33, 0, 10, 21, fab); soft(78, 21, 9, 0, 22, 8, fab, 3); [-1, 1].forEach(s => { soft(8, 20, 34, s * 40, 14, 21, fab, 3); soft(35, 7, 26, s * 17.7, 18, 23, fab, 2.4); [8, 34].forEach(z => add(sc, new T.CylinderGeometry(1, .7, 5, 12), wood, s * 38, 2.5, z)); }); const cu = soft(16, 15, 5, -24, 28, 17, cush, 2.4); cu.rotation.set(-.25, .1, .12);
  add(sc, new T.CylinderGeometry(6, 6.5, 1, 32), wood, 60, .6, 16); add(sc, new T.CylinderGeometry(.5, .5, 58, 12), wood, 60, 29, 16); add(sc, new T.CylinderGeometry(6, 9.5, 12, 40, 1, true), new T.MeshStandardMaterial({ color: '#fff2dc', emissive: '#ffd9a0', emissiveIntensity: .45, side: T.DoubleSide }), 60, 60, 16); const bulb = new T.PointLight('#ffcf94', 900, 90); bulb.position.set(60, 60, 16); sc.add(bulb);
  const mat = finMat(by(FIN, S.finish)), U = mat.userData.U; let fr = [], tr = { y: -.42, x: .06 }, live = true, awake = 200, P = null;
  const place = n => { const { W, H } = fr[0].userData, g = 3.5; if (n === 1) return [[0, 57]]; if (n === 3) return [-1, 0, 1].map(i => [i * (W + g), 57]); const y = 40 + H + g / 2; return [[-W - g, y + H / 2 + g / 2], [0, y + H / 2 + g / 2], [W + g, y + H / 2 + g / 2], [-(W + g) / 2, y - H / 2 - g / 2], [(W + g) / 2, y - H / 2 - g / 2]]; };
  const R = { build() { fr.forEach(f => { sc.remove(f); drop(f); }); const { w, h } = spec(); fr = slots.slice(0, S.count).map(s => { const f = frame(S, canvasTex(paint(document.createElement('canvas'), s, w, h)), mat); sc.add(f); return f; }); U.hh.value = fr[0].userData.H / 2; place(S.count).forEach(([x, y], i) => { fr[i].userData.home = [x, y]; fr[i].position.set(x, y, 0); }); awake = 200; },
    photo() { const f = fr[S.cur], t = f.userData.print.material.map, { w, h } = spec(); paint(t.image, slots[S.cur], w, h); t.needsUpdate = true; awake = 60; },
    fill() { const f = by(FIN, S.finish); U.cA.value.copy(U.cB.value); U.a2.value.copy(U.b2.value); U.cB.value.set(f.c); U.b2.value.set(f.m, f.r); U.pr.value = calm ? 1 : 0; awake = 200; },
    wall() { wallC.set(WALLS[S.wall][1]); awake = 200; }, view() { tr = S.view === 'back' ? { y: Math.PI - .35, x: .05 } : { y: -.42, x: .06 }; awake = 200; }, wake() { awake = 200; },
    shot(o, s, bg = '#e4e7ef') { const s3 = R.st ||= (() => { const q = new T.Scene(); q.environment = sc.environment; q.background = new T.Color(bg); light(q, -14, 24, 34, 26); q.userData = add(q, new T.PlaneGeometry(200, 200), std({ color: bg }), 0, 0, -.2).material; return q; })(); s3.background.set(bg); s3.userData.color.set(bg); const c = new T.PerspectiveCamera(20, 1, 1, 300), sp = spec(o), m = finMat(by(FIN, o.finish)); m.userData.U.hh.value = 20;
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
  { const s2 = new T.Scene(), c2 = new T.PerspectiveCamera(20, .75, .1, 50); s2.environment = sc.environment; s2.background = new T.Color('#e4e7ef'); light(s2, -5, 7, 9, 8); const wl = add(s2, new T.PlaneGeometry(60, 60), std({ color: '#e4e7ef' }), 0, 0, -.1); wl.receiveShadow = true; r.setPixelRatio(1); r.setSize(540, 720, false); c2.position.set(-2.4, -3.4, 10.5); c2.lookAt(-.1, -.15, .4);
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

const load = ({ a, ...o }) => { S = stocked({ ...S, ...o, count: 1, cur: 0, view: 'close' }); slots = [a, ...[3, 6, 4, 2, 5, 0, 1].filter(x => x !== a)].slice(0, 5).map(blank); R('fill'); R('view'); R('build'); draw(); };

/* ---------- rail input ---------- */
{ let d = null, moved = 0; rail.onpointerdown = e => { if (e.pointerType === 'mouse') { d = [e.clientX, rail.scrollLeft]; } moved = 0; };
  addEventListener('pointermove', e => { if (!d) return; moved = Math.max(moved, Math.abs(e.clientX - d[0])); if (moved > 5) rail.classList.add('drag'); rail.scrollLeft = d[1] - (e.clientX - d[0]); }); addEventListener('pointerup', () => { d = null; setTimeout(() => rail.classList.remove('drag'), 50); });
  rail.onclick = e => { const b = e.target.closest('button'); if (!b || moved > 5) return; const i = +b.dataset.i, o = onRail(sect)[i]; G?.pull?.(i); if (o.id) return setTimeout(() => location.hash = 'item-' + o.id, calm ? 0 : 620); load(o); setTimeout(go, calm ? 0 : 480); };
  const by1 = s => rail.scrollBy({ left: s * rail.children[1].offsetWidth, behavior: calm ? 'auto' : 'smooth' }); $('prev').onclick = () => by1(-1); $('next').onclick = () => by1(1); rail.onkeydown = e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); by1(e.key === 'ArrowRight' ? 1 : -1); } }; }

/* ---------- bag ---------- */
const keep = () => { try { localStorage.setItem('rail-bag', JSON.stringify(bag)); } catch {} };
function bagDraw() { const n = bag.reduce((a, b) => a + b.q, 0), t = bag.reduce((a, b) => a + b.q * b.p, 0); document.querySelectorAll('.n').forEach(e => e.textContent = n);
  $('items').innerHTML = bag.length ? bag.map((b, i) => `<div class="item"><img src="${esc(b.t)}" alt=""><div><strong>${esc(b.n)}</strong><p>${esc(b.d)}</p><div class="row"><button data-q="-1" data-i="${i}" aria-label="One fewer">−</button><span>${+b.q}</span><button data-q="1" data-i="${i}" aria-label="One more">+</button><b>${rs(b.p * b.q)}</b><button class="rm" data-q="0" data-i="${i}">Remove</button></div></div></div>`).join('') : '<p>Your bag is empty.</p>';
  $('tot').innerHTML = bag.length ? `<div class="row"><span>Total</span><span>${rs(t)}</span></div><button class="btn" id="pay">Check out</button><p id="paid" role="status" style="font-size:15px;color:var(--soft)">Delivery is added at checkout.</p>` : '<a class="btn" href="#clothing" data-shut>Shop clothing</a><a class="btn line" href="#shop" data-shut>Shop photo frames</a><a class="btn line" href="#builder" data-shut>Frame a photo</a>'; }
const open = () => { bagDraw(); $('bag').showModal(); };
document.querySelectorAll('[data-bag]').forEach(b => b.onclick = open); $('shut').onclick = () => $('bag').close();
$('bag').onclick = e => { if (e.target === $('bag') || e.target.closest('[data-shut]')) return $('bag').close(); const b = e.target.closest('button'); if (!b) return; if (b.id === 'pay') { $('bag').close(); location.hash = 'checkout'; } if (b.dataset.q) { const i = +b.dataset.i, q = +b.dataset.q; if (!q || bag[i].q + q < 1) bag.splice(i, 1); else bag[i].q += q; keep(); bagDraw(); if (!$('co').closest('section').hidden) coDraw(); } };
const specOf = ({ count = 1, shape, size, finish, mount, front }) => ({ count, shape, size, finish, mount, front });
const words = o => { const z = by(SIZES, o.size); return `${z.a} × ${z.b} in ${o.shape === 'l' ? 'landscape' : 'portrait'}, ${by(FIN, o.finish).n.toLowerCase()} frame, ${o.mount === 'none' ? 'no' : o.mount} mount, ${by(FRONT, o.front).n.toLowerCase()}`; };
$('add').onclick = () => { const b = $('add'); bag.push({ n: S.count > 1 ? `Set of ${S.count} frames` : slots[0].img ? 'Your photo, framed' : ART[slots[0].art].n, d: words(S), p: price(), q: 1, o: specOf(S), pics: slots.slice(0, S.count).map(s => s.img ? 'Customer photo' : ART[s.art].n), dpi: Math.round(Math.min(...slots.slice(0, S.count).map(s => { if (!s.img) return 999; const { w, h } = spec(); return crop(s, w, h).cw * s.ow / s.img.width / w; }))), t: flat(slots[0], S) }); keep(); bagDraw(); b.textContent = 'Added'; setTimeout(() => { b.textContent = 'Add to bag'; open(); }, calm ? 0 : 450); };

/* ---------- shop ---------- */
const SHOP = [[3, 'p', '12x18', 'gold', 'wide'], [0, 'l', '12x18', 'black', 'thin'], [2, 'p', '8x10', 'oak', 'wide'], [5, 'p', '12x18', 'walnut', 'thin'], [1, 'l', '8x10', 'gold', 'wide'], [4, 'p', '6x8', 'black', 'wide'], [6, 'p', '8x10', 'white', 'thin'], [0, 'l', '8x10', 'oak', 'wide'], [2, 'p', '12x18', 'gold', 'thin'], [1, 'l', '12x18', 'walnut', 'wide'], [3, 'p', '8x10', 'black', 'thin'], [6, 'p', '6x8', 'walnut', 'none']].map(([a, shape, size, finish, mount], i) => ({ i, a, shape, size, finish, mount, front: 'clear' }));
FIN.forEach(f => $('s-fin').add(new Option(f.n, f.id))); SIZES.forEach(z => $('s-size').add(new Option(`${z.a} × ${z.b} in`, z.id)));
const shots = {}; let job = 0;
function shopDraw() { const v = k => $('s-' + k).value, d = { up: 1, down: -1 }[v('sort')] || 0, l = SHOP.filter(o => stocked(o) === o && (!v('fin') || o.finish === v('fin')) && (!v('size') || o.size === v('size')) && (!v('shape') || o.shape === v('shape'))).sort((a, b) => d * (one(a) - one(b)) || a.i - b.i);
  $('s-clear').hidden = !(v('fin') || v('size') || v('shape')); $('s-n').textContent = l.length ? `${l.length} print${l.length > 1 ? 's' : ''}` : 'No prints match these filters. Clear them, or build this frame yourself.';
  $('grid').innerHTML = l.map(o => { const z = by(SIZES, o.size); return `<article class="card"><button class="pic" data-open="${o.i}" aria-label="Open ${ART[o.a].n} in the builder"><img data-s="${o.i}" alt="${ART[o.a].n} in a ${by(FIN, o.finish).n.toLowerCase()} frame" ${shots[o.i] ? `src="${shots[o.i]}"` : ''}></button><h2>${ART[o.a].n}</h2><p>${z.a} × ${z.b} in, ${by(FIN, o.finish).n.toLowerCase()} frame</p><div class="row"><b>${rs(one(o))}</b><button class="btn" data-buy="${o.i}">Add to bag</button></div></article>`; }).join('');
  const my = ++job, todo = l.filter(o => !shots[o.i]); const next = () => { const o = todo.shift(); if (!o || my !== job) return; shots[o.i] = G?.R ? G.R.shot(o, blank(o.a)) : flat(blank(o.a), o, 420); const im = document.querySelector(`[data-s="${o.i}"]`); if (im) im.src = shots[o.i]; requestAnimationFrame(next); }; next(); }
['fin', 'size', 'shape', 'sort'].forEach(k => $('s-' + k).onchange = shopDraw); $('s-clear').onclick = () => { ['fin', 'size', 'shape'].forEach(k => $('s-' + k).value = ''); shopDraw(); };
$('grid').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.open) { load(SHOP[b.dataset.open]); location.hash = 'builder'; } else { const o = SHOP[b.dataset.buy], d = words(o), n = ART[o.a].n, had = bag.find(x => x.n === n && x.d === d); if (had) had.q++; else bag.push({ n, d, p: one(o), q: 1, o: specOf(o), pics: [n], dpi: 999, t: flat(blank(o.a), o) }); keep(); bagDraw(); b.textContent = 'Added'; setTimeout(() => b.textContent = 'Add to bag', 1400); } };

/* ---------- clothing pages ---------- */
const CATS = { clothing: ['Clothing & Apparel', 'Kurtis for women and festive sets for boys. Open a piece to turn it round and try the colours.'], kurtis: ['Kurtis', 'Hand-block, leheriya and vine prints, from everyday cotton to a full anarkali.'], boys: ['Boys’ wear', 'Kurta sets, a Nehru jacket and a ready-stitched dhoti, for ages 2 to 11.'] };
let range = 'clothing', wear = null, wc = 0, ws = null, wjob = 0;
const wcard = w => `<article class="card"><a class="pic tall" href="#item-${w.id}"><img data-w="${w.id}" alt="${esc(w.n)} in ${w.colours[0][0].toLowerCase()}" ${wears[w.id + 0 + '#e4e7ef'] ? `src="${wears[w.id + 0 + '#e4e7ef']}"` : ''}></a><h2><a href="#item-${w.id}">${esc(w.n)}</a></h2><div class="row"><b>${rs(w.p)}</b><span class="dots" role="img" aria-label="${w.colours.length} colours: ${w.colours.map(c => c[0]).join(', ')}">${w.colours.map(c => `<i style="background:${c[1]}"></i>`).join('')}</span></div></article>`;
function wfill(box) { const my = ++wjob, l = [...box.querySelectorAll('img[data-w]:not([src])')], next = () => { const im = l.shift(); if (!im || my !== wjob) return; im.src = wearPic(by(WEAR, im.dataset.w), 0); requestAnimationFrame(next); }; next(); }
function rangeDraw(k) { if (CATS[k]) range = k; const d = { up: 1, down: -1 }[$('r-sort').value] || 0, l = WEAR.filter(w => (range === 'clothing' || w.cat === range) && w.on).sort((a, b) => d * (a.p - b.p)); $('r-h').textContent = CATS[range][0]; [...$('r-tabs').children].forEach(x => x.toggleAttribute('aria-current', x.hash === '#' + range)); $('r-p').textContent = CATS[range][1]; $('r-n').textContent = l.length ? `${l.length} style${l.length > 1 ? 's' : ''}` : 'Everything here is out of stock right now.'; $('r-grid').innerHTML = l.map(wcard).join(''); wfill($('r-grid')); }
$('r-sort').onchange = () => rangeDraw();
function itemDraw(w) { wear = w; wc = 0; ws = null; $('i-back').textContent = 'All ' + CATS[w.cat][0].toLowerCase(); $('i-back').href = '#' + w.cat; $('i-h').textContent = w.n; $('i-p').textContent = rs(w.p); $('i-t').textContent = w.text; $('i-add').disabled = !w.on; $('i-add').textContent = w.on ? 'Add to bag' : 'Out of stock';
  $('i-col').innerHTML = w.colours.map(([n, c], i) => `<button data-i="${i}"><i style="background:${c}"></i>${n}</button>`).join(''); $('i-size').innerHTML = w.sizes.map(([n], i) => `<button data-i="${i}">${n}</button>`).join(''); $('i-tab').innerHTML = w.sizes.map(([n, d]) => { const [a, b] = d.split(', '); return `<tr><th scope="row">${n}</th><td>${a}</td><td>${b[0].toUpperCase() + b.slice(1)}</td></tr>`; }).join('');
  $('i-more').innerHTML = WEAR.filter(x => x.cat === w.cat && x.on && x !== w).slice(0, 4).map(wcard).join(''); itemState(); wfill($('i-more')); G?.D?.show(w, 0); document.querySelectorAll('[data-turn]').forEach(b => b.setAttribute('aria-pressed', b.dataset.turn === '0')); }
function itemState() { [...$('i-col').children].forEach((b, i) => b.setAttribute('aria-pressed', i === wc)); [...$('i-size').children].forEach((b, i) => b.setAttribute('aria-pressed', i === ws)); $('i-cn').textContent = wear.colours[wc][0]; $('i-sn').textContent = ws === null ? '' : wear.sizes[ws][1]; $('i-e').textContent = ''; if (!G) $('dressf').src = wearPic(wear, wc); }
$('i-col').onclick = e => { const b = e.target.closest('button'); if (!b || +b.dataset.i === wc) return; wc = +b.dataset.i; itemState(); G?.D?.fill(wear.colours[wc][1]); };
$('i-size').onclick = e => { const b = e.target.closest('button'); if (b) { ws = +b.dataset.i; itemState(); } };
document.querySelectorAll('[data-turn]').forEach(b => b.onclick = () => { G?.D?.turn(+b.dataset.turn); document.querySelectorAll('[data-turn]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
$('i-add').onclick = () => { if (ws === null) { $('i-e').textContent = 'Choose a size first'; return $('i-size').firstChild.focus(); } const c = wear.colours[wc][0], s = wear.sizes[ws][0], d = `${c}, size ${s}`, had = bag.find(x => x.w && x.n === wear.n && x.d === d), b = $('i-add'); if (had) had.q++; else bag.push({ n: wear.n, d, p: wear.p, q: 1, w: { id: wear.id, c: wc, s }, t: wearPic(wear, wc) }); keep(); bagDraw(); b.textContent = 'Added'; setTimeout(() => { b.textContent = 'Add to bag'; open(); }, calm ? 0 : 450); };
/* ---------- categories and quote requests ---------- */
let QUOTES = []; try { QUOTES = JSON.parse(localStorage.getItem('rail-quotes')) || []; } catch {}
const keepQuotes = () => { try { localStorage.setItem('rail-quotes', JSON.stringify(QUOTES)); } catch {} }, quoted = h => CATEGORIES.find(c => !c.link && c.id === h), seen = {};
let cat = null, sent = '';
$('cats').innerHTML = CATEGORIES.map(c => `<a href="#${c.link || c.id}"><span style="background:${c.bg}"><img data-c="${c.id}" alt=""></span><b>${esc(c.n)}</b></a>`).join('');
$('footcats').innerHTML = $('menucats').innerHTML = CATEGORIES.map(c => `<li><a href="#${c.link || c.id}">${esc(c.n)}</a></li>`).join('');
const catPic = c => seen[c.id] ||= c.id === 'clothing' ? wearPic(WEAR[1], 0, c.bg) : c.id === 'photo-frames' ? (G?.R ? G.R.shot(SHOP[0], blank(SHOP[0].a), c.bg) : flat(blank(3), SHOP[0], 480)) : G?.D ? G.D.still(c) : '';
/* one picture per frame, so the page stays responsive */
function arches() { const l = [...CATEGORIES], next = () => { const c = l.shift(); if (!c) return; const u = catPic(c), im = document.querySelector(`[data-c="${c.id}"]`); if (u) im.src = u; else im.hidden = true; requestAnimationFrame(next); }; (G?.goods?.ready || Promise.resolve()).then(next); }
function catDraw(h) { cat = quoted(h); sent = ''; $('c-h').textContent = cat.n; $('c-t').textContent = cat.t; $('q-eg').textContent = cat.eg; $('c-box').style.background = cat.bg; const u = catPic(cat); $('c-img').hidden = !u; if (u) $('c-img').src = u; $('quote').hidden = false; $('q-done').hidden = true; ['qn', 'qp', 'qd'].forEach(k => { $(k + '-e').textContent = ''; $(k).removeAttribute('aria-invalid'); }); $('qw').min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
const QR = { qn: [v => v, 'Enter your name'], qp: [v => /^(\+?91|0)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '')), 'Enter a 10-digit mobile number'], qd: [v => v, 'Tell us what you need'] };
const qtest = k => { const ok = !!QR[k][0]($(k).value.trim()); $(k + '-e').textContent = ok ? '' : QR[k][1]; $(k).setAttribute('aria-invalid', !ok); return ok; };
Object.keys(QR).forEach(k => $(k).oninput = () => { if ($(k).getAttribute('aria-invalid') === 'true') qtest(k); });
$('quote').onsubmit = e => { e.preventDefault(); const bad = Object.keys(QR).filter(k => !qtest(k)); if (bad.length) return $(bad[0]).focus(); const v = k => $(k).value.trim(), q = { id: Date.now(), at: Date.now(), cat: cat.n, n: v('qn'), ph: v('qp'), q: v('qq'), w: v('qw'), d: v('qd') }; QUOTES.unshift(q); QUOTES = QUOTES.slice(0, 50); window.Rail.QUOTES = QUOTES; keepQuotes();
  sent = [`Category: ${q.cat}`, `Name: ${q.n}`, `Mobile: ${q.ph}`, ...(q.q ? [`Quantity: ${q.q}`] : []), ...(q.w ? [`Needed by: ${q.w}`] : []), '', q.d].join('\n'); $('q-mail').href = `mailto:lenzencreationsglobal@gmail.com?subject=${encodeURIComponent('Quote request: ' + q.cat)}&body=${encodeURIComponent(sent)}`; $('quote').reset(); $('quote').hidden = true; $('q-done').hidden = false; $('q-done').querySelector('h2').focus(); };
$('q-copy').onclick = async () => { try { await navigator.clipboard.writeText(sent); $('q-copy').textContent = 'Copied'; } catch { $('q-copy').textContent = 'Copying is blocked here'; } setTimeout(() => $('q-copy').textContent = 'Copy request', 1800); };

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
$('form').onsubmit = e => { e.preventDefault(); const bad = Object.keys(RULE).filter(k => !test(k)); if (bad.length) return $(bad[0]).focus(); const s = shipping(); let id; do id = 'LC-' + (2000 + Math.floor(Math.random() * 8000)); while (orders.some(o => o.id === id));
  const v = k => $(k).value.trim(); orders.unshift({ id, at: Date.now(), l: bag, s, t: sum(bag) + s, step: 0, st: 'new', log: [[Date.now(), 'Order placed']], pay: document.querySelector('[name=pay]:checked').value, exp: $('ship-x').checked, c: { n: v('name'), e: v('email'), ph: v('phone'), a: `${v('addr')}, ${v('city')}, ${v('state')} ${v('pin')}` } }); orders = orders.slice(0, 10); keepOrders(); bag = []; keep(); bagDraw(); $('form').reset(); location.hash = 'order'; };

/* ---------- order and tracking ---------- */
const SAYS = { new: 'We have your order and are checking it.', hold: 'We need a better photo from you before we can print.', sent: 'Your order is approved and with our workshop.', print: 'Your order is being made.', frame: 'Your order is being finished and checked.', ship: 'Your order is on its way.', done: 'Your order has been delivered.', cancel: 'This order was cancelled.' };
const STEP = [['Received', 'We check your photo'], ['Printing', 'On photo paper'], ['Framing', 'Cut, joined and fitted'], ['Shipped', 'With tracking'], ['Delivered', 'Ready to hang']], STEPW = [['Received', 'We check your sizes'], ['Making', 'Your pieces are prepared'], ['Checking', 'Finished and packed'], ['Shipped', 'With tracking'], ['Delivered', 'Ready to wear']];
const prog = (n, w) => `<ol class="prog">${(w ? STEPW : STEP).map(([a, b], i) => `<li class="${i <= n ? 'ok' : ''} ${i === n ? 'now' : ''}" ${i === n ? 'aria-current="step"' : ''}>${a}<small>${b}</small></li>`).join('')}</ol>`;
const card = o => `${o.st === 'cancel' ? '' : prog(o.step, o.l.some(x => x.w))}${o.track ? `<p style="margin-top:20px">Sent with ${esc(o.track[0])}, tracking number <strong>${esc(o.track[1])}</strong></p>` : ''}<div class="sum" style="position:static;margin-top:32px;max-width:640px"><h2>${esc(o.id)}</h2>${lines(o.l)}<div class="ln"><span>Delivery</span><span>${o.s ? rs(o.s) : 'Free'}</span></div><div class="ln big"><span>Total</span><span>${rs(o.t)}</span></div></div>`;
function placedDraw() { const o = orders[0]; $('placed').innerHTML = o ? `<p class="lede">Your order number is <strong>${esc(o.id)}</strong>. This is a preview store, so nothing was charged and nothing will be sent.</p>${card(o)}<p style="margin-top:24px"><a class="btn dark" href="#top">Keep shopping</a></p>` : '<p class="lede" style="margin-bottom:20px">There is no recent order in this browser.</p><a class="btn" href="#top">Start shopping</a>'; }
$('trk').onsubmit = e => { e.preventDefault(); const id = $('oid').value.trim().toUpperCase().replace(/^(PR|LC)?[\s-]*(?=\d)/, (_, p) => (p || 'LC') + '-'), x = SHOP[0], o = id === 'LC-1024' ? { id, l: [{ n: ART[x.a].n, d: words(x), p: one(x), q: 1, t: flat(blank(x.a), x) }], s: 99, t: one(x) + 99, step: 2 } : orders.find(o => o.id === id); $('found').innerHTML = o ? card(o) : ''; $('oid-e').textContent = o ? (id === 'LC-1024' ? 'Sample order. The frame is being made.' : SAYS[o.st] || SAYS.new) : id ? `No order ${id} in this browser. Check the number and try again.` : 'Enter an order number like LC-1024.'; };
$('sizes').innerHTML = [['A4', 8.3, 11.7, 'a4'], ...SIZES.map(z => [`${z.a} × ${z.b} in`, z.a + 4, z.b + 4, ''])].map(([n, w, h, c]) => `<div style="width:${w / .55}%"><i class="${c}" style="aspect-ratio:${w}/${h}"></i>${n}</div>`).join('');

/* ---------- pages ---------- */
const PAGES = { shop: shopDraw, range: rangeDraw, cat: catDraw, item: itemDraw, checkout: coDraw, order: placedDraw, track() {}, help() {} };
const STAFF = ['admin', 'admin-replacements', 'admin-quotes', 'admin-prices', 'supplier'];
function route(e) { const h = location.hash.slice(1), staff = STAFF.includes(h), item = h.startsWith('item-') && WEAR.find(w => 'item-' + w.id === h), v = staff ? 'staff' : item ? 'item' : CATS[h] ? 'range' : quoted(h) ? 'cat' : Object.hasOwn(PAGES, h) ? h : 'home'; document.querySelectorAll('[data-view]').forEach(x => x.hidden = x.dataset.view !== v); $('bar').hidden = staff; document.querySelectorAll('#bar nav a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + (item || CATS[h] ? 'clothing' : quoted(h) ? 'categories' : h || 'top'))); document.querySelector('footer').hidden = staff; ['bag', 'menu'].forEach(d => $(d).open && $(d).close());
  if (staff) { window.Rail.page?.(h, !!e); if (e) scrollTo({ top: 0, behavior: 'instant' }); } else if (v !== 'home') { PAGES[v](item || h); scrollTo({ top: 0, behavior: 'instant' }); if (e) document.querySelector(`[data-view="${v}"] h1`).focus({ preventScroll: true }); } else if (e || h) ($(h) || $('top')).scrollIntoView({ behavior: 'instant' }); }
addEventListener('hashchange', route);
/* what the admin screens (admin.js) may use */
window.Rail = { $, rs, esc, by, SIZES, FIN, MOUNT, FRONT, COUNT, FEE, LISTS, ART, WEAR, wearPic, QUOTES, keepQuotes, one, words, spec, flat, blank, route, get orders() { return orders; }, keepOrders,
  saveCat() { const c = { wear: Object.fromEntries(WEAR.map(({ id, p, cost, on }) => [id, { p, cost, on }])), fee: FEE, off: Object.fromEntries(COUNT.map(o => [o.id, o.off])) }; for (const k in LISTS) c[k] = Object.fromEntries(LISTS[k].map(({ id, p, cost, on }) => [id, { p, cost, on }])); try { localStorage.setItem('rail-cat', JSON.stringify(c)); } catch {} S = stocked(S); menus(); R('fill'); R('build'); draw(); railText(); } };
document.querySelectorAll('[data-menu]').forEach(b => b.onclick = () => $('menu').showModal()); $('mshut').onclick = () => $('menu').close(); $('menu').onclick = e => { if (e.target === $('menu') || e.target.closest('a')) $('menu').close(); };

/* ---------- start ---------- */
function start(d) {
  if (d?.S) { S = { ...S, ...d.S }; slots = d.slots; }
  if (d?.form) for (const [k, v] of Object.entries(d.form)) { const e = $('form').elements[k]; if (e?.type === 'checkbox') e.checked = true; else if (e) e.value = v; }
  S = stocked(S); [...$('arts').children].forEach((b, i) => b.append(paint(document.createElement('canvas'), blank(i), 4, 5, 140))); draw(); bagDraw();
  try { G = kit(); hero(); railText(); room(); dress(); } catch (e) { console.error(e); G = null; slide = () => {}; railText(); $('dress').hidden = true; $('dressf').hidden = false; document.querySelectorAll('[data-turn]').forEach(b => b.hidden = true); $('fin').querySelectorAll('img').forEach((im, i) => im.src = flat(blank(0), { ...S, finish: FIN[i].id }, 500)); document.querySelector('.hint').textContent = '3D is not available in this browser. Your options and price still work.'; document.querySelector('.hint').style.display = 'block'; }
  arches(); route(); Gate.ready();
}
const hot = window.claude?.hot, begin = d => loaded.then(() => start(d)); hot?.ready ? hot.ready(begin) : begin(hot?.data);
}
