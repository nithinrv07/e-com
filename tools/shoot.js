/* Retakes the pictures in img/. Run it after changing clothes, frames or categories:
     node tools/shoot.js            all of them
     node tools/shoot.js w- cat-    only names that start with these
   It needs Playwright with Chromium. */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), want = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(), t = Date.now(), pages = 4, facts = { WIDE: {}, BOX: {} };
  const open = async () => { const p = await b.newPage(); p.on('pageerror', e => console.log('error', e.message)); await p.route('http://studio/**', r => { const f = path.join(root, new URL(r.request().url()).pathname); fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404 }); }); await p.goto('http://studio/tools/studio.html'); await p.evaluate(() => Studio.then(() => 1)); return p; };
  const all = await Promise.all(Array.from({ length: pages }, open)), list = (await all[0].evaluate(async () => (await Studio).names)).filter(n => !want.length || want.some(w => n.startsWith(w)));
  const total = list.length; await Promise.all(all.map(async p => { let n; while (n = list.shift()) { const u = await p.evaluate(async n => (await Studio).take(n), n); fs.writeFileSync(path.join(root, 'img', n + '.webp'), Buffer.from(u.split(',')[1], 'base64')); } const f = await p.evaluate(async () => { const { WIDE, BOX } = await Studio; return { WIDE, BOX }; }); Object.assign(facts.WIDE, f.WIDE); Object.assign(facts.BOX, f.BOX); }));
  await b.close(); console.log(`${total} pictures in ${Math.round((Date.now() - t) / 1000)}s`); console.log(JSON.stringify(facts));
})();
