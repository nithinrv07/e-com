/* Cropping and drawing photos and paintings, shared by the shop and the picture studio in tools/. */
window.Photo = (() => {
const { SIZES, FIN, MOUNT, ART, by } = Catalog;
const blank = i => ({ art: i, img: null, ow: 0, oh: 0, rot: 0, z: 1, x: .5, y: .5 });
const spec = o => { const z = by(SIZES, o.size), m = by(MOUNT, o.mount), L = o.shape === 'l'; return { w: L ? z.b : z.a, h: L ? z.a : z.b, m: m.w }; };
/* paintings load small first; full() swaps in the large file for the 3D preview */
const get = (src, a) => new Promise(ok => { const im = new Image(); im.onload = () => { if (!a.im || im.width > a.im.width) a.im = im; ok(); }; im.onerror = ok; im.src = src; });
const thumbs = () => Promise.all(ART.map(a => a.small ||= get(`img/t-${a.f}.webp`, a)));
const full = i => ART[i].big ||= get(`img/art-${ART[i].f}.webp`, ART[i]);
const none = document.createElement('canvas'); none.width = 86; none.height = 115; { const g = none.getContext('2d'); g.fillStyle = '#c9cede'; g.fillRect(0, 0, 86, 115); }
/* crop box in source pixels, after rotation */
const crop = (s, w, h) => { const i = s.img || ART[s.art].im || none, t = s.rot % 2, W = t ? i.height : i.width, H = t ? i.width : i.height, k = Math.min(W / w, H / h) / s.z; return { i, W, H, cw: w * k, ch: h * k, x: (W - w * k) * s.x, y: (H - h * k) * s.y }; };
const paint = (c, s, w, h, max = 1024) => { const r = crop(s, w, h), k = max / Math.max(w, h), g = c.getContext('2d'); c.width = w * k; c.height = h * k; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); const f = c.width / r.cw; g.scale(f, f); g.translate(-r.x + r.W / 2, -r.y + r.H / 2); g.rotate(s.rot * Math.PI / 2); g.drawImage(r.i, -r.i.width / 2, -r.i.height / 2); return c; };
const flat = (s, o, max = 200) => { const { w, h, m } = spec(o), c = document.createElement('canvas'), W = w + 2 * m + 2, H = h + 2 * m + 2, k = max / Math.max(W, H), g = c.getContext('2d'); c.width = W * k; c.height = H * k; g.fillStyle = by(FIN, o.finish).c; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#fbf8f3'; g.fillRect(k, k, c.width - 2 * k, c.height - 2 * k); g.drawImage(paint(document.createElement('canvas'), s, w, h, max), (1 + m) * k, (1 + m) * k, w * k, h * k); return c.toDataURL('image/jpeg', .8); };
return { blank, spec, thumbs, full, crop, paint, flat };
})();
