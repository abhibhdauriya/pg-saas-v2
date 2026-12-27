// ===== Helpers =====
const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const t = $('toast');
  if (!t) return alert(msg);
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3200);
}

function changeTheme(val) {
  document.body.className = '';
  if (val && val.startsWith('theme-')) {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.body.classList.add(val);
  } else {
    document.documentElement.setAttribute('data-theme', val || 'dark');
  }
  localStorage.setItem('pg_theme', val || 'dark');
}

function showTab(name, btn) {
  document.querySelectorAll('[id^="tab-"]').forEach((el) => el.classList.add('hidden'));
  const target = $('tab-' + name);
  if (target) target.classList.remove('hidden');
  document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
}

// ===== Login Handler (URL mein password jaane se rokega) =====
function bindLoginForm() {
  const form = document.querySelector('form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const phoneInput = form.querySelector('input[name="phone"], input[type="tel"], #phone');
    const passInput = form.querySelector('input[name="password"], input[type="password"], #password');

    const phone = (phoneInput?.value || '').trim();
    const password = passInput?.value || '';

    if (!phone || !password) {
      return showToast('Phone aur password dono enter karo');
    }

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        location.reload();
      } else {
        showToast(data.error || 'Invalid phone or password');
      }
    } catch (err) {
      showToast('Server connection error');
    }
  });
}

// ===== Invite Modal =====
function openInviteModal() {
  $('inviteModal')?.classList.add('open');
}
function closeInviteModal() {
  $('inviteModal')?.classList.remove('open');
}
function sendInviteWA() {
  const p = ($('invPhone')?.value || '').replace(/\D/g, '');
  const m = encodeURIComponent($('invText')?.value || '');
  window.open(`https://wa.me/91${p}?text=${m}`, '_blank');
  closeInviteModal();
  showToast('WhatsApp invite opened!');
}

// ===== Super Admin UPI / Bank QR =====
function saveMyPayment() {
  const upi = ($('saUpi')?.value || '').trim();
  const bank = ($('saBank')?.value || '').trim();
  const qr = ($('saQr')?.value || '').trim();
  localStorage.setItem('sa_payment', JSON.stringify({ upi, bank, qr }));
  if ($('upiPreviewText')) $('upiPreviewText').textContent = upi ? `UPI: ${upi}` : '';
  if ($('qrPreview')) {
    $('qrPreview').src =
      qr ||
      `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
        'upi://pay?pa=' + (upi || 'example@upi')
      )}`;
  }
  showToast('Payment QR & Bank details saved!');
}

function loadMyPayment() {
  const saved = JSON.parse(localStorage.getItem('sa_payment') || '{}');
  if (saved.upi && $('saUpi')) $('saUpi').value = saved.upi;
  if (saved.bank && $('saBank')) $('saBank').value = saved.bank;
  if (saved.qr && $('saQr')) $('saQr').value = saved.qr;
  if ((saved.upi || saved.qr) && $('qrPreview')) {
    if ($('upiPreviewText')) $('upiPreviewText').textContent = saved.upi ? `UPI: ${saved.upi}` : '';
    $('qrPreview').src =
      saved.qr ||
      `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
        'upi://pay?pa=' + saved.upi
      )}`;
  }
}

// ===== PGs API =====
async function loadPGs() {
  const list = $('pgList');
  if (!list) return;
  try {
    const res = await fetch('/api/pg');
    if (res.status === 401) return; // Login screen par ho to redirect mat karo
    const data = await res.json();
    const pgs = Array.isArray(data) ? data : data.pgs || [];
    if ($('statPgs')) $('statPgs').textContent = pgs.length;

    if (!pgs.length) {
      list.innerHTML = '<p style="color:var(--muted);">No PGs yet. Create your first PG on the left!</p>';
      return;
    }

    list.innerHTML = pgs
      .map((pg) => {
        const phone = (pg.phone || '').replace(/\D/g, '');
        const photos = (pg.photos || '')
          .split(',')
          .map((u) => u.trim())
          .filter(Boolean);
        return `
          <div class="item">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap;">
              <div>
                <strong style="font-size:1.05rem;">${pg.name}</strong>
                <div style="font-size:0.82rem; color:var(--muted);">Slug: ${pg.slug} ${pg.owner_name ? '• ' + pg.owner_name : ''}</div>
                ${pg.phone ? `<div style="font-size:0.82rem; color:var(--muted);">Phone: ${pg.phone}</div>` : ''}
                ${pg.upi_id ? `<div style="font-size:0.82rem; color:var(--primary);">UPI: ${pg.upi_id}</div>` : ''}
              </div>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                ${phone ? `<a class="btn btn-wa" style="padding:6px 10px; font-size:0.8rem;" target="_blank" href="https://wa.me/91${phone}">WhatsApp</a>` : ''}
                ${pg.map_url ? `<a class="btn btn-accent" style="padding:6px 10px; font-size:0.8rem;" target="_blank" href="${pg.map_url}">🗺 Map</a>` : ''}
                ${pg.video_url ? `<a class="btn btn-ghost" style="padding:6px 10px; font-size:0.8rem;" target="_blank" href="${pg.video_url}">🎬 Video</a>` : ''}
                ${pg.docs_url ? `<a class="btn btn-ghost" style="padding:6px 10px; font-size:0.8rem;" target="_blank" href="${pg.docs_url}">📄 Docs</a>` : ''}
              </div>
            </div>
            ${photos.length ? `<div class="media-strip">${photos.map((u) => `<img src="${u}" alt="PG Photo" />`).join('')}</div>` : ''}
          </div>
        `;
      })
      .join('');
  } catch (e) {
    list.innerHTML = '<p style="color:#ef4444;">Failed to load PGs.</p>';
  }
}

