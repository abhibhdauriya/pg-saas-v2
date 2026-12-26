import { $, data, apiFetch } from './utils.js';

const params = new URLSearchParams(location.search);
const slug = params.get('pg'), room = params.get('room'), form = $('#checkin'), msg = $('#msg');
if (room) { form.room_no.value = room; form.room_no.readOnly = true; }
apiFetch(`/api/pg?slug=${encodeURIComponent(slug || '')}`).then(pg => {
  document.documentElement.dataset.theme = pg.theme;
  $('#name').textContent = pg.name; $('#address').textContent = pg.address || '';
  form.hidden = false;
}).catch(() => { msg.textContent = 'This check-in link is not active. Ask your PG owner for the QR code.'; });
form.onsubmit = async (e) => {
  e.preventDefault();
  const btn = $('button', form); btn.disabled = true;
  try {
    await apiFetch('/api/tenants', 'POST', { ...data(form), pg: slug });
    form.hidden = true; msg.textContent = 'Details sent. Your PG owner will approve them.';
  } catch (err) { msg.textContent = err.message; btn.disabled = false; }
};
