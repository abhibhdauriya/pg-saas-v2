export const $ = (s, el = document) => el.querySelector(s);
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const data = (form) => Object.fromEntries(new FormData(form));
export async function apiFetch(url, method = 'GET', body) {
  const res = await fetch(url, { method, headers: body && { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const json = await res.json().catch(() => ({}));
  if (res.status === 401 && !url.includes('/auth')) location.reload();
  if (!res.ok) throw new Error(json.error || 'Request failed');
  return json;
}
export const buildCheckinLink = (slug, room) => `${location.origin}/index.html?${new URLSearchParams({ pg: slug, ...(room && { room }) })}`;
export const getQRImageUrl = (text) => `https://api.qrserver.com/v1/create-qr-code/?size=600x600&margin=20&data=${encodeURIComponent(text)}`;
export async function downloadQR(text, name) {
  const res = await fetch(getQRImageUrl(text));
  if (!res.ok) throw new Error('QR download failed');
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(await res.blob()), download: `${name}.png` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export const run = (p) => p.catch(e => alert(e.message));

const qr = (slug, room) => `<img loading="lazy" alt="Check-in QR" src="${esc(getQRImageUrl(buildCheckinLink(slug, room)))}"><button data-qr="${esc(room || '')}">Download PNG</button>`;

// Rooms, QR codes and tenants for one PG. Used by both panels.
export async function renderPG(el, pg) {
  const [rooms, tenants] = await Promise.all([apiFetch(`/api/rooms?pg_id=${pg.id}`), apiFetch(`/api/tenants?pg_id=${pg.id}`)]);
  el.innerHTML = `<section><h2>General QR</h2>${qr(pg.slug)}</section>
  <section><h2>Rooms</h2><form><input name="room_no" placeholder="Room number" required><input name="rent" type="number" min="0" placeholder="Monthly rent (₹)"><input name="capacity" type="number" min="1" placeholder="Capacity"><button>Add room</button></form>
  ${rooms.map(r => `<div class="item"><b>Room ${esc(r.room_no)}</b>, ₹${esc(r.rent)}, ${esc(r.capacity)} bed(s)${qr(pg.slug, r.room_no)}<button data-del="${r.id}">Delete room</button></div>`).join('') || '<p>No rooms yet. Add one before sharing the QR.</p>'}</section>
  <section><h2>Tenants</h2>${tenants.map(t => `<div class="item"><b>${esc(t.name)}</b>, room ${esc(t.room_no)} (${esc(t.status)})<br>${esc(t.phone)}, ${esc(t.id_proof_type)}: ${esc(t.id_proof_number)}<br>
  ${t.status === 'pending' ? `<button data-act="approve" data-id="${t.id}">Approve</button><button data-act="reject" data-id="${t.id}">Reject</button>` : ''}
  ${t.status === 'active' ? `<a class="btn" target="_blank" rel="noopener" href="${esc(t.whatsapp)}">WhatsApp rent reminder</a><button data-act="left" data-id="${t.id}">Mark as left</button>` : ''}</div>`).join('') || '<p>No submissions yet.</p>'}</section>`;
  const redraw = () => renderPG(el, pg);
  $('form', el).onsubmit = (e) => { e.preventDefault(); run(apiFetch(`/api/rooms?pg_id=${pg.id}`, 'POST', data(e.target)).then(redraw)); };
  el.onclick = (e) => {
    const { qr: room, del, act, id } = e.target.dataset;
    if (room !== undefined) run(downloadQR(buildCheckinLink(pg.slug, room), `${pg.slug}${room ? `-room-${room}` : ''}`));
    if (del && confirm('Delete this room?')) run(apiFetch(`/api/rooms?pg_id=${pg.id}&id=${del}`, 'DELETE').then(redraw));
    if (act && (act === 'approve' || confirm('Are you sure?'))) run(apiFetch('/api/tenants', 'PATCH', { id, action: act, pg_id: pg.id }).then(redraw));
  };
}

export function pgForm(pg, admin) {
  const input = (k, label, type = 'text') => `<label>${label}<input name="${k}" type="${type}" value="${esc(pg[k])}"></label>`;
  const select = (k, label, opts) => `<label>${label}<select name="${k}">${opts.map(o => `<option ${pg[k] === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>`;
  return `<form>${input('name', 'PG name')}${input('owner_name', 'Owner name')}${input('phone', 'Contact phone', 'tel')}${input('address', 'Address')}${input('id_proof', 'Owner ID proof')}
  <label>Extra details (rules, Wi-Fi, timing)<textarea name="extra_details">${esc(pg.extra_details)}</textarea></label>${select('theme', 'Theme', ['light', 'dark', 'ocean-blue'])}
  ${admin ? select('plan_status', 'Plan status', ['trial', 'active', 'suspended']) + input('plan_expires_at', 'Plan expiry', 'date') + '<label>Reset owner password<input name="new_password" type="password" minlength="8" autocomplete="new-password"></label>' : ''}<button>Save details</button></form>`;
}

export function initPanel(role, show) {
  const start = async (s) => {
    if (s.role !== role) { await apiFetch('/api/auth', 'POST', { action: 'logout' }); throw new Error('This login is for the other panel'); }
    $('#login').hidden = true; $('#app').hidden = false;
    await show();
  };
  $('#login').onsubmit = async (e) => {
    e.preventDefault();
    try { await start(await apiFetch('/api/auth', 'POST', data(e.target))); } catch (err) { $('#msg').textContent = err.message; }
  };
  $('#logout').onclick = () => run(apiFetch('/api/auth', 'POST', { action: 'logout' }).then(() => location.reload()));
  apiFetch('/api/auth').then(start).catch(() => {});
}
