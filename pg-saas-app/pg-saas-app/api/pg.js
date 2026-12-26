import crypto from 'node:crypto';
import { route, q, one, batch, fail, str, phone, hashPassword, requireUser, scope, blocked } from './db.js';

const FIELDS = ['name', 'owner_name', 'phone', 'address', 'id_proof', 'extra_details', 'theme'];
const PLAN = ['plan_status', 'plan_expires_at'];

export default route(async (req) => {
  if (req.method === 'GET' && req.query.slug) {
    const pg = await one('SELECT * FROM pgs WHERE slug=?', [str(req.query.slug)]);
    if (blocked(pg)) fail(404, 'This PG is not accepting check-ins');
    return { name: pg.name, address: pg.address, theme: pg.theme };
  }
  const s = await requireUser(req);
  const admin = s.role === 'super_admin';
  if (req.method === 'GET') return admin ? q('SELECT * FROM pgs ORDER BY id DESC') : q('SELECT * FROM pgs WHERE id=?', [s.pgId]);
  const b = req.body || {};
  if (req.method === 'POST') {
    if (!admin) fail(403, 'Admin only');
    const name = str(b.name) || fail(400, 'PG name required');
    const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'pg'}-${crypto.randomBytes(3).toString('hex')}`;
    const login = phone(b.phone), hash = hashPassword(b.password);
    await batch([
      { sql: 'INSERT INTO pgs(slug,name,owner_name,phone,address) VALUES(?,?,?,?,?)', args: [slug, name, str(b.owner_name), login, str(b.address, 500)] },
      { sql: "INSERT INTO users(pg_id,role,phone,password_hash) VALUES((SELECT id FROM pgs WHERE slug=?),'owner',?,?)", args: [slug, login, hash] }
    ]);
    return { slug };
  }
  if (req.method === 'PUT') {
    const id = scope(s, b.id);
    const keys = (admin ? [...FIELDS, ...PLAN] : FIELDS).filter(k => k in b);
    if ('name' in b && !str(b.name)) fail(400, 'PG name required');
    if ('theme' in b && !['light', 'dark', 'ocean-blue'].includes(b.theme)) fail(400, 'Invalid theme');
    if (keys.length) await q(`UPDATE pgs SET ${keys.map(k => `${k}=?`)} WHERE id=?`, [...keys.map(k => str(b[k], 1000) || null), id]);
    if (admin && b.new_password) await q("UPDATE users SET password_hash=?, failed_attempts=0, locked_until=NULL WHERE pg_id=? AND role='owner'", [hashPassword(b.new_password), id]);
    return;
  }
  fail(405, 'Method not allowed');
});
