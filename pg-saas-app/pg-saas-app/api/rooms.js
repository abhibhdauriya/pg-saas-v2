import { route, q, fail, str, requireUser, scope } from './db.js';

export default route(async (req) => {
  const s = await requireUser(req);
  const pgId = scope(s, req.query.pg_id);
  if (req.method === 'GET') return q('SELECT * FROM rooms WHERE pg_id=? ORDER BY room_no', [pgId]);
  if (req.method === 'POST') {
    const b = req.body || {};
    const room = str(b.room_no, 20) || fail(400, 'Room number required');
    await q('INSERT INTO rooms(pg_id,room_no,rent,capacity) VALUES(?,?,?,?)', [pgId, room, Math.max(0, Number(b.rent) || 0), Math.max(1, Number(b.capacity) || 1)]);
    return;
  }
  if (req.method === 'DELETE') { await q('DELETE FROM rooms WHERE id=? AND pg_id=?', [Number(req.query.id), pgId]); return; }
  fail(405, 'Method not allowed');
});
