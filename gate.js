/* The entrance: carved doors, a marigold toran and a row of lamps.
   One lamp lights for each picture that loads, then the doors open on the shop behind. */
window.Gate = (() => {
  const $ = id => document.getElementById(id), el = $('gate'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, noop = { lit() {}, ready() {}, replay() {} };
  const still = [...document.querySelectorAll('.hero,main,footer')];
  const lock = on => { document.documentElement.classList.toggle('gated', on); still.forEach(e => e.inert = on); el.hidden = !on; };
  let seen = false; try { seen = !!sessionStorage.getItem('rail-gate'); } catch {}
  let total = 7, lit = 0, loaded = false, stop = null;
  const close = () => { lock(false); try { sessionStorage.setItem('rail-gate', '1'); } catch {} stop?.(); stop = null; dispatchEvent(new Event('gate-open')); };

  function scene() {
    const T = THREE, cv = $('doors'), r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 1, 900), junk = [];
    const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    let sd = 11; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    const tex = (c, srgb) => { const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; junk.push(t); return t; };

    /* ---- carving: paint a height map, then derive relief and shading from it ---- */
    const grey = v => `rgb(${v * 255},${v * 255},${v * 255})`;
    const rise = (g, a, b, draw, n = 10) => { for (let i = 0; i < n; i++) { const t = i / (n - 1); g.fillStyle = grey(a + (b - a) * Math.sin(t * 1.57)); draw(1 - t * .92); } };
    const petal = (g, x, y, ang, len, wid, a, b) => { g.save(); g.translate(x, y); g.rotate(ang); rise(g, a, b, k => { const m = len * .52; g.beginPath(); g.moveTo(0, -m + m * (1 - k)); g.bezierCurveTo(wid * k, -m - len * .12 * k, wid * .8 * k, -m - len * .38 * k, 0, -m - len * .5 * k); g.bezierCurveTo(-wid * .8 * k, -m - len * .38 * k, -wid * k, -m - len * .12 * k, 0, -m + m * (1 - k)); g.fill(); }); g.restore(); };
    const boss = (g, x, y, R, a, b) => rise(g, a, b, k => { g.beginPath(); g.arc(x, y, R * k, 0, 7); g.fill(); });
    const lotus = (g, x, y, R) => { boss(g, x, y, R * 1.08, .16, .3); for (let i = 0; i < 16; i++) petal(g, x, y, i * Math.PI / 8 + Math.PI / 16, R, R * .17, .28, .62); for (let i = 0; i < 12; i++) petal(g, x, y, i * Math.PI / 6, R * .74, R * .17, .4, .82); for (let i = 0; i < 8; i++) petal(g, x, y, i * Math.PI / 4 + .39, R * .46, R * .13, .5, .96); boss(g, x, y, R * .17, .5, 1); for (let i = 0; i < 32; i++) boss(g, x + Math.cos(i * .19635) * R * 1.17, y + Math.sin(i * .19635) * R * 1.17, R * .055, .3, .75); };
    const slab = (g, x, y, w, h, a, b, e) => { for (let i = 0; i <= e; i++) { g.fillStyle = grey(a + (b - a) * i / e); g.fillRect(x + i, y + i, w - 2 * i, h - 2 * i); } };
    const vine = (g, x, y, w, h, n) => { const s = h / n; g.lineCap = 'round'; for (let k = 0; k < 6; k++) { g.strokeStyle = grey(.35 + k * .09); g.lineWidth = w * (.13 - k * .02); g.beginPath(); for (let i = 0; i <= n * 16; i++) { const yy = y + i / 16 * s, xx = x + w / 2 + Math.sin(i / 16 * Math.PI) * w * .24; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); } for (let i = 0; i < n; i++) { const d = i % 2 ? 1 : -1, cy = y + (i + .5) * s, cx = x + w / 2 - d * w * .1; for (let p = 0; p < 6; p++) petal(g, cx, cy, p * 1.047, w * .27, w * .085, .35, .9); boss(g, cx, cy, w * .07, .5, 1); petal(g, x + w / 2 + d * w * .1, cy + s * .3, d * 1.1, w * .4, w * .1, .32, .75); petal(g, x + w / 2 + d * w * .1, cy - s * .28, d * 2.1, w * .4, w * .1, .32, .75); } };
    function carved(w, h, draw, depth = 3.2) {
      const c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = grey(.5); g.fillRect(0, 0, w, h); draw(g, w, h);
      const s = g.getImageData(0, 0, w, h).data, H = new Float32Array(w * h); for (let i = 0; i < H.length; i++) H[i] = s[i * 4] / 255;
      const col = canvas(w, h), cg = col.getContext('2d'); cg.fillStyle = '#7d4a28'; cg.fillRect(0, 0, w, h); for (let i = 0; i < w * 1.6; i++) { cg.strokeStyle = `rgba(${rnd() > .55 ? '38,16,6' : '190,120,70'},${rnd() * .22})`; cg.lineWidth = .5 + rnd() * 2.4; const x = rnd() * w, a = rnd() * 9, f = 200 + rnd() * 300; cg.beginPath(); for (let y = 0; y <= h; y += 24) cg.lineTo(x + Math.sin(y / f + i) * a, y); cg.stroke(); }
      const ci = cg.getImageData(0, 0, w, h), nm = new ImageData(w, h), at = (x, y) => H[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, dx = (at(x - 1, y) - at(x + 1, y)) * depth, dy = (at(x, y + 1) - at(x, y - 1)) * depth, l = 1 / Math.hypot(dx, dy, 1); nm.data[i] = (dx * l * .5 + .5) * 255; nm.data[i + 1] = (-dy * l * .5 + .5) * 255; nm.data[i + 2] = (l * .5 + .5) * 255; nm.data[i + 3] = 255;
        /* old polish: hollows stay dark, high points are rubbed bright */
        const v = at(x, y), near = (at(x - 5, y) + at(x + 5, y) + at(x, y - 5) + at(x, y + 5)) / 4, k = .34 + v * .82 + (v - near) * 2.2; for (let j = 0; j < 3; j++) ci.data[i + j] *= Math.max(.14, Math.min(1.5, k)); }
      cg.putImageData(ci, 0, 0); const nc = canvas(w, h); nc.getContext('2d').putImageData(nm, 0, 0);
      return new T.MeshStandardMaterial({ map: tex(col, 1), normalMap: tex(nc), roughness: .5, metalness: .05 });
    }
    const leafM = carved(448, 1526, (g, w, h) => { const m = 40; slab(g, 0, 0, w, h, .3, .56, 5);
      [[.03, .2], [.225, .4], [.645, .33]].forEach(([y, hh], i) => { const X = m, Y = y * h, W = w - 2 * m, Hh = hh * h; slab(g, X - 12, Y - 12, W + 24, Hh + 24, .56, .8, 7); slab(g, X, Y, W, Hh, .7, .2, 9);
        if (i === 1) { lotus(g, w / 2, Y + Hh / 2, W * .39); [[0, 0, .78], [1, 0, 2.36], [1, 1, 3.93], [0, 1, 5.5]].forEach(([a, b, t]) => { for (let p = -2; p <= 2; p++) petal(g, X + 14 + a * (W - 28), Y + 14 + b * (Hh - 28), t + Math.PI + p * .33, 92 - Math.abs(p) * 12, 13, .25, .72); }); }
        else if (i === 0) { lotus(g, w / 2, Y + Hh * .5, Hh * .34); [0, 1].forEach(a => { for (let p = 0; p < 7; p++) boss(g, X + 22 + a * (W - 44), Y + 28 + p * (Hh - 56) / 6, 9, .25, .8); }); }
        else { [0, 1, 2].forEach(k => vine(g, X + 8 + k * (W - 16) / 3, Y + 8, (W - 16) / 3, Hh - 16, 6)); } });
      for (let i = 0; i < 38; i++) { boss(g, 13, (i + .5) * h / 38, 7, .5, .85); boss(g, w - 13, (i + .5) * h / 38, 7, .5, .85); } });
    const jamb = carved(160, 1636, (g, w, h) => { slab(g, 0, 0, w, h, .3, .7, 6); slab(g, 18, 18, w - 36, h - 36, .6, .2, 6); vine(g, 26, 26, w - 52, h - 52, 13); });
    const lintel = carved(1280, 270, (g, w, h) => { slab(g, 0, 0, w, h, .35, .72, 7); slab(g, 22, 22, w - 44, h - 86, .6, .2, 6); for (let i = 0; i < 9; i++) if (Math.abs(i - 4) > 2.2) lotus(g, (i + .5) * w / 9, 22 + (h - 86) / 2, 62); for (let i = 0; i < 40; i++) petal(g, (i + .5) * w / 40, h - 58, Math.PI, 50, 13, .4, .9); });
    const std = o => new T.MeshStandardMaterial(o), brass = std({ color: '#c8923a', metalness: .72, roughness: .34 });
    const env = new T.Scene(), eb = (c, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); }; env.background = new T.Color('#2a1710'); eb(new T.Color(7, 4.6, 2.4), 0, -6, 9, 14, 3); eb(new T.Color(2.4, 2.2, 2), -9, 9, 5, 6, 6); eb(new T.Color(1.6, 1.3, 1), 9, 6, 6, 5, 5); sc.environment = new T.PMREMGenerator(r).fromScene(env, .04).texture; junk.push(sc.environment);
    [jamb, lintel].forEach(m => m.envMapIntensity = .5);
    const add = (p, g, m, x = 0, y = 0, z = 0, s = 1) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); q.castShadow = !!s; q.receiveShadow = true; p.add(q); return q; };

    /* ---- wall, doorway, steps ---- */
    const wc = canvas(1024, 1024), wg = wc.getContext('2d'); wg.fillStyle = '#202a63'; wg.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 1500; i++) { const x = rnd() * 1024, y = rnd() * 1024, R = 10 + rnd() * 90, l = wg.createRadialGradient(x, y, 0, x, y, R); l.addColorStop(0, `rgba(${rnd() > .5 ? '6,8,30' : '96,116,190'},${rnd() * .07})`); l.addColorStop(1, 'rgba(0,0,0,0)'); wg.fillStyle = l; wg.fillRect(x - R, y - R, 2 * R, 2 * R); }
    const wt = tex(wc, 1); wt.wrapS = wt.wrapT = T.RepeatWrapping; const wallM = std({ map: wt, bumpMap: wt, bumpScale: 1.5, roughness: .95, envMapIntensity: .3 });
    const wall = (w, h, x, y) => { const g = new T.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) * w + x) / 110, (u.getY(i) * h + y) / 110); add(sc, g, wallM, x, y, 1, 0); };
    wall(400, 400, -236, 120); wall(400, 400, 236, 120); wall(72, 300, 0, 256);
    [-1, 1].forEach(s => { add(sc, new T.BoxGeometry(9, 92, 8), jamb, s * 31.5, 46, 3); add(sc, new T.BoxGeometry(12, 5, 10), jamb, s * 31.5, 2.5, 4); }); add(sc, new T.BoxGeometry(78, 16.5, 10), lintel, 0, 100, 4); add(sc, new T.BoxGeometry(84, 2.4, 13), jamb, 0, 109.4, 5);
    const stone = std({ color: '#6f5a4c', roughness: .8, envMapIntensity: .4 }); add(sc, new T.BoxGeometry(560, 60, 160), stone, 0, -38, 84); add(sc, new T.BoxGeometry(100, 6, 26), stone, 0, -5, 14); add(sc, new T.BoxGeometry(63, 2, 9), jamb, 0, -1, 3);

    /* ---- the two leaves ---- */
    const knob = new T.SphereGeometry(1.15, 18, 10, 0, 7, 0, 1.57), rose = new T.CylinderGeometry(2.6, 2.9, .5, 28), ring = new T.TorusGeometry(3.1, .42, 12, 36);
    const leaves = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * 27, 0, 0); const m = leafM; m.envMapIntensity = .5; const side = std({ color: '#4a2a17', roughness: .7 }); const q = new T.Mesh(new T.BoxGeometry(26.9, 91.6, 3), [side, side, side, side, m, side]); q.position.set(-s * 13.5, 46, 0); q.castShadow = q.receiveShadow = true; p.add(q);
      [90, 69.4, 33.3, 1.8].forEach(y => add(p, new T.BoxGeometry(26.4, 2.5, .5), brass, -s * 13.5, y, 1.6)); [90, 69.4, 33.3, 1.8].forEach(y => { for (let i = 0; i < 6; i++) { const b = add(p, knob, brass, -s * (2.5 + i * 4.4), y, 1.7); b.rotation.x = 1.57; } });
      const rs = add(p, rose, brass, -s * 23.4, 47, 1.9); rs.rotation.x = 1.57; add(p, knob, brass, -s * 23.4, 47, 2.1).rotation.x = 1.57; const rg = add(p, ring, brass, -s * 23.4, 43.9, 2.9); rg.rotation.x = -.12; sc.add(p); return p; });

    /* ---- toran: marigold strings with mango leaves ---- */
    const mg = new T.IcosahedronGeometry(1, 4); { const p = mg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), e = Math.acos(Math.max(-1, Math.min(1, y))), k = 1 + .13 * Math.sin(a * 9 + e * 8) * Math.sin(e * 11) + .06 * Math.sin(a * 17); p.setXYZ(i, x * k, y * k * .82, z * k); } mg.computeVertexNormals(); }
    const spots = [], swag = x => 96 - 7 * (1 - ((((x + 36) % 18 + 18) % 18 / 9 - 1) ** 2)); for (let x = -36; x <= 36.1; x += 1.5) spots.push([x, swag(x), 11.6, 1.35, 0]); for (let k = 0; k < 13; k++) { const x = -36 + k * 6, n = [9, 5, 7][k % 3] + (Math.abs(k - 6) > 4 ? 6 : 0), y0 = swag(x) - 2; for (let i = 0; i < n; i++) spots.push([x, y0 - i * 2, 11.4, 1.15, 1 + (i >> 1) % 2, k]); }
    const flowers = new T.InstancedMesh(mg, std({ roughness: .75, envMapIntensity: .5 }), spots.length), M4 = new T.Object3D(); flowers.castShadow = true; spots.forEach((f, i) => { flowers.setColorAt(i, new T.Color(['#f08a10', '#ffbf1f', '#e4600c'][f[4]]).multiplyScalar(.85 + rnd() * .3)); f.r = rnd() * 6; }); sc.add(flowers);
    const lf = new T.Shape(); lf.moveTo(0, 0); lf.quadraticCurveTo(1.5, -3.4, 0, -8); lf.quadraticCurveTo(-1.5, -3.4, 0, 0); const lg = new T.ShapeGeometry(lf, 10); { const p = lg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -Math.abs(p.getX(i)) * .5 + Math.sin(p.getY(i) * .35) * .5); lg.computeVertexNormals(); } const lm = std({ color: '#3f6b26', side: 2, roughness: .5 }), mango = []; for (let k = 0; k < 12; k++) { const x = -33 + k * 6; for (const a of [-.22, .22]) { const q = add(sc, lg, lm, x, swag(x) - .6, 10.6); q.rotation.z = a; mango.push(q); } }

    /* ---- enamel sign with the shop logo ---- */
    const pc = canvas(1024, 470), pg = pc.getContext('2d'), plate = tex(pc, 1), sign = im => { pg.fillStyle = '#fbfaf6'; pg.fillRect(0, 0, 1024, 470); pg.strokeStyle = '#171d41'; pg.lineWidth = 9; pg.strokeRect(20, 20, 984, 430); pg.lineWidth = 3; pg.strokeRect(36, 36, 952, 398); if (im) { const k = Math.min(800 / im.width, 290 / im.height); pg.drawImage(im, 512 - im.width * k / 2, 205 - im.height * k / 2, im.width * k, im.height * k); } plate.needsUpdate = true; }; sign(); const li = new Image(); li.onload = () => sign(li); li.src = 'art/logo.png';
    const pm = std({ map: plate, roughness: .28, envMapIntensity: .35 }); add(sc, new T.BoxGeometry(33.6, 16, .7), brass, 0, 101.4, 9.3); add(sc, new T.BoxGeometry(32.4, 14.9, .9), pm, 0, 101.4, 9.5);

    /* ---- lamps ---- */
    const bowl = new T.LatheGeometry([[0, 0], [1.5, 0], [2.9, .8], [3.5, 2], [3.2, 2.1], [2.5, 1.2], [0, .9]].map(a => new T.Vector2(...a)), 28), clay = std({ color: '#a8532e', roughness: .85, side: 2 }), fc = canvas(128, 256), fg = fc.getContext('2d'); { const l = fg.createRadialGradient(64, 178, 4, 64, 150, 74); l.addColorStop(0, '#fffbe0'); l.addColorStop(.3, '#ffd873'); l.addColorStop(.65, 'rgba(255,130,20,.75)'); l.addColorStop(1, 'rgba(255,90,0,0)'); fg.fillStyle = l; fg.beginPath(); fg.moveTo(64, 14); fg.bezierCurveTo(82, 90, 112, 130, 106, 184); fg.bezierCurveTo(100, 236, 28, 236, 22, 184); fg.bezierCurveTo(16, 130, 46, 90, 64, 14); fg.fill(); } const gc = canvas(128, 128), gg = gc.getContext('2d'), gl = gg.createRadialGradient(64, 64, 0, 64, 64, 64); gl.addColorStop(0, 'rgba(255,170,70,.55)'); gl.addColorStop(1, 'rgba(255,120,20,0)'); gg.fillStyle = gl; gg.fillRect(0, 0, 128, 128); const ft = tex(fc, 1), gt = tex(gc, 1);
    const lamps = Array.from({ length: total }, (_, i) => { const x = (i - (total - 1) / 2) * 10.4, z = 24 + 2.4 * Math.abs(i - (total - 1) / 2) * -.6; add(sc, bowl, clay, x, -2, z); const sp = (t, w, h, y) => { const m = new T.Sprite(new T.SpriteMaterial({ map: t, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); m.position.set(x, y, z + .4); m.userData = [w, h]; sc.add(m); return m; }; return { f: sp(ft, 2.2, 5, 2.1), g: sp(gt, 24, 24, 2.4), on: 0, p: i * 1.9 }; });
    const pts = [-22, 0, 22].map(x => { const l = new T.PointLight('#ff9a3c', 0, 150, 1.6); l.position.set(x, 9, 34); sc.add(l); return l; });
    const key = new T.SpotLight('#ffe2bd', 0, 500, .5, .8, 1.1); key.position.set(-70, 175, 190); key.target.position.set(0, 48, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -.0006; key.shadow.normalBias = .1; key.shadow.camera.near = 60; key.shadow.camera.far = 420; sc.add(key, key.target, new T.HemisphereLight('#8fa0c8', '#5a2c18', .55));

    let d = 240; const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); d = Math.max(134 / .536, 84 / cam.aspect / .536); }; size(); addEventListener('resize', size);
    let raf, t0 = 0, run = 0, openAt = 0, dead = false; const ease = x => x < .5 ? 4 * x * x * x : 1 - (2 - 2 * x) ** 3 / 2, clamp = x => Math.max(0, Math.min(1, x));
    const frame = t => { if (dead) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t; run += dt;
      const show = Math.min(lit, Math.floor((run - .25) / .17)); let sum = 0; lamps.forEach((l, i) => { l.on += ((i < show ? 1 : 0) - l.on) * Math.min(1, dt * 7); const k = l.on * (.9 + .1 * Math.sin(run * 11 + l.p) * Math.sin(run * 7.3 + l.p * 2)); l.f.material.opacity = l.on; l.g.material.opacity = k * .8; l.f.scale.set(l.f.userData[0] * (.6 + .4 * l.on), l.f.userData[1] * k + .01, 1); l.g.scale.set(24 * k + .01, 24 * k + .01, 1); sum += k; }); const p = sum / total; pts.forEach((l, i) => l.intensity = p * (1250 + 90 * Math.sin(run * 9 + i * 2))); key.intensity = 300 + p * 850;
      if (!openAt && loaded && show >= total && run > 2.1) openAt = run; const o = openAt ? run - openAt : 0, a = ease(clamp(o / 1.9)), z = ease(clamp((o - .55) / 2)); leaves[0].rotation.y = a * 1.72; leaves[1].rotation.y = -a * 1.72; const br = Math.sin(run * .7) * .6;
      spots.forEach((f, i) => { const sw = f[5] === undefined ? 0 : Math.sin(run * 1.5 + f[5]) * (swag(f[0]) - f[1]) * (.012 + z * .05); M4.position.set(f[0] + sw, f[1], f[2]); M4.scale.setScalar(f[3]); M4.rotation.set(f.r, f.r * 2, 0); M4.updateMatrix(); flowers.setMatrixAt(i, M4.matrix); }); flowers.instanceMatrix.needsUpdate = true;
      cam.position.set(br, 52 + z * -2, d - z * (d - 26) - Math.min(run, 3) * 2.5); cam.lookAt(0, 51 - z * 1, 0); el.style.opacity = 1 - clamp((o - 1.85) / .6); r.render(sc, cam); if (run < .1) el.classList.add('up'); if (o > 2.5) close(); };
    raf = requestAnimationFrame(frame);
    stop = () => { dead = true; cancelAnimationFrame(raf); removeEventListener('resize', size); sc.traverse(n => { n.geometry?.dispose(); [].concat(n.material || []).forEach(m => m.dispose()); }); junk.forEach(t => t.dispose()); r.dispose(); };
  }
  function begin() { el.style.opacity = 1; el.classList.remove('up'); lock(true); el.focus({ preventScroll: true });
    if (calm) { el.classList.add('plain'); const wait = () => loaded ? setTimeout(close, 700) : setTimeout(wait, 100); return wait(); }
    try { scene(); } catch (e) { console.error(e); close(); } }
  if (!el) return noop;
  $('skip').onclick = close; el.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  const api = { lit(n) { lit = n; }, ready() { loaded = true; lit = total; }, replay() { if (!stop) { scrollTo(0, 0); begin(); } } };
  if (!seen && /^#?(top)?$/.test(location.hash)) { begin(); setTimeout(() => api.ready(), 9000); } else lock(false);
  return api;
})();
