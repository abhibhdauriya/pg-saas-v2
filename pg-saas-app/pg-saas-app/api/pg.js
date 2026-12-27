import crypto from 'node:crypto';
import { route, q, one, batch, fail, str, phone, hashPassword, requireUser, scope, blocked } from './db.js';

const FIELDS = [
  'name',
  'owner_name',
  'phone',
  'address',
  'id_proof',
  'extra_details',
  'theme',
  'map_url',
  'upi_id',
  'bank_details',
  'qr_url',
  'photos',
  'video_url',
  'docs_url',
];
const PLAN = ['plan_status', 'plan_expires_at'];
const THEMES = ['light', 'dark', 'ocean-blue', 'cyber', 'emerald', 'sunset'];

export default route(async (req) => {
  // Public check-in view (by slug)
  if (req.method === 'GET' && req.query.slug) {
    const pg = await one('SELECT * FROM pgs WHERE slug=?', [str(req.query.slug)]);
    if (blocked(pg)) fail(404, 'This PG is not accepting check-ins');
    return {
      name: pg.name,
      address: pg.address,
      theme: pg.theme,
      map_url: pg.map_url,
      upi_id: pg.upi_id,
      bank_details: pg.bank_details,
      qr_url: pg.qr_url,
      photos: pg.photos,
      video_url: pg.video_url,
      docs_url: pg.docs_url,
    };
  }

  const s = await requireUser(req);
  const admin = s.role === 'super_admin';

  if (req.method === 'GET') {
    return admin
      ? q('SELECT * FROM pgs ORDER BY id DESC')
      : q('SELECT * FROM pgs WHERE id=?', [s.pgId]);
  }

  const b = req.body || {};

  if (req.method === 'POST') {
    if (!admin) fail(403, 'Admin only');
    const name = str(b.name) || fail(400, 'PG name required');
    const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'pg'}-${crypto.randomBytes(3).toString('hex')}`;
    const login = phone(b.phone);
    const hash = hashPassword(b.password);

    await batch([
      {
        sql: `INSERT INTO pgs (slug, name, owner_name, phone, address, map_url, upi_id, bank_details, qr_url, photos, video_url, docs_url)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          slug,
          name,
          str(b.owner_name),
          login,
          str(b.address, 500),
          str(b.map_url, 500) || null,
          str(b.upi_id, 150) || null,
          str(b.bank_details, 500) || null,
          str(b.qr_url, 500) || null,
          str(b.photos, 2000) || null,
          str(b.video_url, 500) || null,
          str(b.docs_url, 500) || null,
        ],
      },
      {
        sql: `INSERT INTO users (pg_id, role, phone, password_hash)
              VALUES ((SELECT id FROM pgs WHERE slug=?), 'owner', ?, ?)`,
        args: [slug, login, hash],
      },
    ]);
    return { slug };
  }

  if (req.method === 'PUT') {
    const id = scope(s, b.id);
    const keys = (admin ? [...FIELDS, ...PLAN] : FIELDS).filter((k) => k in b);

    if ('name' in b && !str(b.name)) fail(400, 'PG name required');
    if ('theme' in b && !THEMES.includes(b.theme)) fail(400, 'Invalid theme');

    if (keys.length) {
      await q(
        `UPDATE pgs SET ${keys.map((k) => `${k}=?`).join(', ')} WHERE id=?`,
        [...keys.map((k) => str(b[k], k === 'photos' ? 2000 : 1000) || null), id]
      );
    }

    if (admin && b.new_password) {
      await q(
        "UPDATE users SET password_hash=?, failed_attempts=0, locked_until=NULL WHERE pg_id=? AND role='owner'",
        [hashPassword(b.new_password), id]
      );
    }
    return { ok: true };
  }

  fail(405, 'Method not allowed');
});
