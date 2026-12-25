/* Turns what a browser sends into order lines. Names and prices always come from the catalogue, never from the browser. */
const C = require('../../catalog.js'), { by, WEAR, SIZES, FIN, MOUNT, FRONT, COUNT, ART } = C, BASE = C.dump();
class Bad extends Error { constructor(m, status = 400) { super(m); this.status = status; } }
const pick = (l, id, what) => { const o = by(l, id); if (!o) throw new Bad(`This ${what} is no longer sold. Remove it from your bag and try again.`); if (o.on === false) throw new Bad(`${o.n || `${o.a} × ${o.b} in`} is out of stock. Remove it from your bag and try again.`, 409); return o; };
const num = (v, lo, hi, d) => Number.isFinite(+v) ? Math.min(hi, Math.max(lo, +v)) : d, UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
/* prices saved in the admin, over the defaults */
const use = cat => { C.apply(BASE); C.apply(cat); };
function line(x) {
  const q = Math.round(num(x?.q, 0, 99, 0)); if (q < 1) throw new Bad('Choose at least one of each item');
  if (x.w) { const w = pick(WEAR, x.w.id, 'piece'), c = w.colours[x.w.c], s = w.sizes.find(s => s[0] === x.w.s); if (!c || !s) throw new Bad(`Choose a colour and size for ${w.n}`); return { w: { id: w.id, c: +x.w.c, s: s[0] }, n: w.n, d: `${c[0]}, size ${s[0]}`, q, p: w.p }; }
  const i = x?.o || {}, o = { count: by(COUNT, i.count)?.id, shape: i.shape === 'l' ? 'l' : 'p', size: pick(SIZES, i.size, 'size').id, finish: pick(FIN, i.finish, 'frame').id, mount: pick(MOUNT, i.mount, 'mount').id, front: pick(FRONT, i.front, 'front').id }; if (!o.count) throw new Bad('This frame set is no longer sold');
  const src = Array.isArray(x.slots) ? x.slots.slice(0, o.count) : []; if (src.length !== o.count) throw new Bad('A frame in your bag has no picture. Remove it and add it again.');
  const slots = src.map(s => { const cut = { rot: Math.round(num(s?.rot, 0, 3, 0)), z: num(s?.z, 1, 3, 1), x: num(s?.x, 0, 1, .5), y: num(s?.y, 0, 1, .5) }; if (s?.photo !== undefined) { if (!UUID.test(s.photo)) throw new Bad('A photo did not upload. Try placing the order again.'); return { photo: s.photo, ...cut, dpi: Math.round(num(s.dpi, 0, 999, 0)) }; } if (!ART[s?.art]) throw new Bad('That painting is no longer sold'); return { art: +s.art, ...cut }; });
  const own = slots.some(s => s.photo), a = slots.find(s => s.art !== undefined)?.art;
  return { o, slots, q, n: o.count > 1 ? `Set of ${o.count} frames` : own ? 'Your photo, framed' : ART[a].n, d: C.words(o), p: C.setPrice(o), pics: slots.map(s => s.photo ? 'Customer photo' : ART[s.art].n), dpi: Math.min(999, ...slots.filter(s => s.photo).map(s => s.dpi)) };
}
const read = l => { if (!Array.isArray(l) || !l.length || l.length > 30) throw new Bad('Your bag is empty'); return l.map(line); };
const total = (lines, express) => { const t = lines.reduce((a, x) => a + x.p * x.q, 0), s = express ? C.FEE.exp : t >= C.FEE.free ? 0 : C.FEE.std; return { s, t: t + s }; };
/* only known options and sensible numbers can be saved as prices */
function clean(c) {
  const n = (v, max = 1e6) => { if (!Number.isFinite(v) || v < 0 || v > max) throw new Bad('Enter an amount of 0 or more'); return Math.round(v); }, out = { fee: {}, off: {} };
  for (const k in C.FEE) out.fee[k] = n(c?.fee?.[k]); COUNT.forEach(o => { const v = c?.off?.[o.id]; if (!(v >= 0 && v <= .9)) throw new Bad('Enter a discount from 0 to 90'); out.off[o.id] = v; });
  for (const [k, l] of [...Object.entries(C.LISTS), ['wear', WEAR]]) out[k] = Object.fromEntries(l.map(({ id }) => { const v = c?.[k]?.[id]; return [id, { p: n(v?.p), cost: n(v?.cost), on: !!v?.on }]; })); return out;
}
const open = () => { const c = C.dump(); for (const k of [...Object.keys(C.LISTS), 'wear']) for (const id in c[k]) delete c[k][id].cost; return c; };
module.exports = { Bad, read, total, use, clean, open, UUID, C };