async function createPG() {
  const payload = {
    name: ($('pgName')?.value || '').trim(),
    owner_name: ($('ownerName')?.value || '').trim(),
    phone: ($('ownerPhone')?.value || '').trim(),
    password: $('ownerPass')?.value || '',
    address: ($('pgAddress')?.value || '').trim(),
    map_url: ($('mapUrl')?.value || '').trim(),
    photos: ($('photosUrl')?.value || '').trim(),
    video_url: ($('videoUrl')?.value || '').trim(),
    docs_url: ($('docsUrl')?.value || '').trim(),
    upi_id: ($('pgUpi')?.value || '').trim(),
  };

  if (!payload.name || !payload.phone || !payload.password) {
    return showToast('PG Name, Owner Phone & Password are required');
  }

  const res = await fetch('/api/pg', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (res.ok) {
    showToast('PG created & saved in Turso!');
    ['pgName', 'ownerName', 'ownerPhone', 'ownerPass', 'pgAddress', 'mapUrl', 'photosUrl', 'videoUrl', 'docsUrl', 'pgUpi'].forEach((id) => {
      if ($(id)) $(id).value = '';
    });
    loadPGs();
  } else {
    showToast(data.error || 'Error creating PG');
  }
}

// ===== Broadcasts API =====
async function loadBroadcasts() {
  const list = $('bcList');
  if (!list) return;
  try {
    const res = await fetch('/api/broadcast');
    if (res.status === 401) return;
    const data = await res.json();
    const items = Array.isArray(data) ? data : [];
    if ($('statBc')) $('statBc').textContent = items.length;
    if (!items.length) {
      list.innerHTML = '<p style="color:var(--muted);">No broadcasts yet.</p>';
      return;
    }
    list.innerHTML = items
      .map(
        (b) => `
        <div class="item">
          <strong>${b.title}</strong>
          <span class="badge" style="margin-left:6px;">${b.sender_role}</span>
          <p style="margin-top:4px; color:var(--muted); font-size:0.9rem;">${b.message}</p>
        </div>
      `
      )
      .join('');
  } catch (e) {
    list.innerHTML = '<p style="color:var(--muted);">Could not load broadcasts.</p>';
  }
}

async function sendBroadcast() {
  const title = ($('bcTitle')?.value || '').trim();
  const message = ($('bcMsg')?.value || '').trim();
  if (!title || !message) return showToast('Enter title and message first');

  const res = await fetch('/api/broadcast', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, message }),
  });
  if (res.ok) {
    showToast('Broadcast sent to PG Owners!');
    if ($('bcTitle')) $('bcTitle').value = '';
    if ($('bcMsg')) $('bcMsg').value = '';
    loadBroadcasts();
  } else {
    showToast('Error sending broadcast');
  }
}

function sendWhatsAppBroadcast() {
  const title = ($('bcTitle')?.value || '').trim();
  const msg = ($('bcMsg')?.value || '').trim();
  window.open(`https://wa.me/?text=${encodeURIComponent('*' + title + '*\n\n' + msg)}`, '_blank');
}

async function logout() {
  await fetch('/api/auth', { method: 'DELETE' }).catch(() => {});
  location.href = '/admin.html';
}

// ===== Init =====
document.addEventListener('DOMContentLoaded', () => {
  const savedTheme = localStorage.getItem('pg_theme');
  if (savedTheme) {
    if ($('themeSelect')) $('themeSelect').value = savedTheme;
    changeTheme(savedTheme);
  }
  bindLoginForm();
  loadMyPayment();
  loadPGs();
  loadBroadcasts();
});
