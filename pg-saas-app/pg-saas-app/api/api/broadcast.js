import { route, q, fail, str, requireUser } from './db.js';

export default route(async (req) => {
  const s = await requireUser(req);
  const admin = s.role === 'super_admin';

  if (req.method === 'GET') {
    if (admin) {
      return q('SELECT * FROM broadcasts ORDER BY id DESC LIMIT 30');
    }
    // Owner ko super_admin ke broadcasts aur apne PG ke broadcasts dikhenge
    return q(
      "SELECT * FROM broadcasts WHERE sender_role='super_admin' OR pg_id=? ORDER BY id DESC LIMIT 30",
      [s.pgId]
    );
  }

  if (req.method === 'POST') {
    const b = req.body || {};
    const title = str(b.title, 150) || fail(400, 'Title required');
    const message = str(b.message, 2000) || fail(400, 'Message required');

    const sender_role = admin ? 'super_admin' : 'owner';
    const pg_id = admin ? (b.pg_id ? Number(b.pg_id) : null) : s.pgId;

    await q(
      'INSERT INTO broadcasts (sender_role, pg_id, title, message) VALUES (?, ?, ?, ?)',
      [sender_role, pg_id, title, message]
    );
    return { ok: true };
  }

  fail(405, 'Method not allowed');
});
