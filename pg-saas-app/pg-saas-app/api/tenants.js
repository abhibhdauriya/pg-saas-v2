import { route, q, one, fail, str, phone, requireUser, scope, blocked } from './db.js';

const waLink = (t) => `https://wa.me/91${t.phone}?text=${encodeURIComponent(`Hi ${t.name}, reminder: your rent${t.rent ? ` of ₹${t.rent}` : ''} for room ${t.room_no} at ${t.pg_name} is due. Please pay soon. Thank you!`)}`;

export default route(async (req) => {
  const b = req.body || {};
  if (req.method === 'POST') { // public QR form
    const pg = await one('SELECT * FROM pgs WHERE slug=?', [str(b.pg)]);
    if (blocked(pg)) fail(404, 'This PG is not accepting check-ins');
    const name = str(b.name, 80), mobile = phone(b.phone), room = str(b.room_no, 20);
    const type = str(b.id_proof_type, 30), num = str(b.id_proof_number, 30);
    if (!name || !room || !type || !num) fail(400, 'Fill all fields');
    if (!await one('SELECT id FROM rooms WHERE pg_id=? AND room_no=?', [pg.id, room])) fail(400, 'Room not found. Check the room number.');
    if (await one("SELECT id FROM tenants WHERE pg_id=? AND phone=? AND status!='left'", [pg.id, mobile])) fail(409, 'This number is already registered');
    await q('INSERT INTO tenants(pg_id,room_no,name,phone,id_proof_type,id_proof_number) VALUES(?,?,?,?,?,?)', [pg.id, room, name, mobile, type, num]);
    return;
  }
  const s = await requireUser(req);
  if (req.method === 'GET') {
    const id = s.role === 'super_admin' ? Number(req.query.pg_id) || null : s.pgId;
    const rows = await q(`SELECT t.*, p.name pg_name, r.rent FROM tenants t JOIN pgs p ON p.id=t.pg_id LEFT JOIN rooms r ON r.pg_id=t.pg_id AND r.room_no=t.room_no ${id ? 'WHERE t.pg_id=?' : ''} ORDER BY t.id DESC`, id ? [id] : []);
    return rows.map(t => ({ ...t, whatsapp: waLink(t) }));
  }
  if (req.method === 'PATCH') {
    const pgId = scope(s, b.pg_id), id = Number(b.id);
    if (b.action === 'approve') {
      const done = await q(`UPDATE tenants SET status='active' WHERE id=? AND pg_id=? AND status='pending' AND (SELECT COUNT(*) FROM tenants x WHERE x.pg_id=tenants.pg_id AND x.room_no=tenants.room_no AND x.status='active') < (SELECT capacity FROM rooms r WHERE r.pg_id=tenants.pg_id AND r.room_no=tenants.room_no) RETURNING id`, [id, pgId]);
      if (!done.length) fail(409, 'Room is full or was deleted');
    } else if (b.action === 'reject') await q("DELETE FROM tenants WHERE id=? AND pg_id=? AND status='pending'", [id, pgId]);
    else if (b.action === 'left') await q("UPDATE tenants SET status='left' WHERE id=? AND pg_id=?", [id, pgId]);
    else fail(400, 'Unknown action');
    return;
  }
  fail(405, 'Method not allowed');
});
