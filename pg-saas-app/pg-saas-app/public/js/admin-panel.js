import { $, esc, data, apiFetch, run, renderPG, pgForm, initPanel } from './utils.js';

let selected;
async function show() {
  const pgs = await apiFetch('/api/pg');
  $('#pick').innerHTML = '<option value="">Choose a PG</option>' + pgs.map(p => `<option value="${p.id}">${esc(p.name)} (${esc(p.plan_status)})</option>`).join('');
  const open = () => {
    const pg = pgs.find(p => p.id == selected);
    $('#one').hidden = !pg;
    if (!pg) return;
    $('#details').innerHTML = `<summary>Edit ${esc(pg.name)}</summary>${pgForm(pg, true)}`;
    $('#details form').onsubmit = (e) => { e.preventDefault(); run(apiFetch('/api/pg', 'PUT', { ...data(e.target), id: pg.id }).then(show).then(() => alert('Details saved'))); };
    run(renderPG($('#manage'), pg));
  };
  $('#pick').value = selected || '';
  $('#pick').onchange = (e) => { selected = e.target.value; open(); };
  open();
}
$('#create').onsubmit = (e) => { e.preventDefault(); run(apiFetch('/api/pg', 'POST', data(e.target)).then(() => { e.target.reset(); return show(); })); };
initPanel('super_admin', () => run(show()));
