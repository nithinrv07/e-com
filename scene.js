/* The live 3D: the hanging rail, the product stage and the frame builder.
   app.js loads this file, garment.js and three.js only when a page needs them. */
window.Scenes = A => {
const { calm, by, spec, paint, blank, FIN, WALLS } = A;
const FW = 1;
function kit() {
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const make = (c, o) => { const r = new T.WebGLRenderer({ canvas: c, antialias: true, ...o }); r.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.5 : 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; return r; };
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
  const light = (s, x, y, z, r) => { const d = new T.DirectionalLight('#fff4e8', 1.75); d.position.set(x, y, z); d.castShadow = true; d.shadow.mapSize.set(...(innerWidth < 700 ? [1024, 1024] : [2048, 2048])); d.shadow.radius = 5; d.shadow.bias = -.0004; d.shadow.normalBias = .04; Object.assign(d.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 260 }); s.add(d, d.target, new T.HemisphereLight('#fff', '#e3cfca', .95)); return d; };
  return { garment: Garment(T), T, V, make, env, canvasTex, finMat, frame, drop, light, add, wire, std, brass, moulding };
}
const G = kit();

/* ---------- hero rail ---------- */
async function hero() {
  const rail = A.$('rail'), $ = A.$, { T, V, make, env, canvasTex, finMat, frame, light, wire, brass, add, garment } = G, cv = $('wall'), r = make(cv, { alpha: true }), sc = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 1, 400); sc.environment = env(r); /* clear canvas: the white page shows through and only shadows are drawn on it */
  light(sc, -14, 34, 46, 60); add(sc, new T.PlaneGeometry(900, 400), new T.ShadowMaterial({ opacity: .15 }), 0, 0, -5).castShadow = false;
  const rod = add(sc, new T.CylinderGeometry(.26, .26, 900, 14), brass, 0, 0, 0); rod.rotation.z = Math.PI / 2; rod.castShadow = false;
  const made = {};
  const hang = o => made[o.id || o.a + o.finish] ||= (() => { const p = new T.Group(); let f, W; if (o.id) { f = garment(o.style, o.colours[0][1]); const s = 19.5 / f.userData.len; f.scale.setScalar(s); f.position.y = -.1; W = Math.max(f.userData.width, (o.style.hem || 0) * 2) * s; p.add(f); }
    else { f = frame(o, canvasTex(paint(document.createElement('canvas'), blank(o.a), spec(o).w, spec(o).h, 700)), finMat(by(FIN, o.finish))); W = f.userData.W; const c = 3.6; f.position.y = -c - f.userData.H / 2; p.add(f); [-1, 1].forEach(s => p.add(wire([V(0, 0, .3), V(s * W * .15, -c * .5, .25), V(s * W * .3, -c - .1, .2)], .06, brass))); const hook = add(p, new T.TorusGeometry(.42, .1, 8, 20), brass, 0, .05, .3); hook.rotation.y = Math.PI / 2; }
    sc.add(p); return { p, f, W, w: !!o.id, a: 0, v: 0, x: 0, lift: 0, hov: 0, tw: 0, tv: 0 }; })();
  let F = [], btn = [], k = .05, H = 1, W = 1, ry = 0, last = 0, lv = 0, live = true, awake = 200, pick = -1, slideIn = 0;
  const size = () => { const L = A.layout(); if (!L || !F.length) return; ({ W, H, k } = L); const vh = H * k; r.setSize(W, H, false); cam.aspect = W / H; const d = vh / 2 / Math.tan(12 * Math.PI / 180); cam.position.set(0, 0, d); cam.updateProjectionMatrix(); ry = vh / 2 - L.top * k; rod.position.y = ry; F.forEach((f, i) => { f.px = btn[i].offsetLeft + btn[i].offsetWidth / 2; }); last = rail.scrollLeft; awake = 200; };
  const slide = quiet => { Object.values(made).forEach(f => f.p.visible = false); F = A.items().map(hang); btn = [...rail.children]; pick = -1; slideIn = calm || quiet ? 0 : 1; F.forEach((f, i) => { f.p.visible = true; f.hov = 0; f.a = calm || quiet ? 0 : -.16; f.v = calm || quiet ? 0 : -.5 - i * .1; });
    btn.forEach((b, i) => { b.onpointerenter = () => { F[i].hov = 1; if (!calm) F[i].v += .35; awake = 200; }; b.onpointerleave = () => { F[i].hov = 0; awake = 200; }; }); size(); };
  new ResizeObserver(size).observe(cv); document.fonts?.ready.then(size); new IntersectionObserver(e => { live = e[0].isIntersecting; awake = 60; }).observe(cv);
  rail.addEventListener('scroll', () => awake = 200, { passive: true }); 
  const api = { slide, pull: i => { pick = i; awake = 300; setTimeout(() => { pick = -1; awake = 300; }, calm ? 0 : 1100); } };
  let t0 = 0; const tick = t => { requestAnimationFrame(tick); const dt = Math.min(.033, (t - t0) / 1000 || .016); t0 = t; if (!live || awake-- < 0) return;
    const sl = rail.scrollLeft, vel = (sl - last) * k / dt, acc = Math.max(-900, Math.min(900, (vel - lv) / dt)); last = sl; lv = vel; slideIn *= Math.exp(-dt * 5);
    F.forEach((f, i) => { f.x = (f.px - sl - W / 2) * k + slideIn * 60; if (!calm) { f.v += (-26 * Math.sin(f.a) - 1.9 * f.v + acc * .045) * dt; f.a = Math.max(-.5, Math.min(.5, f.a + f.v * dt)); } f.lift += ((pick === i ? 1 : 0) - f.lift) * (1 - Math.exp(-dt * 5)); f.p.position.set(f.x, ry, f.lift * 24); f.p.rotation.z = f.a;
      /* clothes hang side-on near the edges and turn to face you in the middle, on hover, or when picked */
      const aim = f.w ? (f.hov || pick === i ? 0 : Math.max(-.95, Math.min(.95, -f.x * .034))) : (f.hov ? .32 : 0) + f.x * -.004; if (calm) f.tw = aim; else { f.tv += (38 * (aim - f.tw) - 6 * f.tv - acc * .02) * dt; f.tw += f.tv * dt; } f.f.rotation.y = f.tw; if (f.w) f.f.userData.arms.forEach((q, j) => q.rotation.z = -f.a * .5 + (j ? 1 : -1) * Math.min(.12, Math.abs(f.v) * .05)); });
    if (Math.abs(lv) > .1) awake = 200; r.render(sc, cam); };
  api.warm = async l => { for (const o of l) { await A.rest(); await A.ready(o); hang(o); } };
  await api.warm(A.items()); slide(true); r.compile(sc, cam); await A.rest(); r.render(sc, cam); requestAnimationFrame(tick); return api;
}

