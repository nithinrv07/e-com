const { Pool } = require('pg'), fs = require('fs'), path = require('path');
const url = () => process.env.POSTGRES_URL || process.env.DATABASE_URL || '';
let pool, ready;
function open() {
  if (pool) return pool;
  const u = new URL(url()), local = ['localhost', '127.0.0.1'].includes(u.hostname);
  u.searchParams.delete('sslmode');
  /* hosted Postgres signs its own certificates. Set POSTGRES_CA to the provider's certificate to have it checked. */
  const ssl = local ? false : process.env.POSTGRES_CA ? { ca: process.env.POSTGRES_CA } : { rejectUnauthorized: false };
  pool = new Pool({ connectionString: u.toString(), ssl, max: 3, idleTimeoutMillis: 10000, connectionTimeoutMillis: 8000 });
  pool.on('error', e => console.error('database connection dropped:', e.message));
  return pool;
}
const schema = async () => {
  const c = await open().connect();
  try { await c.query('begin'); await c.query('select pg_advisory_xact_lock(7397399360)'); await c.query(fs.readFileSync(path.join(process.cwd(), 'db/schema.sql'), 'utf8')); await c.query('commit'); }
  catch (e) { await c.query('rollback').catch(() => {}); throw e; } finally { c.release(); }
};
const start = () => ready ||= schema().catch(e => { ready = null; throw e; });
const q = async (text, args) => { await start(); return (await open().query(text, args)).rows; };
const tx = async fn => { await start(); const c = await open().connect(); try { await c.query('begin'); const r = await fn(async (t, a) => (await c.query(t, a)).rows); await c.query('commit'); return r; } catch (e) { await c.query('rollback').catch(() => {}); throw e; } finally { c.release(); } };
module.exports = { on: () => !!url(), q, tx, end: () => pool?.end() };
