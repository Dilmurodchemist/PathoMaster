/* ==========================================================================
   PathoMaster v3.0 — Phase 10.3: Cabani-Style PRO Payment & Approval System
   File path: js/12-admin-pro-pay.js
   Depends on: js/12-admin-core.js (window.PM_ADMIN)
   Integrates with: PM_STATE, PM_AUTH, PM_PROFILE, PM_DB, pm:planChanged
   ========================================================================== */
(function (global) {
  'use strict';

  if (!global.PM_ADMIN) {
    console.error('[PM_ADMIN 10.3] PM_ADMIN core topilmadi! Avval js/12-admin-core.js ni ulang.');
    return;
  }

  const A = global.PM_ADMIN;
  const ui = A.ui;
  const esc = ui.escapeHtml;

  /* ==================== LOCAL UI STATE ==================== */
  let paySubTab = 'requests'; // 'requests' | 'pro_users' | 'settings'
  let reqStatusFilter = 'pending'; // 'all' | 'pending' | 'approved' | 'rejected'
  let reqSearch = '';
  let userSearch = '';

  // Student PRO modal temporary state
  let stuSelectedPlanId = null;
  let stuReceiptFile = { name: '', data: '', mime: '' };

  /* ==================== HELPERS ==================== */
  function getCurrentStudentRecord(store) {
    const appUser = (global.PM_STATE && global.PM_STATE.user) ||
                    (global.PM_AUTH && typeof global.PM_AUTH.getUser === 'function' && global.PM_AUTH.getUser()) ||
                    null;
    const students = store.students || [];
    if (appUser) {
      const found = students.find(s =>
        (appUser.id && s.id === appUser.id) ||
        (appUser.nick && s.nick && s.nick.toLowerCase() === appUser.nick.toLowerCase()) ||
        (appUser.login && s.login && s.login.toLowerCase() === appUser.login.toLowerCase())
      );
      if (found) return found;
      return {
        id: appUser.id || ('stu_' + Date.now().toString(36)),
        universityId: appUser.universityId || store.activeUniversityId,
        fullName: appUser.fullName || appUser.name || appUser.nick || 'Talaba',
        nick: appUser.nick || appUser.login || 'Talaba',
        groupNum: appUser.groupNum || appUser.group || '210',
        isPro: !!appUser.isPro,
        proUntil: appUser.proUntil || null
      };
    }
    return students[0] || {
      id: 'stu_guest',
      universityId: store.activeUniversityId,
      fullName: 'Talaba',
      nick: 'Talaba',
      groupNum: '210',
      isPro: false,
      proUntil: null
    };
  }

  function addDaysIso(days) {
    const d = new Date();
    d.setDate(d.getDate() + (Number(days) || 30));
    return d.toISOString().slice(0, 10);
  }

  function formatShortDate(iso) {
    if (!iso) return '—';
    const str = String(iso).slice(0, 10);
    const parts = str.split('-');
    if (parts.length === 3) return `${parts[2]}.${parts[1]}.${parts[0]}`;
    return str;
  }

  function buildQrSvg(seedText) {
    // Deterministic crisp vector QR placeholder for Cabani-style payment box
    let hash = 2166136261;
    const s = String(seedText || 'PATHOMASTER');
    for (let i = 0; i < s.length; i++) {
      hash ^= s.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const size = 21;
    let rects = '';
    const isFinder = (r, c) =>
      (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

    const drawFinder = (ox, oy) => `
      <rect x="${ox}" y="${oy}" width="7" height="7" rx="1.1" fill="#0F172A"/>
      <rect x="${ox + 1}" y="${oy + 1}" width="5" height="5" rx="0.6" fill="#FFFFFF"/>
      <rect x="${ox + 2}" y="${oy + 2}" width="3" height="3" rx="0.4" fill="#0F172A"/>
    `;

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (isFinder(r, c)) continue;
        hash = Math.imul(hash ^ (r * 31 + c * 17), 1597334677);
        if ((hash >>> 0) % 2 === 0) {
          rects += `<rect x="${c}" y="${r}" width="1" height="1" fill="#0F172A"/>`;
        }
      }
    }

    return `
      <svg viewBox="-1 -1 23 23" width="96" height="96" style="background:#FFFFFF; border-radius:12px; padding:4px; flex-shrink:0;" aria-label="To‘lov QR kodi">
        ${drawFinder(0, 0)}
        ${drawFinder(size - 7, 0)}
        ${drawFinder(0, size - 7)}
        ${rects}
      </svg>
    `;
  }

  function applyPlanToActiveAppUser(student, isPro, proUntil, planLabel) {
    const appUser = (global.PM_STATE && global.PM_STATE.user) ||
                    (global.PM_AUTH && typeof global.PM_AUTH.getUser === 'function' && global.PM_AUTH.getUser()) ||
                    null;

    const matchesActive = appUser && student && (
      (appUser.id && appUser.id === student.id) ||
      (appUser.nick && student.nick && appUser.nick.toLowerCase() === student.nick.toLowerCase()) ||
      (appUser.login && student.login && appUser.login.toLowerCase() === student.login.toLowerCase())
    );

    if (matchesActive) {
      appUser.isPro = !!isPro;
      appUser.plan = isPro ? 'pro' : 'free';
      appUser.proUntil = isPro ? proUntil : null;
      if (global.PM_STATE) {
        global.PM_STATE.isPro = !!isPro;
        global.PM_STATE.plan = isPro ? 'pro' : 'free';
      }
      if (global.PM_AUTH && typeof global.PM_AUTH.saveUser === 'function') {
        try { global.PM_AUTH.saveUser(appUser); } catch (e) {}
      }
    }

    A.emitEvent('pm:planChanged', {
      studentId: student ? student.id : null,
      studentNick: student ? student.nick : null,
      isPro: !!isPro,
      plan: isPro ? 'pro' : 'free',
      planLabel: planLabel || (isPro ? 'PRO' : 'Oddiy'),
      proUntil: isPro ? proUntil : null
    });

    if (global.PM_PROFILE && typeof global.PM_PROFILE.refresh === 'function') {
      try { global.PM_PROFILE.refresh(); } catch (e) {}
    }
    A.injectProfileAdminCard();
  }

  async function syncProRequestToSupabase(req) {
    try {
      if (global.PM_DB && typeof global.PM_DB.saveProRequest === 'function') {
        await global.PM_DB.saveProRequest(req);
      } else if (global.PM_DB && global.PM_DB.client) {
        await global.PM_DB.client.from('pro_payment_requests').upsert(req);
      }
    } catch (e) {
      // Offline localStorage fallback already saved
    }
  }

  function copyText(txt, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => {
        ui.toast(`📋 ${label || 'Matn'} nusxalandi!`);
      }).catch(() => {
        ui.toast(`📋 Nusxalash: ${txt}`);
      });
    } else {
      ui.toast(`📋 Nusxalash: ${txt}`);
    }
  }

  /* ==================== 1. ADMIN SECTION: CABANI PRO PAYMENTS ==================== */
  A.registerSection({
    id: 'pro_payments',
    order: 20,
    group: 'PRO va Moliya',
    icon: '💳',
    label: 'PRO To‘lovlar',
    perms: ['manage_pro_payments'],
    badge: function (store) {
      return (store.proRequests || []).filter(r => r.status === 'pending').length;
    },
    render: function (host, store, actor) {
      // Extra guard: dept_head cannot access PRO payments
      if (!A.hasPerm('manage_pro_payments', actor)) {
        host.innerHTML = `<div class="pma-card"><div class="pma-empty">🔒 Bu bo‘limga faqat Kuchaytirilgan Admin va ruxsat berilgan adminlar kira oladi.</div></div>`;
        return;
      }

      const pendingCount = (store.proRequests || []).filter(r => r.status === 'pending').length;
      const proCount = (store.students || []).filter(s => s.isPro).length;

      const tabsHtml = `
        <div class="pma-toolbar" style="margin-bottom:14px;">
          <button type="button" class="pma-btn ${paySubTab === 'requests' ? 'primary' : 'ghost'}"
                  onclick="PM_ADMIN.proPay.setSubTab('requests')">
            📥 Arizalar ${pendingCount > 0 ? `(${pendingCount})` : ''}
          </button>
          <button type="button" class="pma-btn ${paySubTab === 'pro_users' ? 'primary' : 'ghost'}"
                  onclick="PM_ADMIN.proPay.setSubTab('pro_users')">
            👑 PRO Talabalar (${proCount})
          </button>
          <button type="button" class="pma-btn ${paySubTab === 'settings' ? 'primary' : 'ghost'}"
                  onclick="PM_ADMIN.proPay.setSubTab('settings')">
            💳 Karta, QR va Tariflar
          </button>
          <button type="button" class="pma-btn sm gold" style="margin-left:auto;"
                  onclick="PM_ADMIN.openStudentProModal()">
            👁️ Talaba oynasini ko‘rish
          </button>
        </div>
      `;

      let contentHtml = '';
      if (paySubTab === 'pro_users') contentHtml = renderProUsersTab(store);
      else if (paySubTab === 'settings') contentHtml = renderPaymentSettingsTab(store);
      else contentHtml = renderRequestsTab(store);

      host.innerHTML = tabsHtml + contentHtml;
    }
  });

  function renderRequestsTab(store) {
    const all = (store.proRequests || []).slice().sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    const q = reqSearch.trim().toLowerCase();
    const filtered = all.filter(r => {
      const stOk = reqStatusFilter === 'all' || r.status === reqStatusFilter;
      const qOk = !q || (r.studentName + ' ' + r.studentNick + ' ' + r.groupNum + ' ' + r.planLabel + ' ' + (r.note || '')).toLowerCase().includes(q);
      return stOk && qOk;
    });

    const cntPending = all.filter(r => r.status === 'pending').length;
    const cntApproved = all.filter(r => r.status === 'approved').length;
    const cntRejected = all.filter(r => r.status === 'rejected').length;

    const statusBadge = (st) => {
      if (st === 'approved') return `<span class="pma-status approved">✓ Tasdiqlangan</span>`;
      if (st === 'rejected') return `<span class="pma-status rejected">✕ Rad etilgan</span>`;
      return `<span class="pma-status pending">⏳ Kutilmoqda</span>`;
    };

    const cardsHtml = filtered.map(r => {
      const hasData = !!r.receiptData;
      const isPdf = hasData && r.receiptData.startsWith('data:application/pdf');
      const thumbHtml = hasData
        ? (isPdf
            ? `<div class="pma-list-item" style="margin-top:8px;"><b>📄 PDF Chek: ${esc(r.receiptName || 'chek.pdf')}</b><button type="button" class="pma-btn sm primary" onclick="PM_ADMIN.proPay.openReceiptModal('${r.id}')">Ochish</button></div>`
            : `<img src="${r.receiptData}" alt="Chek" class="pma-receipt-thumb" style="cursor:pointer;" onclick="PM_ADMIN.proPay.openReceiptModal('${r.id}')">`)
        : `<div class="pma-list-item" style="margin-top:8px; padding:8px 10px;"><small>📎 Biriktirilgan fayl: <b>${esc(r.receiptName || 'Chek biriktirilgan')}</b></small><button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.proPay.openReceiptModal('${r.id}')">Ko‘rish</button></div>`;

      return `
        <div class="pma-card" style="border-color:${r.status === 'pending' ? 'rgba(245,158,11,0.5)' : 'var(--pma-border)'};">
          <div class="pma-card-head">
            <div>
              <h4>👑 ${esc(r.studentName)} <span style="font-size:12px; color:var(--pma-muted); font-weight:700;">(@${esc(r.studentNick)} • ${esc(r.groupNum)}-guruh)</span></h4>
              <div class="pma-card-sub">${esc(r.planLabel)} • <b>${esc(r.amount)}</b> • ${ui.formatDate(r.createdAt)}</div>
            </div>
            ${statusBadge(r.status)}
          </div>

          ${r.note ? `<div class="pma-list-item" style="padding:8px 11px;"><small>💬 Talaba izohi: <b>${esc(r.note)}</b></small></div>` : ''}
          ${thumbHtml}

          ${r.status === 'rejected' && r.rejectReason
            ? `<div class="pma-list-item" style="margin-top:8px; border-color:rgba(239,68,68,0.4);"><small style="color:var(--pma-danger);"><b>Rad etish sababi:</b> ${esc(r.rejectReason)} (${esc(r.reviewedBy || 'Admin')})</small></div>`
            : ''}
          ${r.status === 'approved'
            ? `<div class="pma-list-item" style="margin-top:8px; border-color:rgba(16,185,129,0.4);"><small style="color:var(--pma-emerald);"><b>✓ Tasdiqladi:</b> ${esc(r.reviewedBy || 'Admin')}${r.proUntil ? ' • Muddat: ' + formatShortDate(r.proUntil) + ' gacha' : ''}</small></div>`
            : ''}

          <div class="pma-actions" style="margin-top:12px; justify-content:flex-end;">
            ${r.status === 'pending' ? `
              <button type="button" class="pma-btn sm danger" onclick="PM_ADMIN.proPay.openRejectModal('${r.id}')">✕ Rad etish</button>
              <button type="button" class="pma-btn sm success" onclick="PM_ADMIN.proPay.approveRequest('${r.id}')">✓ Tasdiqlash va PRO yoqish</button>
            ` : `
              <button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.proPay.reopenRequest('${r.id}')">↺ Qayta ko‘rib chiqish</button>
            `}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="pma-card">
        <div class="pma-card-head">
          <div>
            <h3>💳 Cabani uslubidagi PRO To‘lov Arizalari</h3>
            <div class="pma-card-sub">Faqat Kuchaytirilgan Admin va u huquq bergan adminlar ko‘radi. Tasdiqlangach talaba avtomatik PRO rejimiga o‘tadi.</div>
          </div>
        </div>

        <div class="pma-toolbar">
          <button type="button" class="pma-btn sm ${reqStatusFilter === 'pending' ? 'gold' : 'ghost'}" onclick="PM_ADMIN.proPay.setStatusFilter('pending')">⏳ Kutilmoqda (${cntPending})</button>
          <button type="button" class="pma-btn sm ${reqStatusFilter === 'approved' ? 'success' : 'ghost'}" onclick="PM_ADMIN.proPay.setStatusFilter('approved')">✓ Tasdiqlangan (${cntApproved})</button>
          <button type="button" class="pma-btn sm ${reqStatusFilter === 'rejected' ? 'danger' : 'ghost'}" onclick="PM_ADMIN.proPay.setStatusFilter('rejected')">✕ Rad etilgan (${cntRejected})</button>
          <button type="button" class="pma-btn sm ${reqStatusFilter === 'all' ? 'primary' : 'ghost'}" onclick="PM_ADMIN.proPay.setStatusFilter('all')">Barchasi (${all.length})</button>
          <input type="text" class="pma-input" placeholder="Talaba ismi, nikneym yoki guruh..." value="${esc(reqSearch)}"
                 oninput="PM_ADMIN.proPay.onReqSearch(this.value)">
        </div>
      </div>

      ${cardsHtml || `<div class="pma-empty">Tanlangan filtr bo‘yicha to‘lov arizalari yo‘q.</div>`}
    `;
  }

  function renderProUsersTab(store) {
    const q = userSearch.trim().toLowerCase();
    const list = (store.students || []).filter(s =>
      !q || (s.fullName + ' ' + s.nick + ' ' + s.groupNum + ' ' + (s.facultyName || '')).toLowerCase().includes(q)
    );

    const rows = list.map(s => `
      <tr>
        <td>
          <b>${esc(s.fullName)}</b>
          <div style="font-size:11px; color:var(--pma-muted);">@${esc(s.nick)} • ${esc(s.facultyName || '')} • ${esc(s.groupNum)}-guruh</div>
        </td>
        <td>
          ${s.isPro
            ? `<span class="pma-status pro">👑 PRO</span>`
            : `<span class="pma-status info">⚡ Oddiy</span>`}
        </td>
        <td><b>${s.isPro ? formatShortDate(s.proUntil) : '—'}</b></td>
        <td>
          <div class="pma-actions">
            <button type="button" class="pma-btn sm gold" onclick="PM_ADMIN.proPay.openManualProModal('${s.id}')">
              ${s.isPro ? '⏱️ Uzaytirish' : '👑 PRO berish'}
            </button>
            ${s.isPro
              ? `<button type="button" class="pma-btn sm danger" onclick="PM_ADMIN.proPay.revokePro('${s.id}')">O‘chirish</button>`
              : ''}
          </div>
        </td>
      </tr>
    `).join('');

    return `
      <div class="pma-card">
        <div class="pma-card-head">
          <div>
            <h3>👑 Talabalar PRO Obunasi Boshqaruvi</h3>
            <div class="pma-card-sub">Istalgan talabaga qo‘lda PRO berish, muddatini uzaytirish yoki bekor qilish.</div>
          </div>
        </div>
        <div class="pma-toolbar">
          <input type="text" class="pma-input" placeholder="Talaba qidirish (ism, nikneym, guruh)..." value="${esc(userSearch)}"
                 oninput="PM_ADMIN.proPay.onUserSearch(this.value)">
        </div>
        <div class="pma-table-wrap">
          <table class="pma-table">
            <thead>
              <tr>
                <th>Talaba</th>
                <th>Holat</th>
                <th>PRO muddati</th>
                <th>Amallar</th>
              </tr>
            </thead>
            <tbody>
              ${rows || `<tr><td colspan="4" style="text-align:center; padding:20px; color:var(--pma-muted);">Talaba topilmadi.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderPaymentSettingsTab(store) {
    const cfg = store.paymentConfig || {};
    const plans = cfg.plans || [];

    const plansHtml = plans.map((p, idx) => `
      <div class="pma-list-item">
        <div class="pma-list-meta">
          <b>👑 ${esc(p.label)} — ${esc(p.price)}</b>
          <small>Muddat: ${p.days} kun</small>
        </div>
        <div class="pma-actions">
          <button type="button" class="pma-btn sm ghost" onclick="PM_ADMIN.proPay.openPlanModal(${idx})">✏️</button>
          ${plans.length > 1 ? `<button type="button" class="pma-btn sm danger" onclick="PM_ADMIN.proPay.deletePlan(${idx})">🗑️</button>` : ''}
        </div>
      </div>
    `).join('');

    return `
      <div class="pma-grid-2">
        <div class="pma-card">
          <div class="pma-card-head">
            <h4>💳 To‘lov rekvizitlari (Karta & QR)</h4>
          </div>
          <div class="pma-field">
            <label>Karta / Hisob raqami</label>
            <input type="text" id="pma-pay-card" class="pma-input" value="${esc(cfg.cardNumber || '')}" placeholder="9860 1201 ....">
          </div>
          <div class="pma-grid-2">
            <div class="pma-field">
              <label>Karta egasi</label>
              <input type="text" id="pma-pay-holder" class="pma-input" value="${esc(cfg.cardHolder || '')}">
            </div>
            <div class="pma-field">
              <label>Tizim / Bank</label>
              <input type="text" id="pma-pay-bank" class="pma-input" value="${esc(cfg.bankName || '')}" placeholder="Humo / Uzcard">
            </div>
          </div>
          <div class="pma-field">
            <label>Talaba uchun eslatma (QR yonida chiqadi)</label>
            <input type="text" id="pma-pay-hint" class="pma-input" value="${esc(cfg.qrHint || '')}">
          </div>
          <div class="pma-field">
            <label>Maxsus QR rasm URL (ixtiyoriy — bo‘sh qolsa avtomatik QR chiziladi)</label>
            <input type="text" id="pma-pay-qrurl" class="pma-input" value="${esc(cfg.qrImageUrl || '')}" placeholder="https://... yoki bo‘sh qoldiring">
          </div>
          <button type="button" class="pma-btn primary block" onclick="PM_ADMIN.proPay.savePaymentConfig()">💾 Rekvizitlarni saqlash</button>
        </div>

        <div class="pma-card">
          <div class="pma-card-head">
            <h4>🏷️ PRO Tariflar (${plans.length})</h4>
            <button type="button" class="pma-btn sm primary" onclick="PM_ADMIN.proPay.openPlanModal(-1)">➕ Tarif qo‘shish</button>
          </div>
          ${plansHtml || `<div class="pma-empty">Tariflar qo‘shilmagan.</div>`}
        </div>
      </div>
    `;
  }

  /* ==================== 2. ADMIN ACTIONS (APPROVE / REJECT / CONFIG) ==================== */
  function approveRequest(reqId) {
    const store = A.getStore();
    const actor = A.getCurrentActor();
    if (!A.hasPerm('manage_pro_payments', actor)) {
      return ui.toast('🔒 Sizda PRO to‘lovni tasdiqlash huquqi yo‘q!');
    }
    const req = (store.proRequests || []).find(r => r.id === reqId);
    if (!req) return;

    A.createSnapshot(`PRO to‘lov tasdiqlandi: @${req.studentNick}`);

    const plan = (store.paymentConfig.plans || []).find(p => p.id === req.planId);
    const days = plan ? plan.days : 30;
    const proUntil = addDaysIso(days);

    req.status = 'approved';
    req.reviewedBy = actor.fullName;
    req.reviewedAt = new Date().toISOString();
    req.proUntil = proUntil;

    let student = (store.students || []).find(s =>
      s.id === req.studentId ||
      (s.nick && req.studentNick && s.nick.toLowerCase() === req.studentNick.toLowerCase())
    );
    if (!student) {
      student = {
        id: req.studentId || ('stu_' + Date.now().toString(36)),
        universityId: req.universityId || store.activeUniversityId,
        fullName: req.studentName,
        nick: req.studentNick,
        login: req.studentNick,
        password: 'student123',
        facultyId: 'fac_stom',
        facultyName: 'Stomatologiya',
        course: '2',
        groupNum: req.groupNum || '210',
        isPro: true,
        proUntil: proUntil,
        nbCount: 0,
        grades: {},
        xp: 0
      };
      store.students.push(student);
    } else {
      student.isPro = true;
      student.proUntil = proUntil;
    }

    A.logAudit('PRO to‘lov tasdiqlandi', `@${req.studentNick} (${req.planLabel} — ${proUntil} gacha)`);
    A.saveStore();
    syncProRequestToSupabase(req);
    applyPlanToActiveAppUser(student, true, proUntil, req.planLabel);
    A.render();
    ui.toast(`👑 @${req.studentNick} uchun PRO muvaffaqiyatli faollashtirildi!`);
  }

  function openRejectModal(reqId) {
    const store = A.getStore();
    const req = (store.proRequests || []).find(r => r.id === reqId);
    if (!req) return;
    ui.openModal(`✕ Arizani rad etish — @${esc(req.studentNick)}`, `
      <div class="pma-field">
        <label>Rad etish sababi (talabaga ko‘rinadi)</label>
        <textarea id="pma-rej-reason" class="pma-textarea" placeholder="Masalan: Chekda summa to‘liq ko‘rinmagan yoki boshqa kartaga o‘tkazilgan..."></textarea>
      </div>
      <div class="pma-actions" style="justify-content:flex-end;">
        <button type="button" class="pma-btn ghost" onclick="PM_ADMIN.ui.closeModal()">Bekor</button>
        <button type="button" class="pma-btn danger" onclick="PM_ADMIN.proPay.confirmReject('${req.id}')">✕ Rad etishni tasdiqlash</button>
      </div>
    `);
  }

  function confirmReject(reqId) {
    const reason = (document.getElementById('pma-rej-reason').value || '').trim();
    if (!reason) return ui.toast('⚠️ Rad etish sababini yozing!');
    const store = A.getStore();
    const actor = A.getCurrentActor();
    const req = (store.proRequests || []).find(r => r.id === reqId);
    if (!req) return;

    req.status = 'rejected';
    req.rejectReason = reason;
    req.reviewedBy = actor.fullName;
    req.reviewedAt = new Date().toISOString();

    A.logAudit('PRO to‘lov rad etildi', `@${req.studentNick}: ${reason}`);
    A.saveStore();
    syncProRequestToSupabase(req);
    ui.closeModal();
    A.render();
    ui.toast('📩 Ariza rad etildi va sababi talabaga saqlandi');
  }

  function reopenRequest(reqId) {
    const store = A.getStore();
    const req = (store.proRequests || []).find(r => r.id === reqId);
    if (!req) return;
    req.status = 'pending';
    req.rejectReason = '';
    A.saveStore();
    A.render();
    ui.toast('↺ Ariza «Kutilmoqda» holatiga qaytarildi');
  }

  function openReceiptModal(reqId) {
    const store = A.getStore();
    const req = (store.proRequests || []).find(r => r.id === reqId);
    if (!req) return;
    let preview = `<div class="pma-empty">📄 Fayl nomi: <b>${esc(req.receiptName || 'chek')}</b><br><small>Demo arizada rasm fayli yuklanmagan — real arizada chek shu yerda katta formatda ochiladi.</small></div>`;
    if (req.receiptData) {
      if (req.receiptData.startsWith('data:application/pdf')) {
        preview = `<iframe src="${req.receiptData}" style="width:100%; height:420px; border:1px solid var(--pma-border); border-radius:14px;"></iframe>`;
      } else {
        preview = `<img src="${req.receiptData}" alt="To‘lov cheki" style="width:100%; max-height:62vh; object-fit:contain; border-radius:14px; background:var(--pma-soft);">`;
      }
    }
    ui.openModal(`🧾 To‘lov cheki — @${esc(req.studentNick)}`, `
      <div style="margin-bottom:10px; font-size:12.5px; color:var(--pma-muted);">
        <b>${esc(req.planLabel)}</b> • ${esc(req.amount)} • ${ui.formatDate(req.createdAt)}
      </div>
      ${preview}
      <div class="pma-actions" style="justify-content:flex-end; margin-top:12px;">
        <button type="button" class="pma-btn primary" onclick="PM_ADMIN.ui.closeModal()">Yopish</button>
      </div>
    `);
  }

  function openManualProModal(studentId) {
    const store = A.getStore();
    const s = (store.students || []).find(x => x.id === studentId);
    if (!s) return;
    ui.openModal(`👑 PRO boshqaruvi — ${esc(s.fullName)}`, `
      <div class="pma-field">
        <label>Necha kunga PRO yoqilsin?</label>
        <input type="number" id="pma-mpro-days" class="pma-input" min="1" max="3650" value="30">
      </div>
      <div class="pma-actions" style="margin-bottom:12px;">
        <button type="button" class="pma-btn sm ghost" onclick="document.getElementById('pma-mpro-days').value=30">30 kun</button>
        <button type="button" class="pma-btn sm ghost" onclick="document.getElementById('pma-mpro-days').value=90">90 kun</button>
        <button type="button" class="pma-btn sm ghost" onclick="document.getElementById('pma-mpro-days').value=180">180 kun</button>
        <button type="button" class="pma-btn sm ghost" onclick="document.getElementById('pma-mpro-days').value=365">1 yil</button>
      </div>
      <div class="pma-actions" style="justify-content:flex-end;">
        <button type="button" class="pma-btn ghost" onclick="PM_ADMIN.ui.closeModal()">Bekor</button>
        <button type="button" class="pma-btn gold" onclick="PM_ADMIN.proPay.confirmManualPro('${s.id}')">👑 PRO faollashtirish</button>
      </div>
    `);
  }

  function confirmManualPro(studentId) {
    const days = parseInt(document.getElementById('pma-mpro-days').value, 10) || 30;
    const store = A.getStore();
    const s = (store.students || []).find(x => x.id === studentId);
    if (!s) return;
    A.createSnapshot(`Qo‘lda PRO berildi: @${s.nick}`);
    s.isPro = true;
    s.proUntil = addDaysIso(days);
    A.logAudit('Qo‘lda PRO faollashtirildi', `@${s.nick} (${days} kun — ${s.proUntil} gacha)`);
    A.saveStore();
    applyPlanToActiveAppUser(s, true, s.proUntil, `${days} kunlik PRO`);
    ui.closeModal();
    A.render();
    ui.toast(`👑 @${s.nick} uchun ${days} kunlik PRO yoqildi!`);
  }

  function revokePro(studentId) {
    const store = A.getStore();
    const s = (store.students || []).find(x => x.id === studentId);
    if (!s) return;
    A.createSnapshot(`PRO bekor qilindi: @${s.nick}`);
    s.isPro = false;
    s.proUntil = null;
    A.logAudit('PRO obuna o‘chirildi', `@${s.nick}`);
    A.saveStore();
    applyPlanToActiveAppUser(s, false, null, 'Oddiy');
    A.render();
    ui.toast(`⚡ @${s.nick} Oddiy rejimga qaytarildi`);
  }

  function savePaymentConfig() {
    const store = A.getStore();
    A.createSnapshot('To‘lov rekvizitlari yangilandi');
    store.paymentConfig.cardNumber = (document.getElementById('pma-pay-card').value || '').trim();
    store.paymentConfig.cardHolder = (document.getElementById('pma-pay-holder').value || '').trim();
    store.paymentConfig.bankName = (document.getElementById('pma-pay-bank').value || '').trim();
    store.paymentConfig.qrHint = (document.getElementById('pma-pay-hint').value || '').trim();
    store.paymentConfig.qrImageUrl = (document.getElementById('pma-pay-qrurl').value || '').trim();
    A.logAudit('PRO to‘lov rekvizitlari yangilandi', store.paymentConfig.cardNumber);
    A.saveStore();
    ui.toast('✅ Karta va QR sozlamalari saqlandi!');
  }

  function openPlanModal(idx) {
    const store = A.getStore();
    const p = idx >= 0 ? store.paymentConfig.plans[idx] : null;
    ui.openModal(p ? '✏️ Tarifni tahrirlash' : '➕ Yangi PRO tarif', `
      <div class="pma-field">
        <label>Tarif nomi</label>
        <input type="text" id="pma-pl-lbl" class="pma-input" value="${esc(p ? p.label : '')}" placeholder="Masalan: 1 oylik PRO">
      </div>
      <div class="pma-grid-2">
        <div class="pma-field">
          <label>Narxi</label>
          <input type="text" id="pma-pl-price" class="pma-input" value="${esc(p ? p.price : '')}" placeholder="19 000 so‘m">
        </div>
        <div class="pma-field">
          <label>Muddati (kun)</label>
          <input type="number" id="pma-pl-days" class="pma-input" min="1" max="3650" value="${p ? p.days : 30}">
        </div>
      </div>
      <div class="pma-actions" style="justify-content:flex-end; margin-top:12px;">
        <button type="button" class="pma-btn ghost" onclick="PM_ADMIN.ui.closeModal()">Bekor</button>
        <button type="button" class="pma-btn primary" onclick="PM_ADMIN.proPay.savePlan(${idx})">💾 Saqlash</button>
      </div>
    `);
  }

  function savePlan(idx) {
    const label = (document.getElementById('pma-pl-lbl').value || '').trim();
    const price = (document.getElementById('pma-pl-price').value || '').trim();
    const days = parseInt(document.getElementById('pma-pl-days').value, 10) || 30;
    if (!label || !price) return ui.toast('⚠️ Tarif nomi va narxini kiriting!');

    const store = A.getStore();
    if (idx >= 0) {
      Object.assign(store.paymentConfig.plans[idx], { label, price, days });
    } else {
      store.paymentConfig.plans.push({ id: 'pro_' + Date.now().toString(36), label, price, days });
    }
    A.logAudit('PRO tarif yangilandi', `${label} (${price})`);
    A.saveStore();
    ui.closeModal();
    A.render();
    ui.toast('✅ Tarif saqlandi!');
  }

  function deletePlan(idx) {
    const store = A.getStore();
    if ((store.paymentConfig.plans || []).length <= 1) return;
    store.paymentConfig.plans.splice(idx, 1);
    A.saveStore();
    A.render();
    ui.toast('🗑️ Tarif o‘chirildi');
  }

  /* ==================== 3. STUDENT-SIDE CABANI PRO APPLICATION MODAL ==================== */
  function openStudentProModal() {
    const store = A.getStore();
    const cfg = store.paymentConfig || {};
    const plans = cfg.plans || [];
    if (!stuSelectedPlanId || !plans.some(p => p.id === stuSelectedPlanId)) {
      stuSelectedPlanId = plans[0] ? plans[0].id : 'pro_1m';
    }
    stuReceiptFile = { name: '', data: '', mime: '' };
    renderStudentProModal();
  }

  function renderStudentProModal() {
    const store = A.getStore();
    const cfg = store.paymentConfig || {};
    const plans = cfg.plans || [];
    const stu = getCurrentStudentRecord(store);

    const myReqs = (store.proRequests || [])
      .filter(r => r.studentId === stu.id || (r.studentNick && stu.nick && r.studentNick.toLowerCase() === stu.nick.toLowerCase()))
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    const latestReq = myReqs[0];

    const qrVisual = cfg.qrImageUrl
      ? `<img src="${esc(cfg.qrImageUrl)}" alt="QR" style="width:96px; height:96px; border-radius:12px; background:#fff; padding:4px; object-fit:contain; flex-shrink:0;">`
      : buildQrSvg((cfg.cardNumber || '') + '|' + (stu.nick || ''));

    const plansHtml = plans.map(p => {
      const active = p.id === stuSelectedPlanId;
      return `
        <button type="button" class="pma-list-item" style="width:100%; text-align:left; cursor:pointer; border-width:2px; border-color:${active ? 'var(--pma-gold)' : 'var(--pma-border)'}; background:${active ? 'rgba(245,158,11,0.12)' : 'var(--pma-soft)'};"
                onclick="PM_ADMIN.proPay.selectStudentPlan('${p.id}')">
          <div class="pma-list-meta">
            <b>👑 ${esc(p.label)}</b>
            <small>${p.days} kun • Qisqa konspekt, 10 ta shaxsiy kitob, PRO 3D va chuqur PathoAI</small>
          </div>
          <span class="pma-status pro">${esc(p.price)}</span>
        </button>
      `;
    }).join('');

    let statusBanner = '';
    if (stu.isPro) {
      statusBanner = `
        <div class="pma-list-item" style="border-color:rgba(16,185,129,0.45); background:rgba(16,185,129,0.1);">
          <div class="pma-list-meta">
            <b style="color:var(--pma-emerald);">👑 Sizda PathoMaster PRO faol!</b>
            <small>Amal qilish muddati: <b>${formatShortDate(stu.proUntil)}</b> gacha. Istasangiz muddatini uzaytirishingiz mumkin.</small>
          </div>
        </div>
      `;
    } else if (latestReq && latestReq.status === 'pending') {
      statusBanner = `
        <div class="pma-list-item" style="border-color:rgba(245,158,11,0.5); background:rgba(245,158,11,0.12);">
          <div class="pma-list-meta">
            <b style="color:#D97706;">⏳ Arizangiz tekshirilmoqda</b>
            <small>${esc(latestReq.planLabel)} (${esc(latestReq.amount)}) • ${ui.formatDate(latestReq.createdAt)} — Kuchaytirilgan Admin chekni tasdiqlashi bilan PRO yoqiladi.</small>
          </div>
        </div>
      `;
    } else if (latestReq && latestReq.status === 'rejected') {
      statusBanner = `
        <div class="pma-list-item" style="border-color:rgba(239,68,68,0.45); background:rgba(239,68,68,0.1);">
          <div class="pma-list-meta">
            <b style="color:var(--pma-danger);">✕ Oxirgi ariza rad etilgan</b>
            <small>Sabab: ${esc(latestReq.rejectReason || 'Chek aniqlanmadi')}. To‘g‘ri chekni qayta yuklab yuboring.</small>
          </div>
        </div>
      `;
    }

    ui.openModal('👑 PathoMaster PRO — To‘lov va Ariza', `
      ${statusBanner}

      <div class="pma-field" style="margin-top:8px;">
        <label>1. Tarifni tanlang</label>
        ${plansHtml}
      </div>

      <div class="pma-pay-card-box">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
          <div style="flex:1; min-width:190px;">
            <div style="font-size:11px; opacity:0.85; font-weight:800;">2. TO‘LOV REKVIZITLARI (${esc(cfg.bankName || 'Karta')})</div>
            <div class="pma-pay-card-num">${esc(cfg.cardNumber || '9860 1201 4488 7721')}</div>
            <div style="font-size:12px; font-weight:700; opacity:0.92;">${esc(cfg.cardHolder || 'PATHOMASTER EDU')}</div>
            <div style="font-size:11px; opacity:0.82; margin-top:4px;">💡 ${esc(cfg.qrHint || 'Izohga nikneymingizni yozing')}</div>
            <button type="button" class="pma-btn sm" style="margin-top:10px; background:rgba(255,255,255,0.2); color:#fff; border-color:rgba(255,255,255,0.35);"
                    onclick="PM_ADMIN.proPay.copyCard()">📋 Karta raqamini nusxalash</button>
          </div>
          ${qrVisual}
        </div>
      </div>

      <div class="pma-field">
        <label>3. To‘lov chekini yuklang (Rasm yoki PDF)</label>
        <input type="file" id="pma-stu-receipt" class="pma-input" accept="image/*,.pdf" onchange="PM_ADMIN.proPay.onReceiptPicked(event)">
        <div id="pma-stu-receipt-prev" style="margin-top:6px; font-size:11.5px; color:var(--pma-muted);">
          ${stuReceiptFile.name ? `✅ Tanlandi: <b>${esc(stuReceiptFile.name)}</b>` : 'PNG, JPG yoki PDF chek faylini tanlang.'}
        </div>
      </div>

      <div class="pma-field">
        <label>Qo‘shimcha izoh (ixtiyoriy)</label>
        <input type="text" id="pma-stu-note" class="pma-input" placeholder="Masalan: Click/Payme orqali yubordim, nik: ${esc(stu.nick)}">
      </div>

      <button type="button" class="pma-btn gold block" onclick="PM_ADMIN.proPay.submitStudentApplication()">
        🚀 Chekni yuborish va PRO so‘rash
      </button>
    `);
  }

  function onReceiptPicked(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 3.5 * 1024 * 1024) {
      ui.toast('⚠️ Fayl hajmi 3.5 MB dan oshmasligi kerak!');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      stuReceiptFile = { name: file.name, data: reader.result, mime: file.type };
      const prev = document.getElementById('pma-stu-receipt-prev');
      if (prev) {
        if (file.type && file.type.startsWith('image/')) {
          prev.innerHTML = `✅ Tanlandi: <b>${esc(file.name)}</b><img src="${reader.result}" class="pma-receipt-thumb" alt="Chek">`;
        } else {
          prev.innerHTML = `✅ PDF chek tanlandi: <b>${esc(file.name)}</b>`;
        }
      }
    };
    reader.readAsDataURL(file);
  }

  function submitStudentApplication() {
    if (!stuReceiptFile.name) {
      return ui.toast('⚠️ Avval to‘lov cheki (rasm yoki PDF)ni yuklang!');
    }
    const store = A.getStore();
    const stu = getCurrentStudentRecord(store);
    const plan = (store.paymentConfig.plans || []).find(p => p.id === stuSelectedPlanId) || store.paymentConfig.plans[0];
    const note = (document.getElementById('pma-stu-note')?.value || '').trim();

    const req = {
      id: 'pay_' + Date.now().toString(36),
      universityId: stu.universityId || store.activeUniversityId,
      studentId: stu.id,
      studentName: stu.fullName,
      studentNick: stu.nick,
      groupNum: stu.groupNum || '210',
      planId: plan ? plan.id : 'pro_1m',
      planLabel: plan ? plan.label : '1 oylik PRO',
      amount: plan ? plan.price : '19 000 so‘m',
      note: note,
      receiptName: stuReceiptFile.name,
      receiptData: stuReceiptFile.data,
      status: 'pending',
      rejectReason: '',
      reviewedBy: '',
      createdAt: new Date().toISOString()
    };

    store.proRequests.unshift(req);
    A.logAudit('Yangi PRO to‘lov arizasi keldi', `@${stu.nick} — ${req.planLabel}`);
    A.saveStore();
    syncProRequestToSupabase(req);

    ui.closeModal();
    if (A.isStaffUser()) A.render();
    ui.toast('✅ Arizangiz yuborildi! Kuchaytirilgan Admin tasdiqlashi bilan PRO avtomatik yoqiladi.');
  }

  /* ==================== EXPORTS ==================== */
  A.openStudentProModal = openStudentProModal;

  A.proPay = {
    setSubTab: (t) => { paySubTab = t; A.render(); },
    setStatusFilter: (f) => { reqStatusFilter = f; A.render(); },
    onReqSearch: (v) => { reqSearch = v; A.render(); },
    onUserSearch: (v) => { userSearch = v; A.render(); },

    approveRequest,
    openRejectModal,
    confirmReject,
    reopenRequest,
    openReceiptModal,

    openManualProModal,
    confirmManualPro,
    revokePro,

    savePaymentConfig,
    openPlanModal,
    savePlan,
    deletePlan,

    openStudentProModal,
    selectStudentPlan: (pid) => { stuSelectedPlanId = pid; renderStudentProModal(); },
    copyCard: () => {
      const c = (A.getStore().paymentConfig || {}).cardNumber || '';
      copyText(c, 'Karta raqami');
    },
    onReceiptPicked,
    submitStudentApplication
  };
})(window);