/* ---------- clothing product stage ---------- */
function dress() {
  const { T, make, env, light, add, std, brass, garment } = G, cv = A.$('dress'), r = make(cv), sc = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 1, 900); sc.environment = env(r); sc.background = new T.Color('#e6f0ec');
  const sun = light(sc, -34, 46, 90, 60), wallM = std({ color: '#e6f0ec', roughness: 1, envMapIntensity: .3 }); sun.intensity = 1.5; sun.shadow.radius = 9; add(sc, new T.PlaneGeometry(900, 900), wallM, 0, 0, -9); const rod = add(sc, new T.CylinderGeometry(.42, .42, 900, 16), brass, 0, .1, 0); rod.rotation.z = Math.PI / 2; rod.castShadow = false; const cool = s => s.traverse(n => { if (n.isHemisphereLight) n.groundColor.set('#dfeee7'); if (n.isDirectionalLight) n.color.set('#ffffff'); }); cool(sc);
  let g = null, yaw = 0, ty = 0, a = 0, v = 0, P = null, live = false, awake = 0, d = 100, L = 50;
  const fit = () => { const n = 2 * Math.tan(10 * Math.PI / 180), w = g ? Math.max(g.userData.width, 30) : 40; d = Math.max((L + 7) / n, w * 1.25 / cam.aspect / n); cam.position.set(0, -L / 2 + .5, d); cam.lookAt(0, -L / 2 + .5, 0); cam.updateProjectionMatrix(); awake = 200; };
  const size = () => { if (!cv.clientWidth) return; r.setSize(cv.clientWidth, cv.clientHeight, false); cam.aspect = cv.clientWidth / cv.clientHeight; fit(); };
  cv.onpointerdown = e => { P = e.clientX; cv.setPointerCapture(e.pointerId); }; cv.onpointerup = cv.onpointercancel = () => P = null; cv.onpointermove = e => { if (P === null) return; const m = e.clientX - P; ty += m * .011; if (!calm) v += m * .0035; P = e.clientX; awake = 260; };
  new ResizeObserver(size).observe(cv); new IntersectionObserver(e => { live = e[0].isIntersecting; awake = 200; }).observe(cv);
  let t0 = 0; const tick = t => { requestAnimationFrame(tick); const dt = Math.min(.033, (t - t0) / 1000 || .016); t0 = t; if (!live || !g || awake-- < 0) return; yaw += (ty - yaw) * (calm ? 1 : 1 - Math.exp(-dt * 7)); v += (-22 * a - 1.7 * v) * dt; a += v * dt; g.rotation.z = a; g.rotation.y = yaw; g.userData.arms.forEach((q, j) => q.rotation.z = -a * .6 + (j ? 1 : -1) * Math.min(.14, Math.abs(v) * .06)); if (g.userData.tick(dt)) awake = 60; r.render(sc, cam); }; requestAnimationFrame(tick);
  return { show(w, c) { if (g) { sc.remove(g); g.userData.dispose(); } g = garment(w.style, w.colours[c][1]); L = g.userData.len; sc.add(g); yaw = -.3; ty = -.25; a = 0; v = calm ? 0 : .5; size(); fit(); r.render(sc, cam); }, fill(c) { g?.userData.fill(c, calm); awake = 260; if (!calm) v += .25; }, turn(q) { ty = q ? Math.PI - .25 : -.25; awake = 260; } };
}

