<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Super Admin — PG SaaS v2</title>
  <link rel="stylesheet" href="/css/style.css" />
</head>
<body>
  <div class="orb orb-1"></div>
  <div class="orb orb-2"></div>

  <div class="container">
    <!-- Topbar -->
    <div class="topbar">
      <div class="brand">
        <span>🏢 PG SaaS Super Admin</span>
        <span class="badge">v2.0 3D</span>
      </div>
      <div class="top-actions">
        <select id="themeSelect" style="width:auto;" onchange="changeTheme(this.value)">
          <option value="dark">🌌 Cyber Dark</option>
          <option value="ocean-blue">🌊 Ocean Blue</option>
          <option value="theme-emerald">🌿 Emerald Glass</option>
          <option value="theme-sunset">🌆 Sunset Gold</option>
        </select>
        <button class="btn btn-accent" onclick="openInviteModal()">✨ Invite Owner</button>
        <button class="btn btn-danger" onclick="logout()">Log out</button>
      </div>
    </div>

    <!-- Stats -->
    <div class="stats-grid">
      <div class="card">
        <div class="stat-label">Active PGs</div>
        <div class="stat-value" id="statPgs">0</div>
      </div>
      <div class="card">
        <div class="stat-label">Broadcasts Sent</div>
        <div class="stat-value" id="statBc">0</div>
      </div>
      <div class="card">
        <div class="stat-label">Connect Mode</div>
        <div class="stat-value" style="font-size:1.25rem;">WhatsApp + QR</div>
      </div>
    </div>

    <!-- Navigation Tabs -->
    <div class="tabs">
      <button class="tab-btn active" onclick="showTab('pgs', this)">🏠 PGs & Details</button>
      <button class="tab-btn" onclick="showTab('broadcast', this)">📢 Broadcast to Owners</button>
      <button class="tab-btn" onclick="showTab('payments', this)">💳 My UPI / Bank QR</button>
    </div>

    <!-- TAB 1: PGs Management -->
    <div id="tab-pgs">
      <div class="grid">
        <!-- Create PG Form -->
        <div class="card">
          <h3>➕ Create New PG</h3>
          <label>PG Name *</label>
          <input id="pgName" placeholder="e.g. Chaudhary Charan PG" />
          <label>Owner Name</label>
          <input id="ownerName" placeholder="Owner full name" />
          <label>Owner Phone (Login & WhatsApp) *</label>
          <input id="ownerPhone" placeholder="10-digit mobile number" />
          <label>Owner Login Password *</label>
          <input id="ownerPass" type="password" placeholder="Strong password" />
          <label>Address</label>
          <input id="pgAddress" placeholder="Full street address" />
          <label>Google Map URL</label>
          <input id="mapUrl" placeholder="https://maps.google.com/..." />
          <label>Photo URLs (comma separated)</label>
          <input id="photosUrl" placeholder="https://.../front.jpg, https://.../room1.jpg" />
          <label>Video Tour URL (YouTube / Drive)</label>
          <input id="videoUrl" placeholder="https://youtube.com/..." />
          <label>Documents Folder URL</label>
          <input id="docsUrl" placeholder="https://drive.google.com/..." />
          <label>UPI ID</label>
          <input id="pgUpi" placeholder="owner@upi" />
          <button class="btn btn-primary" style="width:100%; margin-top:12px;" onclick="createPG()">Save PG Profile</button>
        </div>

        <!-- Existing PGs List -->
        <div class="card">
          <h3>📋 Active PGs</h3>
          <div id="pgList" style="margin-top:12px; display:flex; flex-direction:column; gap:12px;">
            <p style="color:var(--muted);">Loading PGs from Turso...</p>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 2: Broadcasts -->
    <div id="tab-broadcast" class="hidden">
      <div class="grid">
        <div class="card">
          <h3>📢 Broadcast to All PG Owners</h3>
          <label>Title</label>
          <input id="bcTitle" placeholder="e.g. Monthly Update / Notice" />
          <label>Message</label>
          <textarea id="bcMsg" rows="4" placeholder="Write your message for all PG owners..."></textarea>
          <div style="display:flex; gap:10px; margin-top:12px; flex-wrap:wrap;">
            <button class="btn btn-primary" onclick="sendBroadcast()">Send In-App Broadcast</button>
            <button class="btn btn-wa" onclick="sendWhatsAppBroadcast()">Share on WhatsApp</button>
          </div>
        </div>
        <div class="card">
          <h3>📜 Recent Broadcasts</h3>
          <div id="bcList" style="margin-top:12px;">
            <p style="color:var(--muted);">Loading broadcasts...</p>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 3: Super Admin UPI / Bank QR -->
    <div id="tab-payments" class="hidden">
      <div class="grid">
        <div class="card">
          <h3>💳 Super Admin UPI / Bank Details</h3>
          <label>Your UPI ID</label>
          <input id="saUpi" placeholder="yourname@okaxis" />
          <label>Bank Account Details</label>
          <textarea id="saBank" rows="3" placeholder="Bank Name, Account No, IFSC"></textarea>
          <label>Custom QR Image URL (optional)</label>
          <input id="saQr" placeholder="https://.../my-qr.png" />
          <button class="btn btn-primary" style="margin-top:12px;" onclick="saveMyPayment()">Save & Preview QR</button>
        </div>
        <div class="card" style="text-align:center;">
          <h3>Live Payment QR Preview</h3>
          <img id="qrPreview" src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=example@upi" alt="UPI QR" style="margin:14px auto; border-radius:14px; border:2px solid var(--primary); background:#fff; padding:8px;" />
          <p id="upiPreviewText" style="color:var(--muted);"></p>
        </div>
      </div>
    </div>
  </div>

  <!-- 3D Invite Modal -->
  <div id="inviteModal" class="modal-backdrop">
    <div class="modal">
      <h3>🎉 Invite PG Owner</h3>
      <p style="color:var(--muted); font-size:0.9rem; margin:8px 0 12px;">
        Send a 1-click WhatsApp invite with the owner dashboard link.
      </p>
      <label>Owner WhatsApp Number</label>
      <input id="invPhone" placeholder="e.g. 9876543210" />
      <label>Invite Message</label>
      <textarea id="invText" rows="3">Namaste! Aapka PG ab digital ho gaya hai. Yahan se login karein: https://pg-saas-v2.vercel.app/owner.html</textarea>
      <div style="display:flex; gap:10px; margin-top:16px; justify-content:flex-end;">
        <button class="btn btn-ghost" onclick="closeInviteModal()">Close</button>
        <button class="btn btn-wa" onclick="sendInviteWA()">Send via WhatsApp</button>
      </div>
    </div>
  </div>

  <div id="toast" class="toast"></div>

  <script>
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

    function showTab(name, btn) {
      document.querySelectorAll('[id^="tab-"]').forEach(el => el.classList.add('hidden'));
      document.getElementById('tab-' + name).classList.remove('hidden');
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    }

    function openInviteModal() { document.getElementById('inviteModal').classList.add('open'); }
    function closeInviteModal() { document.getElementById('inviteModal').classList.remove('open'); }

    function sendInviteWA() {
      const p = document.getElementById('invPhone').value.replace(/\D/g, '');
      const m = encodeURIComponent(document.getElementById('invText').value);
      window.open(`https://wa.me/91${p}?text=${m}`, '_blank');
      closeInviteModal();
      showToast('WhatsApp invite opened!');
    }

    function sendWhatsAppBroadcast() {
      const title = document.getElementById('bcTitle').value.trim();
      const msg = document.getElementById('bcMsg').value.trim();
      window.open(`https://wa.me/?text=${encodeURIComponent('*' + title + '*\n\n' + msg)}`, '_blank');
    }

    function saveMyPayment() {
      const upi = document.getElementById('saUpi').value.trim();
      const bank = document.getElementById('saBank').value.trim();
      const qr = document.getElementById('saQr').value.trim();
      localStorage.setItem('sa_payment', JSON.stringify({ upi, bank, qr }));
      document.getElementById('upiPreviewText').textContent = upi ? `UPI: ${upi}` : '';
      document.getElementById('qrPreview').src = qr || `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent('upi://pay?pa=' + (upi || 'example@upi'))}`;
      showToast('Payment QR & Bank details saved!');
    }

    function loadMyPayment() {
      const saved = JSON.parse(localStorage.getItem('sa_payment') || '{}');
      if (saved.upi) document.getElementById('saUpi').value = saved.upi;
      if (saved.bank) document.getElementById('saBank').value = saved.bank;
      if (saved.qr) document.getElementById('saQr').value = saved.qr;
      if (saved.upi || saved.qr) {
        document.getElementById('upiPreviewText').textContent = saved.upi ? `UPI: ${saved.upi}` : '';
        document.getElementById('qrPreview').src = saved.qr || `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent('upi://pay?pa=' + saved.upi)}`;
      }
    }

    async function loadPGs() {
      const list = document.getElementById('pgList');
      try {
        const res = await fetch('/api/pg');
        if (res.status === 401) {
          location.href = '/';
          return;
        }
        const data = await res.json();
        const pgs = Array.isArray(data) ? data : (data.pgs || []);
        document.getElementById('statPgs').textContent = pgs.length;

        if (!pgs.length) {
          list.innerHTML = '<p style="color:var(--muted);">No PGs yet. Create your first PG on the left!</p>';
          return;
        }

        list.innerHTML = pgs.map(pg => {
          const phone = (pg.phone || '').replace(/\D/g, '');
          const photos = (pg.photos || '').split(',').map(u => u.trim()).filter(Boolean);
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
              ${photos.length ? `<div class="media-strip">${photos.map(u => `<img src="${u}" alt="PG Photo" />`).join('')}</div>` : ''}
            </div>
          `;
        }).join('');
      } catch (e) {
        list.innerHTML = '<p style="color:#ef4444;">Failed to load PGs.</p>';
      }
    }

    async function createPG() {
      const payload = {
        name: document.getElementById('pgName').value.trim(),
        owner_name: document.getElementById('ownerName').value.trim(),
        phone: document.getElementById('ownerPhone').value.trim(),
        password: document.getElementById('ownerPass').value,
        address: document.getElementById('pgAddress').value.trim(),
        map_url: document.getElementById('mapUrl').value.trim(),
        photos: document.getElementById('photosUrl').value.trim(),
        video_url: document.getElementById('videoUrl').value.trim(),
        docs_url: document.getElementById('docsUrl').value.trim(),
        upi_id: document.getElementById('pgUpi').value.trim(),
      };
      if (!payload.name || !payload.phone || !payload.password) {
        return showToast('PG Name, Owner Phone & Password are required');
      }
      const res = await fetch('/api/pg', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        showToast('PG created & saved in Turso!');
        ['pgName','ownerName','ownerPhone','ownerPass','pgAddress','mapUrl','photosUrl','videoUrl','docsUrl','pgUpi'].forEach(id => document.getElementById(id).value = '');
        loadPGs();
      } else {
        showToast(data.error || 'Error creating PG');
      }
    }

    async function loadBroadcasts() {
      const list = document.getElementById('bcList');
      try {
        const res = await fetch('/api/broadcast');
        const data = await res.json();
        const items = Array.isArray(data) ? data : [];
        document.getElementById('statBc').textContent = items.length;
        if (!items.length) {
          list.innerHTML = '<p style="color:var(--muted);">No broadcasts yet.</p>';
          return;
        }
        list.innerHTML = items.map(b => `
          <div class="item">
            <strong>${b.title}</strong>
            <span class="badge" style="margin-left:6px;">${b.sender_role}</span>
            <p style="margin-top:4px; color:var(--muted); font-size:0.9rem;">${b.message}</p>
          </div>
        `).join('');
      } catch (e) {
        list.innerHTML = '<p style="color:var(--muted);">Could not load broadcasts.</p>';
      }
    }

    async function sendBroadcast() {
      const title = document.getElementById('bcTitle').value.trim();
      const message = document.getElementById('bcMsg').value.trim();
      if (!title || !message) return showToast('Enter title and message first');
      const res = await fetch('/api/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, message }),
      });
      if (res.ok) {
        showToast('Broadcast sent to PG Owners!');
        document.getElementById('bcTitle').value = '';
        document.getElementById('bcMsg').value = '';
        loadBroadcasts();
      } else {
        showToast('Error sending broadcast');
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
    loadMyPayment();
    loadPGs();
    loadBroadcasts();
  </script>
</body>
</html>
