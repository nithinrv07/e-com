/* Two sign-ins, each a password in the project settings: the shop owner and the supplier. */
const { createHmac, scryptSync, timingSafeEqual, createHash } = require('crypto');
const PASS = { admin: () => process.env.ADMIN_PASSWORD || '', supplier: () => process.env.SUPPLIER_PASSWORD || '' }, HOURS = 12, NAME = 'lenzen_staff';
const same = (a, b) => { const h = s => createHash('sha256').update(s).digest(); return timingSafeEqual(h(a), h(b)); };
const keys = {};
/* the signing key comes from the password, so changing the password signs everyone out */
const key = role => { const p = PASS[role](); return keys[role + p] ||= scryptSync(p, 'lenzen-staff-' + role, 32); };
const sign = (role, until) => createHmac('sha256', key(role)).update(role + '.' + until).digest('hex');
const ok = role => PASS[role]().length >= 10;
const cookie = (v, age) => `${NAME}=${v}; Path=/api; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`;
module.exports = {
  ready: () => ok('admin'),
  login(pw) { const role = ['admin', 'supplier'].find(r => ok(r) && same(pw, PASS[r]())); if (!role) return null; const until = Date.now() + HOURS * 36e5; return { role, cookie: cookie(`${role}.${until}.${sign(role, until)}`, HOURS * 3600) }; },
  logout: () => cookie('', 0),
  role(req) { const m = /(?:^|;\s*)lenzen_staff=([a-z]+)\.(\d+)\.([0-9a-f]{64})/.exec(req.headers.cookie || ''); if (!m || !PASS[m[1]] || !ok(m[1]) || +m[2] < Date.now()) return null; return same(m[3], sign(m[1], m[2])) ? m[1] : null; }
};
