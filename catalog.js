/* Everything the shop sells: names, sizes, colours and prices.
   The browser and the server both read this file, so a price is only ever written once. */
(root => {
/* ---------- photo frames ---------- */
const SIZES = [{ id: '6x8', a: 6, b: 8, p: 699, k: 1 }, { id: '8x10', a: 8, b: 10, p: 949, k: 1.2 }, { id: '12x18', a: 12, b: 18, p: 1699, k: 1.6 }];
const FIN = [
  { id: 'black', n: 'Black', c: '#1d1b1c', m: 0, r: .45, p: 0, d: 'Satin paint' }, { id: 'white', n: 'White', c: '#f4f1ec', m: 0, r: .5, p: 0, d: 'Satin paint' },
  { id: 'oak', n: 'Oak', c: '#c99a62', m: 0, r: .6, p: 150, d: 'Light and warm' }, { id: 'walnut', n: 'Walnut', c: '#6b4027', m: 0, r: .55, p: 200, d: 'Dark and rich' },
  { id: 'gold', n: 'Gold', c: '#eebb55', m: .55, r: .34, p: 250, d: 'Soft metallic' }];
const MOUNT = [{ id: 'none', n: 'None', w: 0, p: 0 }, { id: 'thin', n: 'Thin', w: 1, p: 80 }, { id: 'wide', n: 'Wide', w: 2.2, p: 140 }];
const FRONT = [{ id: 'clear', n: 'Clear acrylic', p: 0 }, { id: 'matt', n: 'Anti-glare', p: 120 }];
const COUNT = [{ id: 1, n: 'One frame', off: 0 }, { id: 3, n: 'Set of 3', off: .1 }, { id: 5, n: 'Set of 5', off: .15 }];
/* supplier costs: samples, real ones are saved from the admin and never sent to shoppers */
[[SIZES, [330, 460, 840]], [FIN, [0, 0, 80, 110, 130]], [MOUNT, [0, 35, 60]], [FRONT, [0, 60]]].forEach(([l, c]) => l.forEach((o, i) => { o.cost = c[i]; o.on = true; }));
const FEE = { free: 1500, std: 99, exp: 249 }, LISTS = { size: SIZES, finish: FIN, mount: MOUNT, front: FRONT };
/* paintings: public domain, from The Met's open access collection */
const ART = [['Elephant procession', 'procession'], ['Moonlit garden', 'garden'], ['Palace at night', 'pavilion'], ['Flower gatherers', 'flowers'], ['Feeding the peacocks', 'peacocks'], ['Music for the deer', 'deer'], ['Lady with a falcon', 'falcon']].map(([n, f]) => ({ n, f }));
const SHOP = [[3, 'p', '12x18', 'gold', 'wide'], [0, 'l', '12x18', 'black', 'thin'], [2, 'p', '8x10', 'oak', 'wide'], [5, 'p', '12x18', 'walnut', 'thin'], [1, 'l', '8x10', 'gold', 'wide'], [4, 'p', '6x8', 'black', 'wide'], [6, 'p', '8x10', 'white', 'thin'], [0, 'l', '8x10', 'oak', 'wide'], [2, 'p', '12x18', 'gold', 'thin'], [1, 'l', '12x18', 'walnut', 'wide'], [3, 'p', '8x10', 'black', 'thin'], [6, 'p', '6x8', 'walnut', 'none']].map(([a, shape, size, finish, mount], i) => ({ i, a, shape, size, finish, mount, front: 'clear' }));
const HANG = [['wide', 'p', '8x10', 'gold', 3], ['thin', 'l', '8x10', 'black', 0], ['wide', 'p', '8x10', 'oak', 2], ['thin', 'p', '8x10', 'walnut', 5], ['thin', 'l', '8x10', 'gold', 1], ['wide', 'p', '8x10', 'black', 4], ['thin', 'p', '8x10', 'oak', 6]].map(([mount, shape, size, finish, a]) => ({ mount, shape, size, finish, front: 'clear', a }));

/* ---------- the clothing range: change names, prices, colours and sizes here ---------- */
const WEAR = (() => {
  const K = [['S', 'Bust 91 cm, length 107 cm'], ['M', 'Bust 97 cm, length 108 cm'], ['L', 'Bust 102 cm, length 109 cm'], ['XL', 'Bust 109 cm, length 110 cm'], ['XXL', 'Bust 117 cm, length 111 cm']], B = [['2-3 Y', 'Chest 56 cm, height 92 to 98 cm'], ['4-5 Y', 'Chest 61 cm, height 104 to 110 cm'], ['6-7 Y', 'Chest 66 cm, height 116 to 122 cm'], ['8-9 Y', 'Chest 71 cm, height 128 to 134 cm'], ['10-11 Y', 'Chest 76 cm, height 140 to 146 cm']];
  const kid = { kid: true, sw: 5.6, chest: 7.2, waist: 7, hem: 8, len: 24, sl: 12, cuff: 2.1, nw: 2.4, nd: 1.3, folds: .55, slit: .7, yoke: false, collar: true, placket: 9, legs: 13 };
  const row = (id, n, cat, p, cost, text, colours, style) => ({ id, n, cat, p, cost, on: true, text, colours, sizes: cat === 'kurtis' ? K : B, style: cat === 'boys' ? { ...kid, ...style } : style });
  return [
    row('gulab-kurti', 'Gulab kurti', 'kurtis', 1299, 560, 'Soft cotton with a hand-block flower buti and an embroidered neck. Falls to the calf, with side slits.', [['Madder', '#9c2f2a'], ['Indigo', '#26406f'], ['Haldi', '#d99a22'], ['Leaf', '#4d6b3a']], { print: 'buti', edge: '#4a1512' }),
    row('ambi-anarkali', 'Ambi anarkali', 'kurtis', 1899, 840, 'A full flared kurti printed with paisley. Best for weddings and festival days.', [['Peacock', '#0f5b63'], ['Plum', '#6b2546'], ['Madder', '#9c2f2a']], { print: 'ambi', waist: 8, hem: 17, len: 46, folds: 1.9, slit: 1, edge: '#7a1f1b', ink: ['#f3d9a0', '#c96a2b'] }),
    row('neel-kurti', 'Neel straight kurti', 'kurtis', 1099, 470, 'Straight cut in indigo with a button placket. Easy for work and every day.', [['Indigo', '#26406f'], ['Charcoal', '#3b3936'], ['Madder', '#9c2f2a']], { print: 'dot', nd: 3, collar: true, yoke: false, placket: 13, hem: 10, folds: .7, edge: '#17294a', ink: ['#eef0ea', '#eef0ea'], zari: '#e8e2d0' }),
    row('jaal-kurti', 'Jaal kurti', 'kurtis', 1499, 650, 'A vine print that runs from shoulder to hem, on fine mulmul.', [['Ivory', '#efe4cd'], ['Rose', '#d98c86'], ['Pista', '#b7c295']], { print: 'jaal', ink: ['#b43a2e', '#48683c'], edge: '#b43a2e', nd: 6 }),
    row('leheriya-kurti', 'Leheriya kurti', 'kurtis', 1399, 610, 'Wave-striped like Rajasthani tie-dye, in a light A-line cut.', [['Haldi', '#e0a226'], ['Rani pink', '#c22c66'], ['Peacock', '#0f6f74']], { print: 'leher', hem: 13, folds: 1.3, sl: 9, cuff: 3.2, ink: ['#fff1d2', '#c4452a'], edge: '#8a2432' }),
    row('raja-kurta-set', 'Raja kurta set', 'boys', 1199, 520, 'Cotton kurta with a buttoned neck, and a matching pyjama.', [['Haldi', '#d99a22'], ['Madder', '#9c2f2a'], ['Peacock', '#0f5b63']], { print: 'buti', edge: '#7a1f1b' }),
    row('bandi-set', 'Nehru jacket set', 'boys', 1799, 790, 'A plain kurta and pyjama with a printed Nehru jacket on top.', [['Ivory', '#f0e6d2'], ['Sky', '#9db8c9'], ['Pista', '#b7c295']], { print: '', jacket: '#7a1f1b', jprint: 'buti', hem2: false, edge: '#d9c9a4' }),
    row('dhoti-set', 'Dhoti kurta set', 'boys', 1299, 560, 'Festive kurta with a ready-stitched dhoti, so no tying.', [['Rani pink', '#b52a5c'], ['Leaf', '#4d6b3a'], ['Indigo', '#26406f']], { print: 'dot', dhoti: true, legs: 12, len: 22, edge: '#d9ad4a', zari: '#7a1f1b', legc: '#f3e3b8' }),
    row('dhari-kurta', 'Dhari kurta set', 'boys', 999, 430, 'Striped handloom kurta with a pyjama. Holds up to play and washing.', [['Sky', '#7fa3bd'], ['Ivory', '#efe4cd'], ['Leaf', '#6d8a58']], { print: 'stripe', ink: ['#ffffff', '#26406f'], edge: '#26406f', zari: '#efe4cd' })];
})();

/* ---------- categories, in menu order. "link" ones have shop pages, the rest take quote requests ---------- */
const CATEGORIES = [
  { id: 'photo-frames', n: 'Photo Frames', link: 'shop', bg: '#1f5f4b' },
  { id: 'resin-art', n: 'Resin Art', bg: '#dcebe4', t: 'Poured resin pieces for the home, or made to keep something you love, such as wedding flowers.', eg: 'For example: a 12 inch wall clock in blue and gold' },
  { id: 'clothing', n: 'Clothing & Apparel', link: 'clothing', bg: '#f2b468' },
  { id: 'printing', n: 'Printing Solutions', bg: '#cfe6dc', t: 'Cards, posters, flyers, stickers and banners. Send your design, or tell us what it should say.', eg: 'For example: 200 visiting cards, matt, printed on both sides' },
  { id: 'bulk-printing', n: 'Institutional & Bulk Printing', bg: '#0d5240', t: 'Notebooks, ID cards, certificates and uniforms for schools, colleges and offices.', eg: 'For example: 600 notebooks, 100 pages, with our college crest' },
  { id: 'gifts', n: 'Personalized & Unique Gifts', bg: '#f3dcb8', t: 'A name, a photo or a message, printed on something they will use every day.', eg: 'For example: 2 photo mugs for my parents’ anniversary' },
  { id: 'decorations', n: 'Birthday & Event Decorations', bg: '#bfe0d6', t: 'Backdrops, bunting, name boards and table pieces, matched to your theme.', eg: 'For example: a jungle theme backdrop, 8 × 6 ft, for a 5th birthday' },
  { id: 'handmade', n: 'Handmade & Creative Products', bg: '#1f5f4b', t: 'Painted lamps, torans and small crafted pieces, made by hand.', eg: 'For example: 50 painted diyas as return gifts' },
  { id: 'merchandise', n: 'Corporate & Event Merchandise', bg: '#dcebe4', t: 'Bottles, T-shirts, diaries and welcome kits with your logo on them.', eg: 'For example: 80 T-shirts and bottles for a tech event' },
  { id: 'celebrations', n: 'Special Occasions & Celebration Products', bg: '#f0a03c', t: 'Wedding, housewarming and festival pieces, from favours to welcome boards.', eg: 'For example: 150 wedding favour boxes in red and gold' }];

/* ---------- prices and wording ---------- */
const by = (l, id) => l.find(x => x.id === id);
const one = o => { const z = by(SIZES, o.size); return z.p + Math.round(by(FIN, o.finish).p * z.k) + by(MOUNT, o.mount).p + by(FRONT, o.front).p; };
const setPrice = o => Math.round(one(o) * o.count * (1 - by(COUNT, o.count).off));
const words = o => { const z = by(SIZES, o.size); return `${z.a} × ${z.b} in ${o.shape === 'l' ? 'landscape' : 'portrait'}, ${by(FIN, o.finish).n.toLowerCase()} frame, ${o.mount === 'none' ? 'no' : o.mount} mount, ${by(FRONT, o.front).n.toLowerCase()}`; };
/* prices, stock and fees changed in the admin are laid over the defaults above */
const apply = c => { if (!c) return; Object.assign(FEE, c.fee); for (const k in LISTS) LISTS[k].forEach(o => Object.assign(o, c[k]?.[o.id])); COUNT.forEach(o => o.off = c.off?.[o.id] ?? o.off); WEAR.forEach(o => Object.assign(o, c.wear?.[o.id])); };
const dump = () => { const pick = l => Object.fromEntries(l.map(({ id, p, cost, on }) => [id, { p, cost, on }])), c = { wear: pick(WEAR), fee: { ...FEE }, off: Object.fromEntries(COUNT.map(o => [o.id, o.off])) }; for (const k in LISTS) c[k] = pick(LISTS[k]); return c; };
const Catalog = { SIZES, FIN, MOUNT, FRONT, COUNT, FEE, LISTS, ART, SHOP, HANG, WEAR, CATEGORIES, by, one, setPrice, words, apply, dump };
if (typeof module !== 'undefined') module.exports = Catalog; else root.Catalog = Catalog;
})(globalThis);
