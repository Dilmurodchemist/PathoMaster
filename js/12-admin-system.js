/* ==========================================================================
   PathoMaster v3.0 — Phase 10.5: Branding & Logo Studio, Relax Panel Manager,
                                   Backup / Restore (Snapshots + JSON) &
                                   Credentials (Login / Password) Control
   File path: js/12-admin-system.js
   Depends on: js/12-admin-core.js (window.PM_ADMIN)
   Integrates with: PM_BRAND, PM_RELAX, PM_CONFIG, PM_DB, PM_STATE, PM_AUTH
   ========================================================================== */
(function (global) {
  'use strict';

  if (!global.PM_ADMIN) {
    console.error('[PM_ADMIN 10.5] PM_ADMIN core topilmadi! Avval js/12-admin-core.js ni ulang.');
    return;
  }

  const A = global.PM_ADMIN;
  const ui = A.ui;
  const esc = ui.escapeHtml;

  /* ==================== LOCAL UI STATE ==================== */
  let sysSubTab = 'branding';     // 'branding' | 'relax' | 'backups' | 'credentials'
  let relaxSubTab = 'breathing';  // 'breathing' | 'backgrounds' | 'sounds' | 'timers'
  let credTypeFilter = 'staff';   // 'staff' | 'students'
  let credSearch = '';
  let revealedCredIds = {};       // { id: true }
  let pendingLogoData = '';       // base64 image upload for branding
  let pendingBgData = '';         // base64 image upload for relax bg
  let pendingAudioData = '';      // base64 audio upload for relax sound

  /* ==================== PREMIUM SVG LOGO PRESETS ==================== */
  const LOGO_PRESETS = [
    {
      id: 'pm_hex_cell',
      name: 'Klinik Hujayra (Premium)',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="pmg1" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse"><stop stop-color="#2563EB"/><stop offset="0.55" stop-color="#4F46E5"/><stop offset="1" stop-color="#7C3AED"/></linearGradient></defs><rect x="4" y="4" width="56" height="56" rx="18" fill="url(#pmg1)"/><path d="M32 13L48 22.2V41.8L32 51L16 41.8V22.2L32 13Z" stroke="#FFFFFF" stroke-width="2.5" stroke-opacity="0.9"/><circle cx="32" cy="31" r="8.5" fill="#38BDF8" fill-opacity="0.28" stroke="#FFFFFF" stroke-width="2.5"/><circle cx="32" cy="31" r="3.5" fill="#FFFFFF"/><path d="M23 44.5C26 41.5 38 41.5 41 44.5" stroke="#A5F3FC" stroke-width="2.6" stroke-linecap="round"/></svg>`
    },
    {
      id: 'pm_microscope',
      name: 'Optik Mikroskop',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="pmg2" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse"><stop stop-color="#0F172A"/><stop offset="0.5" stop-color="#1D4ED8"/><stop offset="1" stop-color="#06B6D4"/></linearGradient></defs><rect x="4" y="4" width="56" height="56" rx="18" fill="url(#pmg2)"/><path d="M28 15L35 19L27 33L20 29L28 15Z" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round"/><path d="M31 27C39 27 44 33 44 41C44 45 41 48 36 48H20" stroke="#38BDF8" stroke-width="3" stroke-linecap="round"/><path d="M18 48H46" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/><circle cx="31" cy="27" r="3" fill="#FFFFFF"/></svg>`
    },
    {
      id: 'pm_dna_shield',
      name: 'Tibbiy Qalqon',
      svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="pmg3" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse"><stop stop-color="#059669"/><stop offset="0.6" stop-color="#0D9488"/><stop offset="1" stop-color="#2563EB"/></linearGradient></defs><rect x="4" y="4" width="56" height="56" rx="18" fill="url(#pmg3)"/><path d="M32 13L47 19V32C47 41.5 40.5 48.5 32 51.5C23.5 48.5 17 41.5 17 32V19L32 13Z" stroke="#FFFFFF" stroke-width="2.5" fill="#FFFFFF" fill-opacity="0.12"/><path d="M32 23V41M23 32H41" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/></svg>`
    }
  ];

  /* ==================== HELPERS & SYNC ==================== */
  function ensureSystemStore(store) {
    let dirty = false;
    if (!store.relaxConfig) {
      store.relaxConfig = {
        breathingPatterns: [
          { id: 'br_444', name: '4-4-4 Kvadrat nafas', inhale: 4, hold: 4, exhale: 4, tip: 'Nafas oling, 4 soniya ushlab turing va sekin chiqaring.' },
          { id: 'br_478', name: '4-7-8 Chuqur tinchlanish', inhale: 4, hold: 7, exhale: 8, tip: 'Imtihondan oldingi hayajonni tushirish uchun ideal.' }
        ],
        backgrounds: [
          { id: 'bg_forest', name: 'Sokin o‘rmon', css: 'linear-gradient(160deg, #064E3B 0%, #0F766E 50%, #042F2E 100%)', imgUrl: '' },
          { id: 'bg_ocean', name: 'Tungi dengiz', css: 'linear-gradient(160deg, #0C4A6E 0%, #1E3A8A 55%, #0F172A 100%)', imgUrl: '' },
          { id: 'bg_aurora', name: 'Shimoliy yog‘du', css: 'linear-gradient(160deg, #312E81 0%, #6D28D9 55%, #0F172A 100%)', imgUrl: '' }
        ],
        sounds: [
          { id: 'snd_rain', name: 'Mayin yomg‘ir', url: '', durationMin: 5, active: true },
          { id: 'snd_piano', name: 'Sokin fortepiano', url: '', durationMin: 10, active: true },
          { id: 'snd_wave', name: 'Dengiz shovqini', url: '', durationMin: 5, active: true }
        ],
        timers: [1, 2, 5, 10],
        showTipsDefault: true
      };
      dirty = true;
    }
    if (!Array.isArray(store.relaxConfig.breathingPatterns)) store.relaxConfig.breathingPatterns = [];
    if (!Array.isArray(store.relaxConfig.backgrounds)) store.relaxConfig.backgrounds = [];
    if (!Array.isArray(store.relaxConfig.sounds)) store.relaxConfig.sounds = [];
    if (!Array.isArray(store.relaxConfig.timers)) store.relaxConfig.timers = [1, 2, 5, 10];
    if (dirty) A.saveStore(false);
    return store;
  }

  function syncRelaxToApp(store) {
    const cfg = ensureSystemStore(store).relaxConfig;
    if (global.PM_RELAX) {
      if (typeof global.PM_RELAX.setConfig === 'function') {
        try { global.PM_RELAX.setConfig(cfg); } catch (e) {}
      } else if (typeof global.PM_RELAX.updateConfig === 'function') {
        try { global.PM_RELAX.updateConfig(cfg); } catch (e) {}
      } else {
        global.PM_RELAX.config = cfg;
      }
    }
    A.emitEvent('pm:relaxConfigChanged', { relaxConfig: cfg });
  }

  function copyCredText(txt, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => ui.toast(`📋 ${label} nusxalandi!`)).catch(() => ui.toast(txt));
    } else {
      ui.toast(`📋 ${label}: ${txt}`);
    }
  }

  function generateStrongPassword(prefix) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let out = (prefix || 'pm') + '@';
    for (let i = 0; i < 6; i++) {
      out += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return out;
  }

  function getBrandPreviewHtml(uni) {
    if (uni.logoUrl) {
      return `<img src="${esc(uni.logoUrl)}" alt="Logo" style="width:64px; height:64px; border-radius:16px; object-fit:contain; background:var(--pma-soft); border:1px solid var(--pma-border); padding:4px;">`;
    }
    if (uni.logoSvg && uni.logoSvg.trim().startsWith('<svg')) {
      return `<div style="width:64px; height:64px; flex-shrink:0;">${uni.logoSvg}</div>`;
    }
    return `<div style="width:64px; height:64px; flex-shrink:0;">${LOGO_PRESETS[0].svg}</div>`;
  }

  /* ==================== REGISTER SYSTEM SECTION ==================== */
  A.registerSection({
    id: 'system',
    order: 40,
    group: 'Tizim va Xavfsizlik',
    icon: '⚙️',
    label: 'Brending, Dam olish & Zaxira',
    perms: ['manage_branding', 'manage_relax_panel', 'manage_backups', 'manage_credentials'],
    render: function (host, store, actor) {
      ensureSystemStore(store);

      const canBrand = A.hasPerm('manage_branding', actor);
      const canRelax = A.hasPerm('manage_relax_panel', actor);
      const canBackup = A.hasPerm('manage_backups', actor);
      const canCreds = A.hasPerm('manage_credentials', actor);

      const tabs = [];
      if (canBrand) tabs.push({ id: 'branding', label: '🎨 Logo va Brending' });
      if (canRelax) tabs.push({ id: 'relax', label: '🫁 Dam olish paneli' });
      if (canBackup) tabs.push({ id: 'backups', label: `💾 Zaxira (${(store.snapshots || []).length})` });
      if (canCreds) tabs.push({ id: 'credentials', label: '🔐 Login va Parollar' });

      if (!tabs.some(t => t.id === sysSubTab)) {
        sysSubTab = tabs[0] ? tabs[0].id : 'branding';
      }

      const tabBar = `
        <div class="pma-toolbar" style="margin-bottom:14px;">
          ${tabs.map(t => `
            <button type="button" class="pma-btn ${sysSubTab === t.id ? 'primary' : 'ghost'}"
                    onclick="PM_ADMIN.sys.setSubTab('${t.id}')">${t.label}</button>
          `).join('')}
        </div>
      `;

      let body = '';
      if (sysSubTab === 'relax' && canRelax) body = renderRelaxManager(store);
      else if (sysSubTab === 'backups' && canBackup) body = renderBackupsManager(store);
      else if (sysSubTab === 'credentials' && canCreds) body = renderCredentialsManager(store, actor);
      else body = renderBrandingManager(store);

      host.innerHTML = tabBar + body;
    }
  });

  /* ==================== 1. LOGO & BRANDING STUDIO ==================== */
  function renderBrandingManager(store) {
    const uni = A.getActiveUniversity();
    if (!uni) return `<div class="pma-card"><div class="pma-empty">Faol universitet topilmadi.</div></div>`;

    const presetsHtml = LOGO_PRESETS.map(p => `
      <div class="pma-list-item" style="cursor:pointer;" onclick="PM_ADMIN.sys.applyLogoPreset('${p.id}')">
        <div style="width:44px; height:44px; flex-shrink:0;">${p.svg}</div>
        <div class="pma-list-meta">
          <b>${esc(p.name)}</b>
          <small>Premium vektor SVG logo — bir bosishda qo‘llash</small>
        </div>
        <span class="pma-btn sm ghost">Tanlash</span>
      </div>
    `).join('');

    return `
      <div class="pma-grid-2">
        <div class="pma-card">
          <div class="pma-card-head">
            <h4>🎨 Universitet Brendingi va Ranglari</h4>
          </div>

          <div class="pma-list-item" style="margin-bottom:14px; background:var(--pma-card);">
            ${getBrandPreviewHtml(uni)}
            <div class="pma-list-meta">
              <b style="font-size:15px;">${esc(uni.name)}</b>
              <small>${esc(uni.department)} • ${esc(uni.shortName)}</small>
            </div>
          </div>

          <div class="pma-field">
            <label>Universitet to‘liq nomi</label>
            <input type="text" id="pma-br-name" class="pma-input" value="${esc(uni.name)}">
          </div>
          <div class="pma-grid-2">
            <div class="pma-field">
              <label>Qisqa nomi</label>
              <input type="text" id="pma-br-short" class="pma-input" value="${esc(uni.shortName)}">
            </div>
            <div class="pma-field">
              <label>Kafedra nomi</label>
              <input type="text" id="pma-br-dept" class="pma-input" value="${esc(uni.department)}">
            </div>
          </div>
          <div class="pma-grid-2">
            <div class="pma-field">
              <label>Asosiy rang (--primary)</label>
              <input type="color" id="pma-br-c1" class="pma-input" style="height:42px; padding:4px;" value="${esc(uni.primaryColor || '#2563EB')}">
            </div>
            <div class="pma-field">
              <label>Aksent rang (--accent)</label>
              <input type="color" id="pma-br-c2" class="pma-input" style="height:42px; padding:4px;" value="${esc(uni.accentColor || '#7C3AED')}">
            </div>
          </div>

          <button type="button" class="pma-btn primary block" onclick="PM_ADMIN.sys.saveBranding()">
            💾 Brendingni saqlash va butun ilovada yangilash
          </button>
        </div>

        <div class="pma-card">
          <div class="pma-card-head">
            <h4>🖼️ Logo almashtirish (SVG / Rasm)</h4>
            ${uni.logoUrl || uni.logoSvg
              ? `<button type="button" class="pma-btn sm danger" onclick="PM_ADMIN.sys.resetLogo()">↺ Standart</button>`
              : ''}
          </div>

          <div class="pma-field">
            <label>Rasm yoki SVG fayl yuklash (PNG, JPG, WEBP, SVG)</label>
            <input type="file" class="pma-input" accept="image/*,.svg" onchange="PM_ADMIN.sys.onLogoFilePicked(event)">
          </div>

          <div class="pma-field">
            <label>Yoki tayyor SVG kodi (&lt;svg ...&gt;)</label>
            <textarea id="pma-br-svg" class="pma-textarea" style="font-family:monospace; font-size:11.5px;" placeholder="<svg viewBox='0 0 64 64'>...</svg>">${esc(uni.logoSvg || '')}</textarea>
          </div>

          <div style="font-size:12px; font-weight:800; color:var(--pma-muted); margin:10px 0 8px;">✨ Tayyor Premium Logo andozalari:</div>
          ${presetsHtml}
        </div>
      </div>
    `;
  }

  /* ==================== 2. RELAX PANEL (PM_RELAX) FULL MANAGER ==================== */
  function renderRelaxManager(store) {
    const cfg = store.relaxConfig;
    const subTabs = [
      { id: 'breathing', label: `🫁 Nafas sxemalari (${cfg.breathingPatterns.length})` },
      { id: 'backgrounds', label: `🌄 Orqa fonlar (${cfg.backgrounds.length})` },
      { id: 'sounds', label: `🎵 Musiqa va Ovozlar (${cfg.sounds.length})` },
      { id: 'timers', label: `⏱️ Taymer va Tavsiyalar` }
    ];

    let inner = '';
    if (relaxSubTab === 'backgrounds') {
      inner = `
        <div class="pma-card-head">
          <h4>🌄 Dam olish orqa fonlari (Gradient / Rasm)</h4>
          <button type="button" class="pma-btn sm primary" onclick="PM_ADMIN.sys.openBgModal(-1)">➕ Fon qo‘shish</button>
        </div>
        <div class="pma-grid-3">
          ${cfg.backgrounds.map((bg, idx) => `
            <div class="pma-card" style="margin:0; padding:12px; background:var(--pma-soft);">
              <div style="height:82px; border-radius:14px; margin-bottom:9px; background:${bg.imgUrl ? `url('${esc(bg.imgUrl)}') center/cover` : esc(bg.css)}; border:1px solid var(--pma-border);"></div>
              <b style="font-size:13.5px; display:block; margin-bottom:8px;">${esc(bg.name)}</b>
              <div class="pma-actions">
                <button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.sys.openBgModal(${idx})">✏️ Tahrir</button>
                ${cfg.backgrounds.length > 1 ? `<button type="button" class="pma-btn sm danger" onclick="PM_ADMIN.sys.deleteRelaxItem('backgrounds', ${idx})">🗑️</button>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      `;
    } else if (relaxSubTab === 'sounds') {
      inner = `
        <div class="pma-card-head">
          <h4>🎵 Fon musiqalari va tabiat tovushlari</h4>
          <button type="button" class="pma-btn sm primary" onclick="PM_ADMIN.sys.openSoundModal(-1)">➕ Musiqa / Ovoz qo‘shish</button>
        </div>
        ${cfg.sounds.map((s, idx) => `
          <div class="pma-list-item">
            <div class="pma-list-meta">
              <b>🎵 ${esc(s.name)}</b>
              <small>Davomiyligi: ${s.durationMin || 5} daq • Manba: ${s.url ? (s.url.startsWith('data:') ? 'Yuklangan audio fayl' : esc(s.url)) : 'Sintezlangan sokin tovush'}</small>
            </div>
            <div class="pma-actions">
              <span class="pma-status ${s.active !== false ? 'active' : 'pending'}">${s.active !== false ? 'Faol' : 'O‘chiq'}</span>
              <button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.sys.toggleSoundActive(${idx})">${s.active !== false ? 'O‘chirish' : 'Yoqish'}</button>
              <button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.sys.openSoundModal(${idx})">✏️</button>
              <button type="button" class="pma-btn sm danger" onclick="PM_ADMIN.sys.deleteRelaxItem('sounds', ${idx})">🗑️</button>
            </div>
          </div>
        `).join('') || `<div class="pma-empty">Musiqalar qo‘shilmagan.</div>`}
      `;
    } else if (relaxSubTab === 'timers') {
      inner = `
        <div class="pma-card-head">
          <h4>⏱️ Taymer variantlari va Umumiy sozlamalar</h4>
        </div>
        <div class="pma-field">
          <label>Taymer daqiqalari (vergul bilan ajratilgan raqamlar)</label>
          <input type="text" id="pma-rx-timers" class="pma-input" value="${esc((cfg.timers || [1, 2, 5, 10]).join(', '))}" placeholder="1, 2, 5, 10, 15">
        </div>
        <label class="pma-perm-item" style="margin-bottom:14px;">
          <div>
            <b style="font-size:13px;">💬 Nafas olish tavsiya matnlarini standart yoqib qo‘yish</b>
            <small style="display:block; color:var(--pma-muted);">Talaba o‘zi ham istasa o‘chirib-yoqishi mumkin.</small>
          </div>
          <input type="checkbox" id="pma-rx-tips" ${cfg.showTipsDefault !== false ? 'checked' : ''}>
        </label>
        <button type="button" class="pma-btn primary" onclick="PM_ADMIN.sys.saveRelaxTimers()">💾 Sozlamalarni saqlash</button>
      `;
    } else {
      inner = `
        <div class="pma-card-head">
          <h4>🫁 3D O‘pka Nafas Sxemalari va Tavsiya Matnlari</h4>
          <button type="button" class="pma-btn sm primary" onclick="PM_ADMIN.sys.openBreathModal(-1)">➕ Nafas sxemasi</button>
        </div>
        ${cfg.breathingPatterns.map((b, idx) => `
          <div class="pma-list-item">
            <div class="pma-list-meta">
              <b>🫁 ${esc(b.name)}</b>
              <small>Olish: <b>${b.inhale}s</b> → Ushlab turish: <b>${b.hold}s</b> → Chiqarish: <b>${b.exhale}s</b></small>
              <small>💬 Tavsiya: ${esc(b.tip || '—')}</small>
            </div>
            <div class="pma-actions">
              <button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.sys.openBreathModal(${idx})">✏️</button>
              ${cfg.breathingPatterns.length > 1 ? `<button type="button" class="pma-btn sm danger" onclick="PM_ADMIN.sys.deleteRelaxItem('breathingPatterns', ${idx})">🗑️</button>` : ''}
            </div>
          </div>
        `).join('') || `<div class="pma-empty">Nafas sxemalari yo‘q.</div>`}
      `;
    }

    return `
      <div class="pma-card">
        <div class="pma-card-head">
          <div>
            <h3>🫁 Dam Olish Paneli (PM_RELAX) To‘liq Boshqaruvi</h3>
            <div class="pma-card-sub">Kuchaytirilgan Admin 3D o‘pka nafas rejimlari, orqa fonlar, musiqalar va tavsiya matnlarini to‘liq tahrirlaydi.</div>
          </div>
          <button type="button" class="pma-btn sm success" onclick="PM_ADMIN.sys.previewRelaxPanel()">👁️ Dam olishni sinash</button>
        </div>

        <div class="pma-toolbar">
          ${subTabs.map(t => `
            <button type="button" class="pma-btn sm ${relaxSubTab === t.id ? 'primary' : 'ghost'}"
                    onclick="PM_ADMIN.sys.setRelaxSubTab('${t.id}')">${t.label}</button>
          `).join('')}
        </div>

        ${inner}
      </div>
    `;
  }

  /* ==================== 3. BACKUP / RESTORE & CLOUD SYNC ==================== */
  function renderBackupsManager(store) {
    const snaps = store.snapshots || [];
    const sbConnected = !!(global.PM_DB && (global.PM_DB.client || global.PM_DB.isOnline));

    const snapRows = snaps.map(sn => `
      <div class="pma-list-item">
        <div class="pma-list-meta">
          <b>💾 ${esc(sn.reason || 'Avtomatik zaxira')}</b>
          <small>Sana: ${ui.formatDate(sn.at)} • Muallif: ${esc(sn.by || 'Admin')} (${A.ROLES_META[sn.role]?.short || sn.role})</small>
        </div>
        <div class="pma-actions">
          <button type="button" class="pma-btn sm primary" onclick="PM_ADMIN.sys.confirmRestore('${sn.id}')">↺ Shu holatga qaytarish</button>
          <button type="button" class="pma-btn sm danger" onclick="PM_ADMIN.sys.deleteSnapshot('${sn.id}')">🗑️</button>
        </div>
      </div>
    `).join('');

    return `
      <div class="pma-grid-2">
        <div class="pma-card">
          <div class="pma-card-head">
            <h4>💾 Zaxira Nusxa (Snapshot & JSON)</h4>
            <span class="pma-status ${sbConnected ? 'approved' : 'pending'}">
              ${sbConnected ? '☁️ Supabase ulangan' : '🟡 Oflayn localStorage'}
            </span>
          </div>
          <p style="font-size:12.5px; color:var(--pma-muted); line-height:1.5; margin-bottom:14px;">
            Har bir muhim admin va o‘qituvchi o‘zgarishidan oldin tizim avtomatik zaxira oladi. Xato ketganda istalgan sanadagi holatni bir bosishda tiklashingiz mumkin.
          </p>
          <div class="pma-actions" style="margin-bottom:12px;">
            <button type="button" class="pma-btn primary" onclick="PM_ADMIN.sys.takeManualSnapshot()">📸 Hozirgi holatni zaxiralash</button>
            <button type="button" class="pma-btn success" onclick="PM_ADMIN.sys.exportJsonBackup()">⬇️ JSON Eksport</button>
            <label class="pma-btn ghost" style="cursor:pointer;">
              ⬆️ JSON Import
              <input type="file" accept=".json,application/json" style="display:none;" onchange="PM_ADMIN.sys.importJsonBackup(event)">
            </label>
          </div>
          <button type="button" class="pma-btn ghost block" onclick="PM_ADMIN.sys.syncCloudNow()">🔄 Supabase (PM_DB) bilan qo‘lda sinxronlash</button>
        </div>

        <div class="pma-card">
          <div class="pma-card-head">
            <h4>📊 Saqlangan ma’lumotlar hajmi</h4>
          </div>
          <div class="pma-list-item"><span>🏛️ Universitetlar / Fakultetlar</span><b>${(store.universities || []).length} / ${(store.faculties || []).length}</b></div>
          <div class="pma-list-item"><span>👥 Xodimlar / Talabalar</span><b>${(store.staff || []).length} / ${(store.students || []).length}</b></div>
          <div class="pma-list-item"><span>💳 PRO arizalar / Guruh so‘rovlari</span><b>${(store.proRequests || []).length} / ${(store.groupRequests || []).length}</b></div>
          <div class="pma-list-item"><span>💾 Zaxira snapshotlar (maks. 25)</span><b>${snaps.length} ta</b></div>
        </div>
      </div>

      <div class="pma-card">
        <div class="pma-card-head">
          <h4>🕒 Zaxira tarixi (Snapshotlar)</h4>
        </div>
        ${snapRows || `<div class="pma-empty">Hozircha snapshotlar yo‘q. Yuqoridagi «Hozirgi holatni zaxiralash» tugmasini bosing.</div>`}
      </div>
    `;
  }

  /* ==================== 4. LOGIN & PASSWORD CREDENTIALS CONTROL ==================== */
  function renderCredentialsManager(store, actor) {
    if (!A.hasPerm('manage_credentials', actor)) {
      return `<div class="pma-card"><div class="pma-empty">🔒 Login va parollarni faqat Kuchaytirilgan Admin va Super Admin nazorat qiladi.</div></div>`;
    }

    const q = credSearch.trim().toLowerCase();
    const isStaffTab = credTypeFilter === 'staff';
    const source = isStaffTab ? (store.staff || []) : (store.students || []);

    const filtered = source.filter(u => {
      if (isStaffTab && actor.role !== 'super_admin' && u.role === 'super_admin') return false;
      const hay = `${u.fullName || ''} ${u.login || ''} ${u.nick || ''} ${u.groupNum || ''}`.toLowerCase();
      return !q || hay.includes(q);
    });

    const rows = filtered.map(u => {
      const uid = u.id;
      const shown = !!revealedCredIds[uid];
      const pwd = u.password || '—';
      const masked = '•'.repeat(Math.max(6, Math.min(12, String(pwd).length)));
      const subMeta = isStaffTab
        ? ui.roleBadge(u.role)
        : `<span class="pma-status info">${esc(u.facultyName || '')} • ${esc(u.groupNum || '')}-guruh</span>`;

      return `
        <tr>
          <td>
            <b>${esc(u.fullName || u.nick)}</b>
            <div style="margin-top:3px;">${subMeta}</div>
          </td>
          <td>
            <code style="font-weight:800; font-size:12.5px;">${esc(u.login || u.nick)}</code>
          </td>
          <td>
            <code style="font-weight:800; font-size:12.5px; color:${shown ? 'var(--pma-primary)' : 'var(--pma-muted)'};">
              ${shown ? esc(pwd) : masked}
            </code>
          </td>
          <td>
            <div class="pma-actions">
              <button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.sys.toggleRevealPwd('${uid}')">${shown ? '🙈' : '👁️'}</button>
              <button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.sys.copyUserCreds('${credTypeFilter}', '${uid}')">📋</button>
              <button type="button" class="pma-btn sm primary" onclick="PM_ADMIN.sys.openResetPwdModal('${credTypeFilter}', '${uid}')">🔑 Tiklash</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    return `
      <div class="pma-card">
        <div class="pma-card-head">
          <div>
            <h3>🔐 Login va Parollar Nazorati</h3>
            <div class="pma-card-sub">Xodimlar va talabalarning kirish ma’lumotlarini ko‘rish, nusxalash va parolini yangilash.</div>
          </div>
          <div class="pma-actions">
            <button type="button" class="pma-btn sm ${isStaffTab ? 'primary' : 'ghost'}" onclick="PM_ADMIN.sys.setCredType('staff')">👥 Xodimlar (${(store.staff || []).length})</button>
            <button type="button" class="pma-btn sm ${!isStaffTab ? 'primary' : 'ghost'}" onclick="PM_ADMIN.sys.setCredType('students')">🎓 Talabalar (${(store.students || []).length})</button>
          </div>
        </div>

        <div class="pma-toolbar">
          <input type="text" class="pma-input" placeholder="Ism, login, nikneym yoki guruh bo‘yicha qidirish..." value="${esc(credSearch)}"
                 oninput="PM_ADMIN.sys.onCredSearch(this.value)">
        </div>

        <div class="pma-table-wrap">
          <table class="pma-table">
            <thead>
              <tr>
                <th>Foydalanuvchi</th>
                <th>Login</th>
                <th>Parol</th>
                <th>Amallar</th>
              </tr>
            </thead>
            <tbody>
              ${rows || `<tr><td colspan="4" style="text-align:center; padding:20px; color:var(--pma-muted);">Ma’lumot topilmadi.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  /* ==================== ACTIONS & MODALS ==================== */

  /* --- Branding Actions --- */
  function onLogoFilePicked(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (f.size > 1.5 * 1024 * 1024) {
      ui.toast('⚠️ Logo fayli 1.5 MB dan kichik bo‘lishi kerak!');
      e.target.value = '';
      return;
    }
    if (f.name.toLowerCase().endsWith('.svg') || f.type === 'image/svg+xml') {
      const r = new FileReader();
      r.onload = () => {
        const ta = document.getElementById('pma-br-svg');
        if (ta) ta.value = r.result;
        pendingLogoData = '';
        ui.toast('✅ SVG logo yuklandi! «Saqlash» tugmasini bosing.');
      };
      r.readAsText(f);
    } else {
      const r = new FileReader();
      r.onload = () => {
        pendingLogoData = r.result;
        ui.toast('✅ Rasm logo tanlandi! «Saqlash» tugmasini bosing.');
      };
      r.readAsDataURL(f);
    }
  }

  function applyLogoPreset(presetId) {
    const p = LOGO_PRESETS.find(x => x.id === presetId);
    if (!p) return;
    const uni = A.getActiveUniversity();
    if (!uni) return;
    A.createSnapshot(`Logo almashtirildi: ${p.name}`);
    uni.logoSvg = p.svg;
    uni.logoUrl = '';
    pendingLogoData = '';
    A.logAudit('Premium SVG logo qo‘llandi', p.name);
    A.saveStore();
    A.broadcastBrandAndConfig();
    A.render();
    ui.toast(`✨ «${p.name}» logosi butun ilovada yangilandi!`);
  }

  function saveBranding() {
    const uni = A.getActiveUniversity();
    if (!uni) return;
    const name = (document.getElementById('pma-br-name').value || '').trim();
    const shortName = (document.getElementById('pma-br-short').value || '').trim();
    const dept = (document.getElementById('pma-br-dept').value || '').trim();
    const c1 = document.getElementById('pma-br-c1').value || '#2563EB';
    const c2 = document.getElementById('pma-br-c2').value || '#7C3AED';
    const svgCode = (document.getElementById('pma-br-svg').value || '').trim();

    if (!name || !shortName) return ui.toast('⚠️ Universitet nomi va qisqa nomini kiriting!');

    A.createSnapshot(`Brending yangilandi: ${shortName}`);
    uni.name = name;
    uni.shortName = shortName;
    uni.department = dept || uni.department;
    uni.primaryColor = c1;
    uni.accentColor = c2;
    if (pendingLogoData) {
      uni.logoUrl = pendingLogoData;
      uni.logoSvg = '';
      pendingLogoData = '';
    } else if (svgCode) {
      uni.logoSvg = svgCode;
      uni.logoUrl = '';
    }

    A.logAudit('Universitet brendingi va logosi yangilandi', shortName);
    A.saveStore();
    A.broadcastBrandAndConfig();
    A.render();
    ui.toast('✅ Brending va ranglar darhol yangilandi!');
  }

  function resetLogo() {
    const uni = A.getActiveUniversity();
    if (!uni) return;
    uni.logoSvg = LOGO_PRESETS[0].svg;
    uni.logoUrl = '';
    pendingLogoData = '';
    A.saveStore();
    A.broadcastBrandAndConfig();
    A.render();
    ui.toast('↺ Standart PathoMaster logosi tiklandi');
  }

  /* --- Relax Panel Modals --- */
  function openBreathModal(idx) {
    const cfg = A.getStore().relaxConfig;
    const b = idx >= 0 ? cfg.breathingPatterns[idx] : null;
    ui.openModal(b ? '✏️ Nafas sxemasini tahrirlash' : '➕ Yangi nafas sxemasi', `
      <div class="pma-field">
        <label>Nomi</label>
        <input type="text" id="pma-rx-bname" class="pma-input" value="${esc(b ? b.name : '')}" placeholder="Masalan: 4-4-6 Tinchlantiruvchi">
      </div>
      <div class="pma-grid-3">
        <div class="pma-field"><label>Nafas olish (s)</label><input type="number" id="pma-rx-bin" class="pma-input" min="2" max="15" value="${b ? b.inhale : 4}"></div>
        <div class="pma-field"><label>Ushlab turish (s)</label><input type="number" id="pma-rx-bhold" class="pma-input" min="0" max="15" value="${b ? b.hold : 4}"></div>
        <div class="pma-field"><label>Chiqarish (s)</label><input type="number" id="pma-rx-bout" class="pma-input" min="2" max="15" value="${b ? b.exhale : 4}"></div>
      </div>
      <div class="pma-field">
        <label>Tavsiya matni</label>
        <textarea id="pma-rx-btip" class="pma-textarea">${esc(b ? b.tip : '')}</textarea>
      </div>
      <div class="pma-actions" style="justify-content:flex-end;">
        <button type="button" class="pma-btn ghost" onclick="PM_ADMIN.ui.closeModal()">Bekor</button>
        <button type="button" class="pma-btn primary" onclick="PM_ADMIN.sys.saveBreath(${idx})">💾 Saqlash</button>
      </div>
    `);
  }

  function saveBreath(idx) {
    const name = (document.getElementById('pma-rx-bname').value || '').trim();
    const inhale = Math.max(2, parseInt(document.getElementById('pma-rx-bin').value, 10) || 4);
    const hold = Math.max(0, parseInt(document.getElementById('pma-rx-bhold').value, 10) || 0);
    const exhale = Math.max(2, parseInt(document.getElementById('pma-rx-bout').value, 10) || 4);
    const tip = (document.getElementById('pma-rx-btip').value || '').trim();
    if (!name) return ui.toast('⚠️ Nafas sxemasi nomini kiriting!');

    const store = A.getStore();
    A.createSnapshot('Dam olish nafas sxemasi o‘zgartirildi');
    const item = { id: idx >= 0 ? store.relaxConfig.breathingPatterns[idx].id : ('br_' + Date.now().toString(36)), name, inhale, hold, exhale, tip };
    if (idx >= 0) store.relaxConfig.breathingPatterns[idx] = item;
    else store.relaxConfig.breathingPatterns.push(item);

    A.logAudit('Dam olish nafas sxemasi saqlandi', name);
    A.saveStore();
    syncRelaxToApp(store);
    ui.closeModal();
    A.render();
    ui.toast('✅ Nafas sxemasi PM_RELAX ga ulandi!');
  }

  function openBgModal(idx) {
    const cfg = A.getStore().relaxConfig;
    const bg = idx >= 0 ? cfg.backgrounds[idx] : null;
    pendingBgData = bg ? (bg.imgUrl || '') : '';
    ui.openModal(bg ? '✏️ Orqa fonni tahrirlash' : '➕ Yangi orqa fon', `
      <div class="pma-field">
        <label>Fon nomi</label>
        <input type="text" id="pma-rx-bgname" class="pma-input" value="${esc(bg ? bg.name : '')}" placeholder="Masalan: Tog‘ tongi">
      </div>
      <div class="pma-field">
        <label>CSS Gradient (rasm yuklanmasa ishlatiladi)</label>
        <input type="text" id="pma-rx-bgcss" class="pma-input" value="${esc(bg ? bg.css : 'linear-gradient(160deg, #0F172A 0%, #1E3A8A 60%, #06B6D4 100%)')}">
      </div>
      <div class="pma-field">
        <label>Yoki fon rasmi yuklash (maks. 2 MB)</label>
        <input type="file" class="pma-input" accept="image/*" onchange="PM_ADMIN.sys.onRelaxBgPicked(event)">
      </div>
      <div class="pma-actions" style="justify-content:flex-end;">
        <button type="button" class="pma-btn ghost" onclick="PM_ADMIN.ui.closeModal()">Bekor</button>
        <button type="button" class="pma-btn primary" onclick="PM_ADMIN.sys.saveBg(${idx})">💾 Saqlash</button>
      </div>
    `);
  }

  function onRelaxBgPicked(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) { ui.toast('⚠️ Rasm 2 MB dan kichik bo‘lsin!'); e.target.value = ''; return; }
    const r = new FileReader();
    r.onload = () => { pendingBgData = r.result; ui.toast('🌄 Fon rasmi yuklandi'); };
    r.readAsDataURL(f);
  }

  function saveBg(idx) {
    const name = (document.getElementById('pma-rx-bgname').value || '').trim();
    const css = (document.getElementById('pma-rx-bgcss').value || '').trim() || 'linear-gradient(160deg, #064E3B, #0F766E)';
    if (!name) return ui.toast('⚠️ Fon nomini kiriting!');

    const store = A.getStore();
    const item = { id: idx >= 0 ? store.relaxConfig.backgrounds[idx].id : ('bg_' + Date.now().toString(36)), name, css, imgUrl: pendingBgData };
    if (idx >= 0) store.relaxConfig.backgrounds[idx] = item;
    else store.relaxConfig.backgrounds.push(item);

    A.logAudit('Dam olish orqa foni saqlandi', name);
    A.saveStore();
    syncRelaxToApp(store);
    ui.closeModal();
    A.render();
    ui.toast('✅ Orqa fon saqlandi!');
  }

  function openSoundModal(idx) {
    const cfg = A.getStore().relaxConfig;
    const s = idx >= 0 ? cfg.sounds[idx] : null;
    pendingAudioData = '';
    ui.openModal(s ? '✏️ Musiqani tahrirlash' : '➕ Yangi musiqa / tabiat ovozi', `
      <div class="pma-grid-2">
        <div class="pma-field">
          <label>Nomi</label>
          <input type="text" id="pma-rx-sname" class="pma-input" value="${esc(s ? s.name : '')}" placeholder="Masalan: Yomg‘ir tovushi">
        </div>
        <div class="pma-field">
          <label>Tavsiya vaqti (daq)</label>
          <input type="number" id="pma-rx-sdur" class="pma-input" min="1" max="60" value="${s ? (s.durationMin || 5) : 5}">
        </div>
      </div>
      <div class="pma-field">
        <label>Audio URL (MP3/OGG havola)</label>
        <input type="text" id="pma-rx-surl" class="pma-input" value="${esc(s && !String(s.url || '').startsWith('data:') ? s.url : '')}" placeholder="https://... (ixtiyoriy)">
      </div>
      <div class="pma-field">
        <label>Yoki qisqa audio fayl yuklash (maks. 2.5 MB)</label>
        <input type="file" class="pma-input" accept="audio/*" onchange="PM_ADMIN.sys.onRelaxAudioPicked(event)">
      </div>
      <div class="pma-actions" style="justify-content:flex-end;">
        <button type="button" class="pma-btn ghost" onclick="PM_ADMIN.ui.closeModal()">Bekor</button>
        <button type="button" class="pma-btn primary" onclick="PM_ADMIN.sys.saveSound(${idx})">💾 Saqlash</button>
      </div>
    `);
  }

  function onRelaxAudioPicked(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (f.size > 2.5 * 1024 * 1024) { ui.toast('⚠️ Audio 2.5 MB dan kichik bo‘lsin!'); e.target.value = ''; return; }
    const r = new FileReader();
    r.onload = () => { pendingAudioData = r.result; ui.toast('🎵 Audio fayl yuklandi'); };
    r.readAsDataURL(f);
  }

  function saveSound(idx) {
    const name = (document.getElementById('pma-rx-sname').value || '').trim();
    const durationMin = parseInt(document.getElementById('pma-rx-sdur').value, 10) || 5;
    const urlInp = (document.getElementById('pma-rx-surl').value || '').trim();
    if (!name) return ui.toast('⚠️ Musiqa nomini kiriting!');

    const store = A.getStore();
    const prev = idx >= 0 ? store.relaxConfig.sounds[idx] : null;
    const finalUrl = pendingAudioData || urlInp || (prev ? prev.url : '');
    const item = { id: prev ? prev.id : ('snd_' + Date.now().toString(36)), name, durationMin, url: finalUrl, active: prev ? prev.active !== false : true };

    if (idx >= 0) store.relaxConfig.sounds[idx] = item;
    else store.relaxConfig.sounds.push(item);

    A.logAudit('Dam olish musiqasi saqlandi', name);
    A.saveStore();
    syncRelaxToApp(store);
    ui.closeModal();
    A.render();
    ui.toast('🎵 Musiqa ro‘yxati yangilandi!');
  }

  function toggleSoundActive(idx) {
    const store = A.getStore();
    const s = store.relaxConfig.sounds[idx];
    if (!s) return;
    s.active = s.active === false ? true : false;
    A.saveStore();
    syncRelaxToApp(store);
    A.render();
  }

  function deleteRelaxItem(listKey, idx) {
    const store = A.getStore();
    if (!Array.isArray(store.relaxConfig[listKey])) return;
    A.createSnapshot(`Dam olish elementi o‘chirildi (${listKey})`);
    store.relaxConfig[listKey].splice(idx, 1);
    A.saveStore();
    syncRelaxToApp(store);
    A.render();
    ui.toast('🗑️ Element o‘chirildi');
  }

  function saveRelaxTimers() {
    const raw = (document.getElementById('pma-rx-timers').value || '').trim();
    const nums = raw.split(',').map(x => parseInt(x.trim(), 10)).filter(n => !isNaN(n) && n > 0 && n <= 60);
    if (!nums.length) return ui.toast('⚠️ Kamida bitta to‘g‘ri daqiqa kiriting (masalan: 1, 2, 5, 10)');
    const store = A.getStore();
    store.relaxConfig.timers = Array.from(new Set(nums)).sort((a, b) => a - b);
    store.relaxConfig.showTipsDefault = !!document.getElementById('pma-rx-tips').checked;
    A.logAudit('Dam olish taymerlari yangilandi', store.relaxConfig.timers.join(', ') + ' daq');
    A.saveStore();
    syncRelaxToApp(store);
    ui.toast('✅ Taymer va tavsiya sozlamalari saqlandi!');
  }

  function previewRelaxPanel() {
    syncRelaxToApp(A.getStore());
    A.close();
    if (global.PM_RELAX && typeof global.PM_RELAX.open === 'function') {
      global.PM_RELAX.open();
    } else {
      A.emitEvent('pm:openModule', { module: 'relax' });
    }
  }

  /* --- Backup / Restore Actions --- */
  function takeManualSnapshot() {
    A.createSnapshot('Admin tomonidan qo‘lda olingan zaxira');
    A.logAudit('Qo‘lda zaxira (snapshot) olindi', '');
    A.render();
    ui.toast('💾 Yangi zaxira nusxa yaratildi!');
  }

  function confirmRestore(snapId) {
    const snap = (A.getStore().snapshots || []).find(s => s.id === snapId);
    if (!snap) return;
    ui.openModal('↺ Zaxira nusxani tiklash', `
      <div class="pma-list-item" style="border-color:rgba(245,158,11,0.5); margin-bottom:14px;">
        <div class="pma-list-meta">
          <b>${esc(snap.reason)}</b>
          <small>Sana: ${ui.formatDate(snap.at)} • Tiklashdan oldin hozirgi holat ham avtomatik saqlab qo‘yiladi.</small>
        </div>
      </div>
      <div class="pma-actions" style="justify-content:flex-end;">
        <button type="button" class="pma-btn ghost" onclick="PM_ADMIN.ui.closeModal()">Bekor</button>
        <button type="button" class="pma-btn primary" onclick="PM_ADMIN.sys.executeRestore('${snap.id}')">✓ Tiklashni tasdiqlash</button>
      </div>
    `);
  }

  function executeRestore(snapId) {
    if (A.restoreSnapshot(snapId)) {
      syncRelaxToApp(A.getStore());
      if (A.org && typeof A.org.forceSyncGrading === 'function') A.org.forceSyncGrading();
      ui.closeModal();
      ui.toast('✅ Tizim tanlangan zaxira holatiga muvaffaqiyatli qaytarildi!');
    }
  }

  function deleteSnapshot(snapId) {
    const store = A.getStore();
    store.snapshots = (store.snapshots || []).filter(s => s.id !== snapId);
    A.saveStore();
    A.render();
    ui.toast('🗑️ Zaxira o‘chirildi');
  }

  function exportJsonBackup() {
    const payload = {
      app: 'PathoMaster v3.0',
      exportedAt: new Date().toISOString(),
      store: A.getStore()
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `PathoMaster_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    A.logAudit('JSON zaxira fayli eksport qilindi', '');
    ui.toast('⬇️ JSON zaxira fayli yuklab olindi!');
  }

  function importJsonBackup(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const parsed = JSON.parse(r.result);
        const incoming = parsed && parsed.store ? parsed.store : parsed;
        if (!incoming || !Array.isArray(incoming.universities)) {
          return ui.toast('❌ Noto‘g‘ri PathoMaster JSON zaxira fayli!');
        }
        A.createSnapshot('JSON importdan oldingi avtomatik zaxira');
        Object.assign(A.getStore(), incoming);
        A.logAudit('JSON zaxira fayli import qilindi', f.name);
        A.saveStore();
        A.broadcastBrandAndConfig();
        syncRelaxToApp(A.getStore());
        A.render();
        ui.toast('✅ JSON zaxira muvaffaqiyatli tiklandi!');
      } catch (err) {
        ui.toast('❌ JSON faylni o‘qishda xatolik!');
      }
    };
    r.readAsText(f);
    e.target.value = '';
  }

  function syncCloudNow() {
    A.saveStore(true);
    ui.toast('☁️ Ma’lumotlar Supabase (PM_DB) va localStorage ga sinxronlandi!');
  }

  /* --- Credentials Actions --- */
  function toggleRevealPwd(uid) {
    revealedCredIds[uid] = !revealedCredIds[uid];
    A.render();
  }

  function copyUserCreds(type, uid) {
    const store = A.getStore();
    const list = type === 'staff' ? store.staff : store.students;
    const u = (list || []).find(x => x.id === uid);
    if (!u) return;
    copyCredText(`Login: ${u.login || u.nick} | Parol: ${u.password || ''}`, 'Login va parol');
  }

  function openResetPwdModal(type, uid) {
    const store = A.getStore();
    const list = type === 'staff' ? store.staff : store.students;
    const u = (list || []).find(x => x.id === uid);
    if (!u) return;
    ui.openModal(`🔑 Login va Parolni yangilash — ${esc(u.fullName || u.nick)}`, `
      <div class="pma-field">
        <label>Login</label>
        <input type="text" id="pma-cr-login" class="pma-input" value="${esc(u.login || u.nick)}">
      </div>
      <div class="pma-field">
        <label>Yangi parol</label>
        <div style="display:flex; gap:8px;">
          <input type="text" id="pma-cr-pass" class="pma-input" value="${esc(u.password || '')}">
          <button type="button" class="pma-btn sm ghost" onclick="document.getElementById('pma-cr-pass').value=PM_ADMIN.sys.genPwd()">🎲 Tasodifiy</button>
        </div>
      </div>
      <div class="pma-actions" style="justify-content:flex-end; margin-top:12px;">
        <button type="button" class="pma-btn ghost" onclick="PM_ADMIN.ui.closeModal()">Bekor</button>
        <button type="button" class="pma-btn primary" onclick="PM_ADMIN.sys.saveResetPwd('${type}', '${uid}')">💾 Saqlash</button>
      </div>
    `);
  }

  function saveResetPwd(type, uid) {
    const login = (document.getElementById('pma-cr-login').value || '').trim().replace(/\s+/g, '');
    const pass = (document.getElementById('pma-cr-pass').value || '').trim();
    if (!login || pass.length < 4) return ui.toast('⚠️ Login va kamida 4 belgili parol kiriting!');

    const store = A.getStore();
    const list = type === 'staff' ? store.staff : store.students;
    const u = (list || []).find(x => x.id === uid);
    if (!u) return;

    A.createSnapshot(`Parol yangilandi: ${u.login || u.nick}`);
    u.login = login;
    if (type === 'students' && !u.nick) u.nick = login;
    u.password = pass;

    A.logAudit('Foydalanuvchi paroli yangilandi', `${u.fullName || u.nick} (@${login})`);
    A.saveStore();
    ui.closeModal();
    A.render();
    ui.toast('🔐 Login va parol muvaffaqiyatli yangilandi!');
  }

  /* ==================== EXPORTS ==================== */
  A.sys = {
    setSubTab: (t) => { sysSubTab = t; A.render(); },
    setRelaxSubTab: (t) => { relaxSubTab = t; A.render(); },
    setCredType: (t) => { credTypeFilter = t; A.render(); },
    onCredSearch: (v) => { credSearch = v; A.render(); },

    onLogoFilePicked,
    applyLogoPreset,
    saveBranding,
    resetLogo,

    openBreathModal,
    saveBreath,
    openBgModal,
    onRelaxBgPicked,
    saveBg,
    openSoundModal,
    onRelaxAudioPicked,
    saveSound,
    toggleSoundActive,
    deleteRelaxItem,
    saveRelaxTimers,
    previewRelaxPanel,

    takeManualSnapshot,
    confirmRestore,
    executeRestore,
    deleteSnapshot,
    exportJsonBackup,
    importJsonBackup,
    syncCloudNow,

    toggleRevealPwd,
    copyUserCreds,
    openResetPwdModal,
    saveResetPwd,
    genPwd: () => generateStrongPassword('pm')
  };

  // Sync relax config & brand on startup
  setTimeout(() => {
    const st = ensureSystemStore(A.getStore());
    syncRelaxToApp(st);
    A.broadcastBrandAndConfig();
  }, 200);
})(window);
