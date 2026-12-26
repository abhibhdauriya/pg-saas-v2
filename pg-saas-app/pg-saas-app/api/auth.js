import { route, one, q, fail, phone, verifyPassword, sessionCookie, requireUser } from './db.js';

export default route(async (req, res) => {
  if (req.method === 'GET') return requireUser(req);
  if (req.method !== 'POST') fail(405, 'Method not allowed');
  if (req.body?.action === 'logout') { res.setHeader('Set-Cookie', sessionCookie(null)); return; }
  const user = await one('SELECT * FROM users WHERE phone=?', [phone(req.body?.phone)]);
  if (!user) fail(401, 'Wrong phone or password');
  const now = Date.now();
  const locked = (until) => fail(429, `Account locked. Try again in ${Math.ceil((until - now) / 60000)} minute(s).`);
  if (user.locked_until > now) locked(user.locked_until);
  // Count the attempt before checking, so parallel guesses cannot skip the limit.
  const { failed_attempts: n } = await one(`UPDATE users SET failed_attempts = CASE WHEN locked_until<=? THEN 1 ELSE failed_attempts+1 END, locked_until=NULL WHERE id=? RETURNING failed_attempts`, [now, user.id]);
  const ok = n <= 5 && verifyPassword(req.body.password, user.password_hash);
  if (!ok) {
    if (n >= 5) { await q('UPDATE users SET locked_until=? WHERE id=?', [now + 900000, user.id]); locked(now + 900000); }
    fail(401, `Wrong phone or password. ${5 - n} attempt(s) left.`);
  }
  await q('UPDATE users SET failed_attempts=0, locked_until=NULL WHERE id=?', [user.id]);
  const s = { userId: user.id, pgId: user.pg_id, role: user.role };
  res.setHeader('Set-Cookie', sessionCookie(s));
  return s;
});
