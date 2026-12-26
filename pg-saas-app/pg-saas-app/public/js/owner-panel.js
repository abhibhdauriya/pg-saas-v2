import { $, data, apiFetch, run, renderPG, pgForm, initPanel } from './utils.js';

async function show() {
  const [pg] = await apiFetch('/api/pg');
  document.documentElement.dataset.theme = pg.theme;
  $('#details').innerHTML = `<summary>PG details</summary>${pgForm(pg)}`;
  $('#details form').onsubmit = (e) => { e.preventDefault(); run(apiFetch('/api/pg', 'PUT', data(e.target)).then(show).then(() => alert('Details saved'))); };
  await renderPG($('#manage'), pg);
}
initPanel('owner', () => run(show()));
