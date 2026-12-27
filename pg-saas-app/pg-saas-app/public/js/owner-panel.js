<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Owner Panel — PG SaaS v2</title>
  <link rel="stylesheet" href="/css/style.css" />
</head>
<body>
  <div class="orb orb-1"></div>
  <div class="orb orb-2"></div>

  <div class="container">
    <!-- Topbar -->
    <div class="topbar">
      <div class="brand">
        <span id="ownerPgTitle">🏠 PG Owner Dashboard</span>
        <span class="badge">Live 3D</span>
      </div>
      <div class="top-actions">
        <select id="themeSelect" style="width:auto;" onchange="changeTheme(this.value)">
          <option value="dark">🌌 Cyber Dark</option>
          <option value="ocean-blue">🌊 Ocean Blue</option>
          <option value="theme-emerald">🌿 Emerald Glass</option>
          <option value="theme-sunset">🌆 Sunset Gold</option>
        </select>
        <button class="btn btn-wa" onclick="openTenantInvite()">📲 Invite Tenant</button>
        <button class="btn btn-danger" onclick="logout()">Log out</button>
      </div>
    </div>

    <!-- Tabs -->
    <div class="tabs">
      <button class="tab-btn active" onclick="oTab('profile', this)">📍 PG Photos, Map & Docs</button>
      <button class="tab-btn" onclick="oTab('broadcast', this)">📢 Broadcast to Tenants</button>
      <button class="tab-btn" onclick="oTab('upi', this)">💳 My Rent UPI & QR</button>
    </div>

    <!-- TAB 1: Profile -->
    <div id="otab-profile" class="grid">
      <div class="card">
        <h3>Update PG Details</h3>
        <label>PG Name</label>
        <input id="oName" placeholder="PG Name" />
        <label>Address</label>
        <input id="oAddress" placeholder="Full address" />
        <label>Google Map Location URL</label>
        <input id="oMap" placeholder="https://maps.google.com/..." />
        <label>Room & Building Photo URLs (comma separated)</label>
        <input id="oPhotos" placeholder="https://.../room101.jpg, https://.../building.jpg" />
        <label>Walkthrough Video URL</label>
        <input id="oVideo" placeholder="https://youtube.com/..." />
        <label>Documents / Agreement Link</label>
        <input id="oDocs" placeholder="https://drive.google.com/..." />
        <button class="btn btn-primary" style="margin-top:12px;" onclick="saveOwnerProfile()">Save Details</button>
      </div>

      <div class="card">
        <h3>Quick Connect & Media Preview</h3>
        <div style="display:flex; gap:10px; margin-top:12px; flex-wrap:wrap;">
          <a id="btnMap" class="btn btn-accent" target="_blank" href="#">🗺 Open Map</a>
          <a id="btnVideo" class="btn btn-ghost" target="_blank" href="#">🎬 Watch Video</a>
          <a id="btnDocs" class="btn btn-ghost" target="_blank" href="#">📄 Documents</a>
        </div>
        <div id="oMediaStrip" class="media-strip" style="margin-top:14px;"></div>
      </div>
    </div>

    <!-- TAB 2: Broadcast to Tenants -->
    <div id="otab-broadcast" class="hidden grid">
      <div class="card">
        <h3>📢 Send Rent Reminder / Notice</h3>
        <label>Title</label>
        <input id="tBcTitle" placeholder="e.g. Monthly Rent Reminder" />
        <label>Message</label>
        <textarea id="tBcMsg" rows="4" placeholder="Namaste! Is mahine ka PG rent due hai. Kripya UPI QR se pay karein."></textarea>
        <div style="display:flex; gap:10px; margin-top:12px; flex-wrap:wrap;">
          <button class="btn btn-primary" onclick="sendTenantBroadcast()">Save Broadcast</button>
          <button class="btn btn-wa" onclick="shareTenantWA()">Send on WhatsApp</button>
        </div>
      </div>
      <div class="card">
        <h3>📜 Notices & Admin Broadcasts</h3>
        <div id="oBcList" style="margin-top:12px;">
          <p style="color:var(--muted);">Loading notices...</p>
        </div>
      </div>
    </div>

    <!-- TAB 3: UPI / Bank QR -->
    <div id="otab-upi" class="hidden grid">
      <div class="card">
        <h3>💳 Rent Collection UPI / Bank QR</h3>
        <label>Your UPI ID</label>
        <input id="oUpi" placeholder="owner@upi" />
        <label>Bank Account Details</label>
        <textarea id="oBank" rows="3" placeholder="Bank Name, Account No, IFSC"></textarea>
        <label>Custom QR Image URL (optional)</label>
        <input id="oQr" placeholder="https://.../my-qr.png" />
        <button class="btn btn-primary" style="margin-top:12px;" onclick="saveOwnerUPI()">Save & Generate QR</button>
      </div>
      <div class="card" style="text-align:center;">
        <h3>Tenant Rent QR</h3>
        <img id="oQrImg" src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=owner@upi" alt="Rent QR" style="margin:14px auto; border-radius:14px; border:2px solid var(--primary); background:#fff; padding:8px;" />
        <p id="oUpiText" style="color:var(--muted);"></p>
      </div>
    </div>
  </div>

  <!-- Tenant Invite Modal -->
  <div id="tModal" class="modal-backdrop">
    <div class="modal">
      <h3>📲 Invite New Tenant</h3>
      <label>Tenant WhatsApp Number</label>
      <input id="tPhone" placeholder="10-digit number" />
      <label>Check-in Message</label>
      <textarea id="tMsg" rows="3">Welcome! Apna room check-in aur KYC yahan se complete karein: https://pg-saas-v2.vercel.app</textarea>
      <div style="display:flex; gap:10px; margin-top:14px; justify-content:flex-end;">
        <button class="btn btn-ghost" onclick="document.getElementById('tModal').classList.remove('open')">Close</button>
        <button class="btn btn-wa" onclick="sendTenantInvite()">Send WhatsApp</button>
      </div>
    </div>
  </div>

  <div id="toast" class="toast"></div>

  <script>
    let currentPg = null;

    function showToast(msg) {
      const t = document.getElementById('toast');
      t.textContent = msg;
      t.classList.add('show');
      setTimeout(() => t.classList.remove('show'), 3200);
    }

    function changeTheme(val) {
      document.body.className = '';
      if (val.startsWith('theme-')) {
        document.documentElement.setAttribute('data-theme', 'dark');
        document.body.classList.add(val);
      } else {
        document.documentElement.setAttribute('data-theme', val);
      }
      localStorage.setItem('pg_theme', val);
    }

    function oTab(id, btn) {
      document.querySelectorAll('[id^="otab-"]').forEach(x => x.classList.add('hidden'));
      document.getElementById('otab-' + id).classList.remove('hidden');
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    }

    function openTenantInvite() { document.getElementById('tModal').classList.add('open'); }

    function sendTenantInvite() {
      const p = document.getElementById('tPhone').value.replace(/\D/g, '');
      const m = encodeURIComponent(document.getElementById('tMsg').value);
      window.open(`https://wa.me/91${p}?text=${m}`, '_blank');
      document.getElementById('tModal').classList.remove('open');
      showToast('WhatsApp invite opened!');
    }

    function shareTenantWA() {
      const title = document.getElementById('tBcTitle').value.trim();
      const msg = document.getElementById('tBcMsg').value.trim();
      window.open(`https://wa.me/?text=${encodeURIComponent((title ? '*' + title + '*\n\n' : '') + msg)}`, '_blank');
    }

    function updatePreviews(pg) {
      document.getElementById('btnMap').href = pg.map_url || '#';
      document.getElementById('btnVideo').href = pg.video_url || '#';
      document.getElementById('btnDocs').href = pg.docs_url || '#';
      const photos = (pg.photos || '').split(',').map(u => u.trim()).filter(Boolean);
      document.getElementById('oMediaStrip').innerHTML = photos.map(u => `<img src="${u}" alt="Room" />`).join('');
      const upi = pg.upi_id || '';
      document.getElementById('oUpiText').textContent = upi ? `UPI: ${upi}` : '';
      document.getElementById('oQrImg').src = pg.qr_url || `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent('upi://pay?pa=' + (upi || 'owner@upi'))}`;
    }

    async function loadOwnerPG() {
      try {
        const res = await fetch('/api/pg');
        if (res.status === 401) {
          location.href = '/';
          return;
        }
        const data = await res.json();
        const pg = Array.isArray(data) ? data[0] : data;
        if (!pg) return;
        currentPg = pg;
        document.getElementById('ownerPgTitle').textContent = `🏠 ${pg.name}`;
        document.getElementById('oName').value = pg.name || '';
        document.getElementById('oAddress').value = pg.address || '';
        document.getElementById('oMap').value = pg.map_url || '';
        document.getElementById('oPhotos').value = pg.photos || '';
        document.getElementById('oVideo').value = pg.video_url || '';
        document.getElementById('oDocs').value = pg.docs_url || '';
        document.getElementById('oUpi').value = pg.upi_id || '';
        document.getElementById('oBank').value = pg.bank_details || '';
        document.getElementById('oQr').value = pg.qr_url || '';
        updatePreviews(pg);
      } catch (e) {
        showToast('Could not load PG profile');
      }
    }

    async function saveOwnerProfile() {
      if (!currentPg) return showToast('PG not loaded yet');
      const payload = {
        id: currentPg.id,
        name: document.getElementById('oName').value.trim(),
        address: document.getElementById('oAddress').value.trim(),
        map_url: document.getElementById('oMap').value.trim(),
        photos: document.getElementById('oPhotos').value.trim(),
        video_url: document.getElementById('oVideo').value.trim(),
        docs_url: document.getElementById('oDocs').value.trim(),
      };
      const res = await fetch('/api/pg', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        currentPg = { ...currentPg, ...payload };
        updatePreviews(currentPg);
        showToast('PG details saved!');
      } else {
        showToast('Error saving details');
      }
    }

    async function saveOwnerUPI() {
      if (!currentPg) return showToast('PG not loaded yet');
      const payload = {
        id: currentPg.id,
        upi_id: document.getElementById('oUpi').value.trim(),
        bank_details: document.getElementById('oBank').value.trim(),
        qr_url: document.getElementById('oQr').value.trim(),
      };
      const res = await fetch('/api/pg', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        currentPg = { ...currentPg, ...payload };
        updatePreviews(currentPg);
        showToast('UPI & Rent QR saved!');
      } else {
        showToast('Error saving UPI details');
      }
    }

    async function loadOwnerBroadcasts() {
      const list = document.getElementById('oBcList');
      try {
        const res = await fetch('/api/broadcast');
        const data = await res.json();
        const items = Array.isArray(data) ? data : [];
        if (!items.length) {
          list.innerHTML = '<p style="color:var(--muted);">No notices yet.</p>';
          return;
        }
        list.innerHTML = items.map(b => `
          <div class="item">
            <strong>${b.title}</strong>
            <span class="badge" style="margin-left:6px;">${b.sender_role === 'super_admin' ? 'Admin Notice' : 'My Notice'}</span>
            <p style="margin-top:4px; color:var(--muted); font-size:0.9rem;">${b.message}</p>
          </div>
        `).join('');
      } catch (e) {
        list.innerHTML = '<p style="color:var(--muted);">Could not load notices.</p>';
      }
    }

    async function sendTenantBroadcast() {
      const title = document.getElementById('tBcTitle').value.trim();
      const message = document.getElementById('tBcMsg').value.trim();
      if (!title || !message) return showToast('Enter title and message');
      const res = await fetch('/api/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, message }),
      });
      if (res.ok) {
        showToast('Notice saved!');
        document.getElementById('tBcTitle').value = '';
        document.getElementById('tBcMsg').value = '';
        loadOwnerBroadcasts();
      } else {
        showToast('Error saving notice');
      }
    }

    async function logout() {
      await fetch('/api/auth', { method: 'DELETE' }).catch(() => {});
      location.href = '/';
    }

    // Init
    const savedTheme = localStorage.getItem('pg_theme');
    if (savedTheme) {
      document.getElementById('themeSelect').value = savedTheme;
      changeTheme(savedTheme);
    }
    loadOwnerPG();
    loadOwnerBroadcasts();
  </script>
</body>
</html>
