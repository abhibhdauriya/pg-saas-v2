import { createClient } from '@libsql/client';
import crypto from 'node:crypto';

let client, ready;
const db = () => client ||= createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN });
export const q = async (sql, args = []) => (await db().execute({ sql, args })).rows;
export const one = async (sql, args) => (await q(sql, args))[0];
export const batch = (list) => db().batch(list, 'write');

export function initTables() {
  return ready ||= db().batch([
    `CREATE TABLE IF NOT EXISTS pgs(id INTEGER PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, owner_name TEXT, phone TEXT, address TEXT, id_proof TEXT, extra_details TEXT, theme TEXT DEFAULT 'light', plan_status TEXT DEFAULT 'trial' CHECK(plan_status IN('active','trial','suspended')), plan_expires_at TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)`,
    `CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, pg_id INTEGER, role TEXT NOT NULL CHECK(role IN('super_admin','owner')), phone TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, failed_attempts INTEGER DEFAULT 0, locked_until INTEGER, created_at TEXT DEFAULT CURRENT_TIMESTAMP)`,
    `CREATE TABLE IF NOT EXISTS rooms(id INTEGER PRIMARY KEY, pg_id INTEGER NOT NULL, room_no TEXT NOT NULL, rent INTEGER, capacity INTEGER, UNIQUE(pg_id,room_no))`,
    `CREATE TABLE IF NOT EXISTS tenants(id INTEGER PRIMARY KEY, pg_id INTEGER NOT NULL, room_no TEXT, name TEXT NOT NULL, phone TEXT NOT NULL, id_proof_type TEXT, id_proof_number TEXT, status TEXT DEFAULT 'pending' CHECK(status IN('pending','active','left')), created_at TEXT DEFAULT CURRENT_TIMESTAMP)`
  ], 'write').catch(e => { ready = null; throw e; });
}

export class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
export const fail = (status, msg) => { throw new HttpError(status, msg); };
export const str = (v, max = 200) => String(v ?? '').trim().slice(0, max);
export const phone = (v) => { const p = str(v).replace(/\D/g, '').slice(-10); return /^[6-9]\d{9}$/.test(p) ? p : fail(400, 'Enter a valid 10-digit mobile number'); };

export function hashPassword(pw) {
  if (String(pw || '').length < 8) fail(400, 'Password must be at least 8 characters');
  const salt = crypto.randomBytes(16).toString('hex');
  return `${salt}:${crypto.scryptSync(String(pw), salt, 64).toString('hex')}`;
}
export function verifyPassword(pw, stored) {
  const [salt, hash] = stored.split(':');
  const a = Buffer.from(hash, 'hex'), b = crypto.scryptSync(String(pw), salt, 64);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

const hmac = (s) => {
  if (!process.env.SESSION_SECRET) throw new Error('SESSION_SECRET missing');
  return crypto.createHmac('sha256', process.env.SESSION_SECRET).update(s).digest('base64url');
};
export const sessionCookie = (data) => {
  const body = data && Buffer.from(JSON.stringify({ ...data, exp: Date.now() + 86400000 })).toString('base64url');
  return `session=${data ? `${body}.${hmac(body)}` : ''}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${data ? 86400 : 0}`;
};

export const blocked = (pg) => !pg || pg.plan_status === 'suspended' || (pg.plan_expires_at && pg.plan_expires_at < new Date().toISOString().slice(0, 10));

export async function requireUser(req) {
  const [body, sig] = (req.headers.cookie?.match(/(?:^|; )session=([^;]+)/)?.[1] || '').split('.');
  if (!sig) fail(401, 'Please log in');
  const good = Buffer.from(hmac(body)), got = Buffer.from(sig);
  if (good.length !== got.length || !crypto.timingSafeEqual(good, got)) fail(401, 'Please log in');
  const s = JSON.parse(Buffer.from(body, 'base64url'));
  if (s.exp < Date.now()) fail(401, 'Session expired');
  if (s.role === 'owner' && req.method !== 'GET' && blocked(await one('SELECT * FROM pgs WHERE id=?', [s.pgId]))) fail(403, 'Plan suspended or expired. Contact admin.');
  return s;
}
// Owners are always pinned to their own pg_id; only super_admin may choose one.
export const scope = (s, requested) => s.role === 'super_admin' ? Number(requested) || fail(400, 'pg_id required') : s.pgId;

export const route = (fn) => async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    await initTables();
    res.status(200).json(await fn(req, res) ?? { ok: true });
  } catch (e) {
    if (!e.status && /UNIQUE/.test(e.message)) return res.status(409).json({ error: 'Already exists (duplicate phone or room)' });
    if (!e.status) console.error(e);
    res.status(e.status || 500).json({ error: e.status ? e.message : 'Server error' });
  }
};
export default (req, res) => res.status(404).end();