/* a sofa, cushion and lamp */
function furnish(sc) {
  const { T, add, std } = G, n0 = sc.children.length;
  const soft = (w, h, d, x, y, z, m, b = 1.6) => { const s = new T.Shape(), a = w / 2 - b, c = h / 2 - b, q = b * .9; s.moveTo(-a + q, -c); s.lineTo(a - q, -c); s.quadraticCurveTo(a, -c, a, -c + q); s.lineTo(a, c - q); s.quadraticCurveTo(a, c, a - q, c); s.lineTo(-a + q, c); s.quadraticCurveTo(-a, c, -a, c - q); s.lineTo(-a, -c + q); s.quadraticCurveTo(-a, -c, -a + q, -c); const g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 6 }); g.translate(0, 0, -d / 2 + b); g.computeVertexNormals(); { const q = g.attributes.position, nn = g.attributes.normal, M = {}, key = i => [q.getX(i), q.getY(i), q.getZ(i)].map(v => Math.round(v * 50)).join(); for (let i = 0; i < q.count; i++) { const e = M[key(i)] ||= [0, 0, 0]; e[0] += nn.getX(i); e[1] += nn.getY(i); e[2] += nn.getZ(i); } for (let i = 0; i < q.count; i++) { const e = M[key(i)], l = Math.hypot(...e) || 1; nn.setXYZ(i, e[0] / l, e[1] / l, e[2] / l); } } return add(sc, g, m, x, y, z); };
  const fab = std({ color: '#cfc6b8', roughness: 1 }), cush = std({ color: '#b3121d', roughness: 1 }), wood = std({ color: '#5b3825' });
  soft(80, 11, 33, 0, 10, 21, fab); soft(78, 21, 9, 0, 22, 8, fab, 3); [-1, 1].forEach(s => { soft(8, 20, 34, s * 40, 14, 21, fab, 3); soft(35, 7, 26, s * 17.7, 18, 23, fab, 2.4); [8, 34].forEach(z => add(sc, new T.CylinderGeometry(1, .7, 5, 12), wood, s * 38, 2.5, z)); }); const cu = soft(16, 15, 5, -24, 28, 17, cush, 2.4); cu.rotation.set(-.25, .1, .12);
  add(sc, new T.CylinderGeometry(6, 6.5, 1, 32), wood, 60, .6, 16); add(sc, new T.CylinderGeometry(.5, .5, 58, 12), wood, 60, 29, 16); add(sc, new T.CylinderGeometry(6, 9.5, 12, 40, 1, true), new T.MeshStandardMaterial({ color: '#fff2dc', emissive: '#ffd9a0', emissiveIntensity: .45, side: T.DoubleSide }), 60, 60, 16); const bulb = new T.PointLight('#ffcf94', 900, 90); bulb.position.set(60, 60, 16); sc.add(bulb); return sc.children.slice(n0);
}

/* ---------- builder: one room, one to five frames ---------- */
function room() {
  const { T, make, env, canvasTex, finMat, frame, drop, light, add, std } = G, cv = A.$('room'), r = make(cv, { alpha: true }), sc = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 1, 900); sc.environment = env(r);
  const wallM = std({ color: A.wall(), envMapIntensity: .25, roughness: .95 }), white = std({ color: '#efe6e2' }), wallC = new T.Color(A.wall());
  light(sc, -40, 135, 105, 95).target.position.set(0, 50, 0);
  const wl = add(sc, new T.PlaneGeometry(1200, 500), wallM, 0, 250, -.15), catcher = add(sc, new T.PlaneGeometry(1200, 500), new T.ShadowMaterial({ opacity: .34 }), 0, 57, -.15); catcher.castShadow = false; const fl = add(sc, new T.PlaneGeometry(1200, 300), std({ color: '#a87c55', roughness: .6 }), 0, 0, 150); fl.rotation.x = -Math.PI / 2; const skirt = add(sc, new T.BoxGeometry(1200, 6, 1.2), white, 0, 3, .4);
  const sofa = furnish(sc);
  /* 'mine' lays the frames over a photo of the shopper's own wall, which sits behind a clear canvas */
  const stageFor = () => { const m = A.S.view === 'mine'; wl.visible = fl.visible = skirt.visible = !m; catcher.visible = m; sofa.forEach(o => o.visible = !m && A.S.room === 'sofa'); };
  const mat = finMat(by(FIN, A.S.finish)), U = mat.userData.U; let fr = [], tr = { y: -.42, x: .06 }, live = true, awake = 200, P = null;
  const place = n => { const { W, H } = fr[0].userData, g = 3.5; if (n === 1) return [[0, 57]]; if (n === 3) return [-1, 0, 1].map(i => [i * (W + g), 57]); const y = 40 + H + g / 2; return [[-W - g, y + H / 2 + g / 2], [0, y + H / 2 + g / 2], [W + g, y + H / 2 + g / 2], [-(W + g) / 2, y - H / 2 - g / 2], [(W + g) / 2, y - H / 2 - g / 2]]; };
  const R = { build() { fr.forEach(f => { sc.remove(f); drop(f); }); const { w, h } = spec(A.S); fr = A.slots.slice(0, A.S.count).map(s => { const f = frame(A.S, canvasTex(paint(document.createElement('canvas'), s, w, h)), mat); sc.add(f); return f; }); U.hh.value = fr[0].userData.H / 2; place(A.S.count).forEach(([x, y], i) => { fr[i].userData.home = [x, y]; fr[i].position.set(x, y, 0); }); awake = 200; },
    photo() { const f = fr[A.S.cur], t = f.userData.print.material.map, { w, h } = spec(A.S); paint(t.image, A.slots[A.S.cur], w, h); t.needsUpdate = true; awake = 60; },
    fill() { const f = by(FIN, A.S.finish); U.cA.value.copy(U.cB.value); U.a2.value.copy(U.b2.value); U.cB.value.set(f.c); U.b2.value.set(f.m, f.r); U.pr.value = calm ? 1 : 0; awake = 200; },
    wall() { wallC.set(A.wall()); stageFor(); awake = 200; }, view() { stageFor(); jump = true; tr = A.S.view === 'back' ? { y: Math.PI - .35, x: .05 } : { y: -.42, x: .06 }; awake = 200; }, wake() { awake = 200; } };
  let size;
  size = () => { if (!cv.clientWidth) return; r.setSize(cv.clientWidth, cv.clientHeight, false); cam.aspect = cv.clientWidth / cv.clientHeight; cam.updateProjectionMatrix(); awake = 200; };
  cv.onpointerdown = e => { P = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); }; cv.onpointerup = cv.onpointercancel = () => P = null;
  cv.onpointermove = e => { if (!P || A.S.view === 'wall') return; if (A.S.view === 'mine') { const u = 100 / cv.clientHeight, w = 50 * cam.aspect; A.S.mx = Math.max(-w, Math.min(w, A.S.mx + (e.clientX - P[0]) * u)); A.S.my = Math.max(-50, Math.min(50, A.S.my - (e.clientY - P[1]) * u)); P = [e.clientX, e.clientY]; awake = 200; return; } tr.y += (e.clientX - P[0]) * .009; tr.x = Math.max(-.6, Math.min(.6, tr.x + (e.clientY - P[1]) * .005)); P = [e.clientX, e.clientY]; awake = 200; };
  const look = new T.Vector3(0, 62, 8), cp = new T.Vector3(0, 62, 70), a = new T.Vector3(), b = new T.Vector3(); let t0 = 0, first = true, jump = false;
  const tick = t => { requestAnimationFrame(tick); const dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t; if (!live || awake-- < 0) return; const e = calm || first ? 1 : 1 - Math.exp(-dt * 5), n = 2 * Math.tan(14 * Math.PI / 180), asp = cam.aspect; first = false;
    const mine = A.S.view === 'mine'; if (mine) { a.set(0, 57, 0); b.set(0, 57, 100 / n); if (jump) { look.copy(a); cp.copy(b); } } else if (A.S.view === 'wall') { const xs = fr.map(f => Math.abs(f.userData.home[0]) + f.userData.W / 2), ys = fr.map(f => f.userData.home[1] + f.userData.H / 2), top = Math.max(74, ...ys) + 8, wide = Math.max(asp > 1.1 ? 128 : 106, 2 * Math.max(...xs) + 12), d = Math.max(top / n, wide / asp / n); a.set(0, top / 2 - 1, 0); b.set(0, top / 2 + 6, d + 14); }
    else { const f = fr[A.S.cur], [x, y] = f.userData.home, d = Math.max(f.userData.H * (cv.clientHeight < 480 ? 1.85 : 1.45) / n, f.userData.W * 1.4 / asp / n); a.set(x, y - f.userData.H * .04, 12); b.set(x, y, 12 + d); }
    jump = false; look.lerp(a, e); cp.lerp(b, e); cam.position.copy(cp); cam.lookAt(look);
    fr.forEach((f, i) => { const on = A.S.view !== 'wall' && !mine && i === A.S.cur, k = mine ? A.S.ms : 1, [hx, hy] = f.userData.home, g = mine ? 1 : e; f.scale.setScalar(k); f.position.x += ((mine ? hx * k + A.S.mx : hx) - f.position.x) * g; f.position.y += ((mine ? (hy - 57) * k + 57 + A.S.my : hy) - f.position.y) * g; f.position.z += ((on ? 12 : 0) - f.position.z) * e; f.rotation.y += ((on ? tr.y : 0) - f.rotation.y) * e; f.rotation.x += ((on ? tr.x : 0) - f.rotation.x) * e; });
    U.pr.value = Math.min(1, U.pr.value + dt / 1.1); wallM.color.lerp(wallC, calm ? 1 : e); r.render(sc, cam); };
  stageFor(); R.build(); new ResizeObserver(size).observe(cv); new IntersectionObserver(e => { live = e[0].isIntersecting; awake = 200; }).observe(cv); size(); requestAnimationFrame(tick); return R;
}

return { G, hero, dress, room, furnish };
};
